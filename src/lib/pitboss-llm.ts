// pitboss-llm.ts — typed client, all logic lives in the worker

const WORKER_URL = process.env.PITBOSS_WORKER_URL || 'https://pitboss-proxy.truthexper.workers.dev';

// Catch a malformed env var at module load instead of at request
// time, where it surfaces as an opaque "string did not match expected
// pattern" error deep inside fetch/undici's URL parser.
function validateWorkerUrl(url: string): string {
  try {
    new URL(url);
    return url;
  } catch {
    throw new Error(
      `PITBOSS_WORKER_URL is not a valid URL: ${JSON.stringify(url)}. ` +
      `Check for stray whitespace, quotes, or a missing protocol in the env var.`
    );
  }
}
const VALIDATED_WORKER_URL = validateWorkerUrl(WORKER_URL);

// Client-side ceiling on any single worker call. The worker bounds its own
// free-model waterfall (FREE_WATERFALL_BUDGET_MS) and paid fallback
// (PAID_FALLBACK_BUDGET_MS) to a combined ~18s worst case for normal calls,
// so 25s sits comfortably above that.
const DEFAULT_TIMEOUT_MS = 25_000;

// /steward is slow: the worker runs an image pass and a video pass in
// parallel BEFORE the verdict pass (groq 5s + free 10s + paid 6s). The video
// pass can resolve the link (~24s worst case), then download a clip, upload it
// to the Gemini Files API, wait for processing and generate (hard-capped at
// 70s by the worker). Worst case ~115s total. 130s covers that and must stay
// below the route's maxDuration (150).
const STEWARD_TIMEOUT_MS = 130_000;

export type LLMMode = 'fast' | 'primary' | 'reasoning' | 'certgen' | 'quick' | 'steward' | 'coding' | 'vision';

export interface InferOptions {
  prompt?:      string;
  system?:      string;
  messages?:    { role: 'user' | 'assistant'; content: string | object[] }[];
  mode?:        LLMMode;
  max_tokens?:  number;
  temperature?: number;
  timeoutMs?:   number; // per-call override, falls back to DEFAULT_TIMEOUT_MS
}

export interface InferResult {
  response: string;
  model:    string;
  provider: string;
  free:     boolean;
  usage?:   { prompt_tokens: number; completion_tokens: number; total_tokens: number } | null;
  /**
   * Why the model stopped: "length" or "max_tokens" when the token cap cut the
   * answer off. Absent from an older worker, so treat undefined as "don't know".
   */
  finish_reason?: string | null;
}

export type RuleArticle = {
  article_number: string;
  title:          string;
  body:           string;
  category:       string;
  league_id:      string;
  rule_book_id:   string;
};

// ─── Steward regulation selection ────────────────────────────────────────────

/**
 * How many rule articles a steward prompt may carry. The prompt already holds
 * the ticket transcript, both parties' accounts and the vision/video
 * descriptions; giving the model the whole book on top of that leaves it no
 * room to finish its JSON answer, and a truncated object parses as nothing.
 */
export const STEWARD_MAX_ARTICLES = 8;

// The rules a steward cannot rule without: the penalty scale (no scale, no
// points to cite) and the on-track conduct standard (collision/contact,
// overtaking, defending). `bodyFallback` covers books that put contact
// penalties inside the scale instead of giving them their own article.
const STEWARD_PINNED: { label: string; test: RegExp; bodyFallback?: RegExp }[] = [
  {
    label: 'penalty scale',
    test: /penalt(?:y|ies)[^.\n]{0,60}(?:scale|points|tariff|reference)/i,
  },
  {
    label: 'on-track conduct',
    test: /collision|contact|racing room|overtaking|defending/i,
    bodyFallback: /\b(?:collisions?|contact)\b/i,
  },
];

/**
 * Picks which articles a steward model sees, deterministically.
 *
 * Pinned rules first (penalty scale, then conduct), then penalty-category
 * articles, then the rest of the book — all in the order the caller supplied
 * (pass `.order('sort_order')` from the query). The database's row order must
 * never decide which rules the model gets to apply.
 */
export function selectStewardRegulations<T extends RuleArticle>(
  articles: readonly T[],
  maxArticles: number = STEWARD_MAX_ARTICLES,
): T[] {
  const label = (a: T) => `${a.article_number ?? ''} ${a.title ?? ''}`;

  const picked: T[] = [];
  const taken = new Set<T>();

  const take = (a: T) => {
    if (taken.has(a) || picked.length >= maxArticles) return;
    taken.add(a);
    picked.push(a);
  };

  for (const rule of STEWARD_PINNED) {
    let matched = false;
    for (const a of articles) {
      if (!rule.test.test(label(a))) continue;
      matched = true;
      take(a);
    }
    if (!matched && rule.bodyFallback) {
      for (const a of articles) {
        if (rule.bodyFallback.test(a.body ?? '')) take(a);
      }
    }
  }

  const fillOrder = ['penalties', 'sporting', 'governance'];
  for (const category of fillOrder) {
    for (const a of articles) {
      if ((a.category ?? '').toLowerCase() === category) take(a);
    }
  }

  // Anything left (uncategorised rows) only if there is still room.
  for (const a of articles) take(a);

  return picked;
}

