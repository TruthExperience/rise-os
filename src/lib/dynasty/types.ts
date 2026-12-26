// src/lib/dynasty/types.ts
//
// Shapes for the dynasty backbone: a league's dynasty, its teams, and the
// coaches who hold them. The tables are rise_os.dynasties,
// rise_os.dynasty_teams and rise_os.dynasty_coaches — see the migration
// 20261130_01_dynasty_backbone.sql for why they live in rise_os.

export const DYNASTY_ROLES = ["commissioner", "admin", "coach"] as const;
export type DynastyRole = (typeof DYNASTY_ROLES)[number];

/** Roles that can change the dynasty (add coaches, assign teams, ...). */
export const DYNASTY_MANAGER_ROLES: readonly DynastyRole[] = ["commissioner", "admin"];

/** Lower rank = more authority. Used only for ordering a member list. */
const ROLE_RANK: Record<DynastyRole, number> = {
  commissioner: 0,
  admin: 1,
  coach: 2,
};

export const DYNASTY_ROLE_LABEL: Record<DynastyRole, string> = {
  commissioner: "Commissioner",
  admin: "Admin",
  coach: "Coach",
};

export type CoachStatus = "active" | "left" | "removed";

export type DynastyPhase =
  | "setup"
  | "preseason"
  | "regular"
  | "postseason"
  | "offseason";

export const PHASE_LABEL: Record<DynastyPhase, string> = {
  setup: "Setting up",
  preseason: "Preseason",
  regular: "Regular season",
  postseason: "Playoffs",
  offseason: "Off-season",
};

