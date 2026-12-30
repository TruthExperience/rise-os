// src/lib/dynasty/matchup-tools.ts
//
// Pure helpers for Rise Dynasty scheduling requests (/matchup) and polls
// (/poll). No database imports, so the unit tests can run them with plain Node.

export const MATCHUP_STATUS_LABELS: Record<string, string> = {
  open: "Open",
  accepted: "Accepted",
  declined: "Declined",
  cancelled: "Cancelled",
  countered: "Countered",
};

export const MATCHUP_TIME_MAX = 120;
export const MATCHUP_NOTE_MAX = 200;
export const MATCHUP_QUESTION_MAX = 200;
export const POLL_OPTIONS_MAX = 10;
export const POLL_OPTION_MAX = 100;

/** `M-1` → `M-001`, matching the report and dispute numbering style. */
export function formatMatchupNumber(requestNumber: number): string {
  const n = Math.max(1, Math.trunc(requestNumber));
  return `M-${String(n).padStart(3, "0")}`;
}

/** Reads `M-001`, `m-1` or a bare `12`; anything else is null. */
export function parseMatchupNumber(input: string): number | null {
  const text = input.trim();
  const match = /^(?:m-?)?0*(\d{1,6})$/i.exec(text);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isInteger(value) && value >= 1 ? value : null;
}

export type PollOptionsResult =
  | { ok: true; options: string[] }
  | { ok: false; error: string };

/**
 * Splits a poll's answers: commas or new lines separate them. Trims each
 * answer, drops blanks and duplicates (case-insensitive), and requires 2–10
 * answers of at most 100 characters.
 */
export function parsePollOptions(input: string): PollOptionsResult {
  const parts = input
    .split(/[\n,]+/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const options: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    if (part.length > POLL_OPTION_MAX) {
      return {
        ok: false,
        error: `One answer is longer than ${POLL_OPTION_MAX} characters. Shorten it and try again.`,
      };
    }
    options.push(part);
  }
  if (options.length < 2) {
    return {
      ok: false,
      error: "Give at least two answers separated by commas, e.g. `options:Yes, No`.",
    };
  }
  if (options.length > POLL_OPTIONS_MAX) {
    return {
      ok: false,
      error: `A poll takes at most ${POLL_OPTIONS_MAX} answers. You gave ${options.length}.`,
    };
  }
  return { ok: true, options };
}

/** Keycap number emojis for reaction voting: 1️⃣ … 🔟. */
export const POLL_NUMBER_EMOJI = [
  "1\uFE0F\u20E3",
  "2\uFE0F\u20E3",
  "3\uFE0F\u20E3",
  "4\uFE0F\u20E3",
  "5\uFE0F\u20E3",
  "6\uFE0F\u20E3",
  "7\uFE0F\u20E3",
  "8\uFE0F\u20E3",
  "9\uFE0F\u20E3",
  "\uD83D\uDD1F",
];

/** The public poll message: question, numbered answers, how to vote. */
export function pollMessageText(input: {
  dynastyName: string;
  question: string;
  options: string[];
}): string {
  const lines = [
    `📊 **Poll — ${input.dynastyName}**`,
    `**${input.question}**`,
    "",
  ];
  input.options.forEach((option, index) => {
    lines.push(`${POLL_NUMBER_EMOJI[index] ?? `${index + 1}.`} ${option}`);
  });
  lines.push("", "React with the number to vote.");
  return lines.join("\n");
}