// Per-request metadata about the vision pre-pass in /steward, so
// callers can log/audit which model produced an image description
// without having to guess from the general `model`/`usage` fields
// (those describe the verdict-writing call, not the vision call).
export type ImageAnalysisMeta = {
  model:       string;
  usage:       { prompt_tokens: number; completion_tokens: number; total_tokens: number } | null;
  image_count: number;
};

// Same idea for the video pre-pass. null when no video evidence was
// submitted, or when every video failed to resolve/analyze.
export type VideoAnalysisMeta = {
  model:       string;
  usage:       { prompt_tokens: number; completion_tokens: number; total_tokens: number } | null;
  video_count: number;
};

export type PbStewardResult = {
  suggestion: {
    verdict:             string;
    confidence:          string;
    reasoning:           string;
    raw?:                string;
    cited_articles:      string[];
    pp_recommendation:   { min: number; max: number };
    // Standard time penalty (whole seconds) the scale attaches to the level
    // applied. 0 when the scale prescribes no time penalty (no further action,
    // DSQ, ban); null when the model did not state one.
    time_penalty_seconds?: number | null;
    mitigating_factors:  string[];
    aggravating_factors: string[];
    steward_notes:       string;
    parse_error?:        boolean;
  };
  image_analysis: ImageAnalysisMeta | null;
  video_analysis: VideoAnalysisMeta | null;
  model:      string;
  provider:   string;
  league:     string;
  disclaimer: string;
};

export type SetupAdjustment = {
  param_key:  string;
  delta:      number;
  confidence: 'low' | 'medium' | 'high';
  reasoning:  string;
};

export type PbSetupFeedbackResult = {
  adjustments:  SetupAdjustment[];
  summary:      string;
  raw?:         string;
  parse_error?: boolean;
  /**
   * Parc fermé only: moves the worker dropped or the model reported on
   * sliders parc fermé does not allow. They never enter `adjustments`.
   */
  parc_ferme_held_back?: Array<{ param_key: string; delta: number; reasoning?: string }>;
  model:        string;
  provider:     string;
  league:       string;
  disclaimer:   string;
};

export type PbInferError = {
  error:       string;
  model?:      string;
  provider?:   string;
  league?:     string;
  disclaimer?: string;
};

function getInternalKey(): string {
  const key = process.env.PITBOSS_INTERNAL_KEY;
  if (!key) throw new Error('PITBOSS_INTERNAL_KEY is not set');
  return key;
}

// Wrap the fetch + error-text read in try/catch so transport-level
// failures (bad URL, DNS failure, network drop, worker unreachable) come
// back as a consistent Error with a readable message instead of whatever
// raw exception the underlying fetch/URL implementation throws.
//
// An AbortController tied to a timer bounds the whole call. Without
// this, a hung waterfall on the worker side just rides out Vercel's
// maxDuration and takes the entire function down with it — callers
// like generateCoachingNarrative() never get their try/catch to run
// because the process is dead, not because the promise rejected.
async function workerPost(path: string, body: object, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${VALIDATED_WORKER_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'X-PitBoss-Key': getInternalKey(),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    // Distinguish "we gave up waiting" from other transport failures
    // (bad URL, DNS, network) so callers/logs can tell a slow worker
    // apart from a broken one.
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(`PitBoss worker request to ${path} timed out after ${timeoutMs}ms`);
    }
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`PitBoss worker request to ${path} failed before reaching the server: ${detail}`);
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let bodyText = '';
    try {
      bodyText = await res.text();
    } catch {
      bodyText = '<unreadable response body>';
    }
    throw new Error(`PitBoss ${path} error ${res.status}: ${bodyText}`);
  }

  try {
    return await res.json();
  } catch (err) {
    // Worker returned a non-JSON 2xx body; surface clearly instead of
    // throwing an opaque JSON.parse error upstream.
    throw new Error(`PitBoss ${path} returned a non-JSON response body`);
  }
}

export const pbInfer = (opts: InferOptions) =>
  workerPost(
    '/infer',
    { mode: 'primary', max_tokens: 1024, temperature: 0.3, ...opts },
    opts.timeoutMs
  ) as Promise<InferResult>;

export const pbSteward = (
  incident:    Record<string, unknown>,
  regulations: RuleArticle[],
  league:      string,
  timeoutMs:   number = STEWARD_TIMEOUT_MS
): Promise<PbStewardResult | PbInferError> =>
  workerPost('/steward', { incident, regulations, league }, timeoutMs);

export const pbSetupFeedback = (
  feedbackText:    string,
  knownParamKeys:  string[],
  context:         Record<string, unknown>,
  league:          string,
  timeoutMs?:      number
): Promise<PbSetupFeedbackResult | PbInferError> =>
  workerPost('/setup-feedback', {
    feedback_text:     feedbackText,
    known_param_keys:  knownParamKeys,
    context,
    league,
    ...(context?.parc_ferme === true ? { parc_ferme: true } : {}),
  }, timeoutMs);

export const pbHealth = () =>
  fetch(`${VALIDATED_WORKER_URL}/health`, {
    headers: { 'X-PitBoss-Key': getInternalKey() },
  }).then((r) => r.json());
