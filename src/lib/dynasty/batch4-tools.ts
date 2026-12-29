// src/lib/dynasty/batch4-tools.ts
//
// Pure helpers for the batch 4 /dynasty commands:
//   /dynasty champion      show the champion, or set it (staff only)
//   /dynasty coach-add     add a coach by typed name (no Discord account yet)
//   /dynasty coach-remove  remove a coach by typed name and free their team
//   /dynasty connection    show or change the server <-> Rise OS league link
//   /dynasty gotw          show or pick the Game of the Week and post its card
//
// A typed coach has no Discord id. The coach row needs one (discord_id is not
// null and unique per dynasty), so a typed coach gets a stable placeholder
// keyed by their name. The prefix keeps it apart from real Discord ids.

export const TYPED_COACH_PREFIX = "typed:";

/** Trims and collapses whitespace in a typed coach name. */
export function normalizeCoachName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim();
}

/** Case-insensitive key for matching a typed coach name. */
export function coachNameKey(name: string): string {
  return normalizeCoachName(name).toLowerCase();
}

/** Placeholder discord_id for a typed coach: "typed:<lowercase name>". */
export function typedCoachDiscordId(name: string): string {
  return `${TYPED_COACH_PREFIX}${coachNameKey(name)}`;
}

/** True when a coach row was added by typed name, not by Discord account. */
export function isTypedCoachDiscordId(value: string): boolean {
  return value.startsWith(TYPED_COACH_PREFIX);
}

/**
 * Picks the one active coach with this display name.
 * `matches` holds the exact case-insensitive matches; when there are none,
 * `partial` holds coaches whose name contains the query.
 */
export function pickCoachByName<T extends { display_name?: string | null }>(
  coaches: T[],
  query: string
): { coach: T | null; matches: T[]; partial: T[] } {
  const key = coachNameKey(query);
  if (!key) return { coach: null, matches: [], partial: [] };
  const matches = coaches.filter(
    (coach) => coachNameKey(coach.display_name ?? "") === key
  );
  if (matches.length === 1) return { coach: matches[0], matches, partial: [] };
  if (matches.length > 1) return { coach: null, matches, partial: [] };
  const partial = coaches.filter((coach) =>
    coachNameKey(coach.display_name ?? "").includes(key)
  );
  return { coach: partial.length === 1 ? partial[0] : null, matches: [], partial };
}
