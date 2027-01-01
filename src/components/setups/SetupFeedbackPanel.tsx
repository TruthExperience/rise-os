// src/components/setups/SetupFeedbackPanel.tsx
'use client';

import { useState } from 'react';
import { setupParamLabel } from '@/lib/pitboss/setup-labels';
import VoiceMicButton from '@/components/pitboss/VoiceMicButton';

interface SetupAdjustment {
  param_key:  string;
  delta:      number;
  confidence: 'low' | 'medium' | 'high';
  reasoning:  string;
}

interface FeedbackResponse {
  feedback_id?:                 string;
  resulting_recommendation_id:  string | null;
  adjustments:                  SetupAdjustment[];
  adjusted_setup?:               Record<string, number>;
  summary:                       string;
  disclaimer?:                   string;
  parse_error:                   boolean;
  // Moves the model asked for on sliders parc fermé does not allow. They were
  // dropped before the plan was made, so the sliders keep their value.
  parc_ferme_blocked?:           { param_key: string; delta: number; reason: string }[];
}

interface SetupFeedbackPanelProps {
  recommendationId: string;
  currentSetup:     Record<string, number>;
  // Discord snowflake from session.user.discordId (next-auth jwt strategy,
  // token.sub / p.id). NOT a pitboss.drivers.id — the API route resolves
  // that server-side via resolveDriverIdFromSession().
  discordId?:       string;
  // Parc fermé toggle from the page. Sent with the feedback request so only
  // the allowed sliders can move.
  parcFerme?:       boolean;
  onAdjusted?:      (newRecommendationId: string, adjustedSetup: Record<string, number>) => void;
}

// The feedback route allows 60s of work. Wait a little longer than that, then
// stop waiting so a dropped connection cannot leave the panel on
// "Analyzing feedback…" forever.
const FEEDBACK_TIMEOUT_MS = 70000;