export interface Dynasty {
  id: string;
  league_id: string;
  name: string;
  /** Catalog id (cfb27, madden26, ...); null for leagues that predate it. */
  game_title: string | null;
  season_number: number;
  week: number;
  phase: DynastyPhase;
  timezone: string;
  max_teams: number;
  settings: Record<string, unknown>;
  created_by_discord_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DynastyTeam {
  id: string;
  dynasty_id: string;
  name: string;
  abbreviation: string | null;
  conference: string | null;
  division: string | null;
  emoji: string | null;
  color: string | null;
  is_user_controlled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DynastyCoach {
  id: string;
  dynasty_id: string;
  discord_id: string;
  display_name: string | null;
  team_id: string | null;
  role: DynastyRole;
  status: CoachStatus;
  /** The coach's own IANA timezone, or null when they have not set one. */
  timezone?: string | null;
  joined_at: string;
  created_at: string;
  updated_at: string;
}

/** A coach with the team the caller joined in — what member lists render. */
export interface CoachWithTeam extends DynastyCoach {
  team: { id: string; name: string; emoji: string | null } | null;
}

export function isDynastyRole(value: unknown): value is DynastyRole {
  return typeof value === "string" && (DYNASTY_ROLES as readonly string[]).includes(value);
}

export function isDynastyManager(role: DynastyRole | null | undefined): boolean {
  return role === "commissioner" || role === "admin";
}

export function roleLabel(role: DynastyRole): string {
  return DYNASTY_ROLE_LABEL[role];
}

export function roleRank(role: DynastyRole): number {
  return ROLE_RANK[role];
}

/**
 * Where the dynasty is in its season: which season, which week, which phase.
 * The week means something different per phase — 0 during the preseason and
 * the off-season, the regular-season week from 1, and the playoff round during
 * the post-season — which is why the phase is never optional.
 */
export interface DynastyState {
  season_number: number
  week: number
  phase: DynastyPhase
}

/** A team on one line of the bracket. Sets the shape of a hand-set field. */
export interface PlayoffFieldEntry {
  id: string;
  name: string;
}

/**
 * The post-season field a commissioner named by hand, in seed order, or null
 * when the bracket should seed itself from the standings.
 *
 * The field belongs to the season it was named for. One carried over from last
 * season is ignored rather than reused: a field is a judgement about one season's
 * results, and nobody re-confirmed it for the next one.
 */
export function playoffFieldOf(dynasty: Dynasty): PlayoffFieldEntry[] | null {
  const raw = dynasty.settings?.playoff_field;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;

  const stored = raw as Record<string, unknown>;
  if (stored.season_number !== dynasty.season_number) return null;

  const teams = Array.isArray(stored.teams) ? stored.teams : [];
  const entries: PlayoffFieldEntry[] = [];
  for (const item of teams) {
    if (typeof item !== "object" || item === null) continue;
    const { id, name } = item as Record<string, unknown>;
    if (typeof id === "string" && typeof name === "string") entries.push({ id, name });
  }

  return entries.length >= 2 ? entries : null;
}

/**
 * Bowl names for one season, keyed by calendar week and then by either team in
 * the game — `Map<week, Map<franchiseId, bowl name>>`.
 *
 * The game shows a bowl's name and nothing in `rise_os.games` carries it, so a
 * commissioner names them once and the cards read them back. Keying by team
 * rather than by position means the name stays on the game however the fixtures
 * are ordered, and naming either side is enough.
 */
export type BowlNames = Map<number, Map<string, string>>;

/**
 * The bowl names named for this season, or null when none are.
 *
 * Like the hand-set playoff field, they belong to the season they were named
 * for: last season's bowl names are not reused, because the same week is a
 * different set of games.
 */
export function bowlNamesOf(dynasty: Dynasty): BowlNames | null {
  const raw = dynasty.settings?.bowl_names;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;

  const stored = raw as Record<string, unknown>;
  if (stored.season_number !== dynasty.season_number) return null;

  const weeks = stored.weeks;
  if (typeof weeks !== "object" || weeks === null || Array.isArray(weeks)) return null;

  const names: BowlNames = new Map();
  for (const [key, value] of Object.entries(weeks as Record<string, unknown>)) {
    const week = Number(key);
    if (!Number.isInteger(week)) continue;
    if (typeof value !== "object" || value === null || Array.isArray(value)) continue;

    const weekNames = new Map<string, string>();
    for (const [franchiseId, name] of Object.entries(value as Record<string, unknown>)) {
      if (typeof name === "string" && name.trim() !== "") {
        weekNames.set(franchiseId, name.trim());
      }
    }
    if (weekNames.size > 0) names.set(week, weekNames);
  }

  return names.size > 0 ? names : null;
}

/** The bowl named for a game, matched on either side of it. */
export function bowlNameFor(
  names: BowlNames | null,
  week: number,
  homeTeamId: string,
  awayTeamId: string
): string | null {
  const weekNames = names?.get(week);
  if (!weekNames) return null;
  return weekNames.get(homeTeamId) ?? weekNames.get(awayTeamId) ?? null;
}

export interface BowlAssignment {
  team: string;
  bowl: string;
}

/**
 * `Memphis = Citrus Bowl, Toledo = Las Vegas Bowl` into pairs.
 *
 * Commas and semicolons separate the games; the first `=` in each separates the
 * team from the bowl, so a bowl called "Rose Bowl = presented by …" keeps its
 * punctuation. Items with no bowl name come back as problems instead of being
 * silently dropped.
 */
export function parseBowlAssignments(raw: string): {
  entries: BowlAssignment[];
  problems: string[];
} {
  const entries: BowlAssignment[] = [];
  const problems: string[] = [];

  for (const item of raw.split(/[,;\n]/)) {
    const piece = item.trim();
    if (piece === "") continue;

    const split = piece.indexOf("=");
    if (split < 0) {
      problems.push(piece);
      continue;
    }

    const team = piece.slice(0, split).trim();
    const bowl = piece.slice(split + 1).trim().slice(0, 80);
    if (team === "" || bowl === "") {
      problems.push(piece);
      continue;
    }
    entries.push({ team, bowl });
  }

  return { entries, problems };
}

/** True for an IANA timezone name such as America/New_York. */
export function isValidTimezone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 64) return false;
  if (!/^[A-Za-z][A-Za-z0-9_+\-/]*$/.test(trimmed)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export const BUBBLE_TEAMS_MAX = 16;

/**
 * Bubble team names from a comma-separated string: trimmed, empty pieces
 * dropped, duplicates (case-insensitive) dropped, capped at 16.
 */
export function parseBubbleTeamNames(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const piece of raw.split(/[,\n;]/)) {
    const name = piece.replace(/\s+/g, " ").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length >= BUBBLE_TEAMS_MAX) break;
  }
  return names;
}

/** The bubble team names saved on the dynasty, or an empty list. */
export function readBubbleTeams(settings: Record<string, unknown> | null | undefined): string[] {
  const raw = settings?.bubble_teams;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, BUBBLE_TEAMS_MAX);
}

/** The state of a dynasty row, for writers that compare before they write. */
export function dynastyStateOf(dynasty: Dynasty): DynastyState {
  return {
    season_number: dynasty.season_number,
    week: dynasty.week,
    phase: dynasty.phase,
  };
}

/** "Season 2 · Week 5" or "Preseason" — the one-line state every command shows. */
export function dynastyStateLabel(dynasty: Dynasty): string {
  const phase = PHASE_LABEL[dynasty.phase] ?? dynasty.phase;
  if (dynasty.phase === "setup") return phase;
  // The preseason and the off-season sit outside the calendar, so they carry no
  // week. A regular week 0 is a real week — college football plays one.
  const week =
    dynasty.phase === "regular" || dynasty.phase === "postseason"
      ? ` · Week ${dynasty.week}`
      : "";
  return `Season ${dynasty.season_number} · ${phase}${week}`;
}
