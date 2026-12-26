// src/lib/dynasty/team-tools.ts
//
// Pure helpers for the dynasty tools added in batch 5: rankings, quick rules,
// the dynasty Discord role, per-coach timezones and ready checks. No database
// access here, so every rule is tested without Supabase.

/** Most teams one rankings list may hold. */
export const RANKINGS_MAX = 25;
/** Longest quick-rules text, in characters. */
export const RULES_MAX = 1000;
/** Longest ready note, in characters. */
export const READY_NOTE_MAX = 120;

/**
 * Ranked team names from typed or read text: one per line or comma, with an
 * optional leading rank such as `1.` or `2)` dropped, duplicates dropped and
 * the list capped at 25.
 */
export function parseRankedTeams(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const piece of raw.split(/[\n,;]+/)) {
    const name = piece
      .replace(/^\s*\d+\s*[.):\-]?\s*/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length >= RANKINGS_MAX) break;
  }
  return names;
}

/** The ranked team names saved on the dynasty, or an empty list. */
export function readRankings(settings: Record<string, unknown> | null | undefined): string[] {
  const raw = settings?.rankings;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, RANKINGS_MAX);
}

/** The quick rules saved on the dynasty, or an empty string. */
export function readRulesText(settings: Record<string, unknown> | null | undefined): string {
  const raw = settings?.rules_text;
  return typeof raw === "string" ? raw.trim().slice(0, RULES_MAX) : "";
}

/** The Discord role id used for this dynasty, or null when none is set. */
export function readDiscordRoleId(
  settings: Record<string, unknown> | null | undefined
): string | null {
  const raw = settings?.discord_role_id;
  return typeof raw === "string" && /^\d{5,25}$/.test(raw) ? raw : null;
}

/** `1. Alabama` lines for a rankings list. */
export function rankingsLines(teams: string[]): string[] {
  return teams.map((team, index) => `${index + 1}. ${team}`);
}

function zonedParts(
  date: Date,
  timezone: string
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) parts[part.type] = part.value;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** How far `timezone`'s wall clock is ahead of UTC at `date`, in milliseconds. */
function timezoneOffsetMs(date: Date, timezone: string): number {
  const p = zonedParts(date, timezone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/**
 * The next 9 PM in `timezone` at or after `now`: the local advance reminder
 * time shown by `/dynasty timezone`. Works on IANA names with no library; a
 * second pass settles the offset across a daylight-saving change.
 */
export function nextNinePm(timezone: string, now: Date = new Date()): Date {
  const p = zonedParts(now, timezone);
  const todayNine = Date.UTC(p.year, p.month - 1, p.day, 21, 0, 0);
  let instant = todayNine - timezoneOffsetMs(new Date(todayNine), timezone);
  instant = todayNine - timezoneOffsetMs(new Date(instant), timezone);
  if (instant <= now.getTime()) {
    const tomorrowNine = todayNine + 24 * 60 * 60 * 1000;
    instant = tomorrowNine - timezoneOffsetMs(new Date(tomorrowNine), timezone);
    instant = tomorrowNine - timezoneOffsetMs(new Date(instant), timezone);
  }
  return new Date(instant);
}

/** A date as a wall-clock time in `timezone`, e.g. `9:00 PM GMT`. */
export function formatLocalTime(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

/** One coach's ready mark for the current week. */
export interface ReadyMark {
  discord_id: string;
  ready: boolean;
}

/** Who is ready, not ready and not answered, by coach Discord id. */
export function summarizeReadiness(
  coachIds: string[],
  marks: ReadyMark[]
): { ready: string[]; notReady: string[]; unmarked: string[] } {
  const byId = new Map<string, boolean>();
  for (const mark of marks) byId.set(mark.discord_id, mark.ready);

  const ready: string[] = [];
  const notReady: string[] = [];
  const unmarked: string[] = [];
  for (const id of coachIds) {
    const mark = byId.get(id);
    if (mark === true) ready.push(id);
    else if (mark === false) notReady.push(id);
    else unmarked.push(id);
  }
  return { ready, notReady, unmarked };
}
