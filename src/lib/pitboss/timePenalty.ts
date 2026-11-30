// src/lib/pitboss/timePenalty.ts
//
// One reading of a suggested time penalty, shared by the Discord analysis
// summary and the web incident panel. The two used to be able to disagree
// because only the points were stored; both now render the stored
// pitboss.incidents.ai_time_penalty_seconds through this file.
//
// The penalty scale attaches a standard time penalty to a level (+3 s, +5 s,
// +10 s ...), so the model returns a single number of seconds:
//   null -> it did not state one          -> "not specified"
//   0    -> the scale says none / DSQ ban -> "none"
//   5    -> "+5 s"

/** Renders a stored/model value the way both surfaces should show it. */
export function formatTimePenaltySeconds(
  seconds: number | string | null | undefined
): string {
  if (seconds === null || seconds === undefined || seconds === "") return "not specified";
  const n = Number(seconds);
  if (!Number.isFinite(n)) return "not specified";
  if (n <= 0) return "none";
  const rounded = Math.round(n * 10) / 10;
  return `+${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} s`;
}

/**
 * The value to write into ai_time_penalty_seconds: a whole, non-negative
 * second count, or null when the model did not give a usable number. `0` is
 * kept as 0 (the scale prescribing no time penalty) and is not the same as
 * null (nothing stated).
 */
export function timePenaltySecondsValue(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}