export function SetupFeedbackPanel({
  recommendationId,
  currentSetup,
  discordId,
  parcFerme = false,
  onAdjusted,
}: SetupFeedbackPanelProps) {
  const [feedbackText, setFeedbackText] = useState('');
  const [submitting, setSubmitting]     = useState(false);
  const [result, setResult]             = useState<FeedbackResponse | null>(null);
  const [error, setError]               = useState<string | null>(null);
  // Spoken words are rewritten into a clear feedback prompt in the box, and
  // the raw transcript stays on screen so the driver can compare them.
  const [rewriting, setRewriting]       = useState(false);
  const [voiceNotice, setVoiceNotice]   = useState<string | null>(null);
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);

  async function handleVoiceText(text: string) {
    setVoiceTranscript(text);
    setResult(null);
    setError(null);
    setVoiceNotice(null);
    setRewriting(true);
    try {
      const res = await fetch('/api/pitboss/setups/feedback-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.prompt !== 'string' || !data.prompt.trim()) {
        throw new Error(data.error ?? 'Could not rewrite the speech');
      }
      setFeedbackText(data.prompt.trim());
      setVoiceNotice('Speech turned into a feedback prompt. Check the words and edit them before you send.');
    } catch {
      setFeedbackText((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
      setVoiceNotice('Could not rewrite the speech. Your raw words are in the box.');
    } finally {
      setRewriting(false);
    }
  }

  async function handleSubmit() {
    if (!feedbackText.trim() || submitting || rewriting) return;

    setSubmitting(true);
    setError(null);
    setResult(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FEEDBACK_TIMEOUT_MS);

    try {
      const res = await fetch(`/api/setups/recommendations/${recommendationId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback_text: feedbackText, discord_id: discordId, parc_ferme: parcFerme }),
        signal: controller.signal,
      });

      let data: FeedbackResponse & { error?: string } = {} as FeedbackResponse & { error?: string };
      try {
        data = await res.json();
      } catch {
        // Not JSON (for example a gateway timeout page).
      }

      if (!res.ok) {
        setError(data.error ?? `Failed to process feedback (${res.status})`);
        return;
      }

      setResult(data);

      if (data.resulting_recommendation_id && data.adjusted_setup) {
        onAdjusted?.(data.resulting_recommendation_id, data.adjusted_setup);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Feedback analysis timed out. Your text is still in the box. Please try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Network error');
      }
    } finally {
      clearTimeout(timer);
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-white font-bold text-base uppercase tracking-widest">Feedback</h2>
      </div>

      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label htmlFor="setup-feedback" className="block text-xs text-gray-500 uppercase tracking-widest">
              How does the car feel?
            </label>
            <VoiceMicButton
              label="Speak feedback"
              className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              disabled={submitting || rewriting}
              title="Speak your feedback and it will be turned into a feedback prompt in the box below"
              onText={(text) => void handleVoiceText(text)}
            />
          </div>
          <textarea
            id="setup-feedback"
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="e.g. Loose on exit through the fast corners, understeers into hairpins"
            rows={3}
            disabled={submitting || rewriting}
            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#E8284A] disabled:opacity-50"
          />
          {rewriting && (
            <p className="mt-2 text-xs text-gray-400">Turning speech into a feedback prompt…</p>
          )}
          {voiceNotice && !rewriting && (
            <p className="mt-2 text-xs text-gray-400">{voiceNotice}</p>
          )}
          {voiceTranscript && !rewriting && (
            <p className="mt-1 text-[11px] text-gray-600">Heard: {voiceTranscript}</p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting || rewriting || !feedbackText.trim()}
          className="w-full rounded-xl bg-[#E8284A] py-3 text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {rewriting ? 'Turning speech into a prompt…' : submitting ? 'Analyzing feedback…' : 'Get adjusted setup'}
        </button>

        {error && (
          <div className="rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {result?.parse_error && (
          <div className="rounded-xl border border-yellow-900 bg-yellow-950/50 px-4 py-3 text-sm text-yellow-300">
            Couldn't interpret that feedback automatically. Flagged for manual review.
          </div>
        )}

        {result && !result.parse_error && (
          <SetupFeedbackResult result={result} currentSetup={currentSetup} />
        )}
      </div>
    </div>
  );
}

function SetupFeedbackResult({
  result,
  currentSetup,
}: {
  result:       FeedbackResponse;
  currentSetup: Record<string, number>;
}) {
  const blocked = result.parc_ferme_blocked ?? [];
  const hasAdjustments = result.adjustments.length > 0;

  return (
    <div className="space-y-3">
      {hasAdjustments ? (
        <>
          {result.summary && (
            <p className="text-sm text-gray-400">{result.summary}</p>
          )}

          <div className="rounded-xl border border-gray-800 overflow-hidden">
            <table className="w-full table-auto text-sm">
              <thead className="bg-gray-800 text-gray-500">
                <tr>
                  <th className="text-left px-2 py-2 text-[10px] uppercase tracking-wider font-medium">Parameter</th>
                  <th className="text-right px-2 py-2 text-[10px] uppercase tracking-wider font-medium">Before</th>
                  <th className="text-right px-2 py-2 text-[10px] uppercase tracking-wider font-medium">After</th>
                  <th className="text-left px-2 py-2 text-[10px] uppercase tracking-wider font-medium">Conf.</th>
                </tr>
              </thead>
              <tbody>
                {result.adjustments.map((adj) => {
                  const before = currentSetup[adj.param_key] ?? 0;
                  // The API returns the setup the engine actually produced (legal
                  // range, slider step, override). Showing `before + delta` instead
                  // displayed values the driver could not enter — and a delta the
                  // clamp had swallowed still appeared as an adjustment.
                  const after  = result.adjusted_setup?.[adj.param_key] ?? before + adj.delta;
                  const delta  = formatNumber(after - before);
                  return (
                    <tr key={adj.param_key} className="border-t border-gray-800">
                      <td className="px-2 py-2.5 text-gray-300 text-xs">{setupParamLabel(adj.param_key)}</td>
                      <td className="px-2 py-2.5 text-right text-gray-500 font-mono text-xs whitespace-nowrap">{formatNumber(before)}</td>
                      <td className="px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap">
                        <span className={delta > 0 ? 'text-green-400' : delta < 0 ? 'text-[#E8284A]' : 'text-gray-500'}>
                          {formatNumber(after)}
                          <span className="text-gray-600 ml-1">
                            ({delta > 0 ? '+' : ''}{delta})
                          </span>
                        </span>
                      </td>
                      <td className="px-2 py-2.5">
                        <ConfidenceBadge confidence={adj.confidence} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-gray-800 bg-black/20 px-4 py-3 text-sm text-gray-500">
          {result.summary || 'No adjustments could be derived from that feedback — try being more specific.'}
        </div>
      )}

      {blocked.length > 0 && <ParcFermeBlockedList moves={blocked} />}

      {hasAdjustments && result.disclaimer && (
        <p className="text-xs text-gray-600 italic">{result.disclaimer}</p>
      )}
    </div>
  );
}

function ParcFermeBlockedList({
  moves,
}: {
  moves: { param_key: string; delta: number; reason: string }[];
}) {
  return (
    <div className="rounded-xl border border-yellow-800/60 bg-yellow-950/20 px-4 py-3">
      <p className="text-[10px] uppercase tracking-widest text-yellow-500/80">Parc fermé: blocked</p>
      <ul className="mt-1 space-y-0.5">
        {moves.map((m) => (
          <li key={m.param_key} className="text-xs text-gray-300">
            <span className="text-white">{setupParamLabel(m.param_key)}</span>
            <span className="text-gray-500"> asked {m.delta > 0 ? '+' : ''}{m.delta}</span>
          </li>
        ))}
      </ul>
      <p className="text-gray-500 text-xs mt-1">
        Parc fermé blocks these sliders. They keep their value.
      </p>
    </div>
  );
}

// The engine works in slider steps (0.1, 0.5), so plain float arithmetic
// produced values like -2.1000000000000005 in the table.
function formatNumber(value: number): number {
  return Number(value.toFixed(2));
}

function ConfidenceBadge({ confidence }: { confidence: 'low' | 'medium' | 'high' }) {
  const styles = {
    high:   'bg-green-950 text-green-400 border-green-800',
    medium: 'bg-yellow-950 text-yellow-400 border-yellow-800',
    low:    'bg-gray-800 text-gray-500 border-gray-700',
  }[confidence];

  return (
    <span className={`inline-block rounded border px-1 py-0.5 text-[10px] leading-4 ${styles}`}>
      {confidence}
    </span>
  );
}
