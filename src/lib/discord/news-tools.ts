// Pure helpers for the league news webhook (no server or database imports).

export const NEWS_TITLE_MAX = 256;
export const NEWS_BODY_MAX = 4000;
export const NEWS_COLOR = 0xe10600;

export interface NewsSubmission {
  title?: unknown;
  content?: unknown;
  message?: unknown;
  body?: unknown;
  url?: unknown;
  image_url?: unknown;
  imageUrl?: unknown;
  source?: unknown;
  division?: unknown;
}

export interface NewsDivisionRow {
  id: string;
  division_code?: string | null;
  division_name?: string | null;
  discord_news_channel_id?: string | null;
}

export interface DiscordNewsPayload {
  allowed_mentions: { parse: string[] };
  embeds: {
    title?: string;
    description: string;
    url?: string;
    color: number;
    author?: { name: string };
    image?: { url: string };
    footer: { text: string };
  }[];
}

export type BuiltNewsMessage =
  | {
      ok: true;
      payload: DiscordNewsPayload;
      title: string | null;
      content: string;
      url: string | null;
      imageUrl: string | null;
      source: string | null;
    }
  | { ok: false; error: string };

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function httpUrl(value: unknown): string | null {
  const s = clean(value);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const TOKEN_RE = /^[A-Za-z0-9_-]{24,128}$/;

/** A webhook token is a long random string. Short or odd values are rejected. */
export function isNewsWebhookToken(value: unknown): value is string {
  return typeof value === "string" && TOKEN_RE.test(value.trim());
}

/** Full webhook URL an admin can copy from the setup dashboard. */
export function newsWebhookUrl(origin: string, token: string): string {
  const base = origin.replace(/\/+$/, "");
  return `${base}/api/discord/news?token=${encodeURIComponent(token)}`;
}

function normKey(value: unknown): string {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/**
 * Find the division a webhook's "division" value names. Matches the division
 * code ("T2", "F2") or name ("Division 2"), and short forms such as "D2" /
 * "div 2" against a division named "Division 2" (W11 D2 is code T2).
 * Returns null when the value is empty or does not name exactly one division.
 */
export function matchNewsDivision<T extends NewsDivisionRow>(
  divisions: T[],
  value: unknown
): T | null {
  const key = normKey(value);
  if (!key) return null;

  const exact = divisions.find(
    (d) => normKey(d.division_code) === key || normKey(d.division_name) === key
  );
  if (exact) return exact;

  const short = key.match(/^(?:d|div|division)(\d+)$/);
  if (short) {
    const id = `division${Number(short[1])}`;
    const named = divisions.filter((d) => {
      const name = normKey(d.division_name);
      return name === id || name.startsWith(id);
    });
    if (named.length === 1) return named[0];
  }
  return null;
}

/** Turn a news submission into a Discord message payload for the bot. */
export function buildDiscordNewsMessage(
  input: NewsSubmission,
  brandName: string,
  opts: { authorName?: unknown } = {}
): BuiltNewsMessage {
  const title = clean(input.title);
  const content = clean(input.content ?? input.message ?? input.body);
  const rawUrl = clean(input.url);
  const rawImage = clean(input.image_url ?? input.imageUrl);
  const source = clean(input.source);

  if (!content) return { ok: false, error: "message is required" };
  if (content.length > NEWS_BODY_MAX) {
    return { ok: false, error: `message must be ${NEWS_BODY_MAX} characters or fewer` };
  }
  if (title.length > NEWS_TITLE_MAX) {
    return { ok: false, error: `title must be ${NEWS_TITLE_MAX} characters or fewer` };
  }

  const url = httpUrl(rawUrl);
  if (rawUrl && !url) return { ok: false, error: "url must start with http:// or https://" };
  const imageUrl = httpUrl(rawImage);
  if (rawImage && !imageUrl) {
    return { ok: false, error: "image_url must start with http:// or https://" };
  }

  const brand = clean(brandName) || "League News";
  const footerText = `${brand}${source ? ` · ${source}` : ""}`.slice(0, 2048);
  const authorName = clean(opts.authorName);

  const embed: DiscordNewsPayload["embeds"][number] = {
    description: content,
    color: NEWS_COLOR,
    footer: { text: footerText },
    ...(authorName ? { author: { name: authorName.slice(0, 256) } } : {}),
    ...(title ? { title } : {}),
    ...(url ? { url } : {}),
    ...(imageUrl ? { image: { url: imageUrl } } : {}),
  };

  return {
    ok: true,
    payload: { allowed_mentions: { parse: [] }, embeds: [embed] },
    title: title || null,
    content,
    url,
    imageUrl,
    source: source || null,
  };
}
