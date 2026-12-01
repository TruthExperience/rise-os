// src/lib/dynasty/season.ts
//
// The week and season state machine for a dynasty.
//
//   setup ──/season start──▶ preseason (no week: no games)
//   preseason ──/advance──▶ regular week 0
//   regular week n ──/advance──▶ regular week n+1        (n < last week)
//   regular week N ──/advance──▶ postseason round 1      (playoffRounds > 0)
//   regular week N ──/advance──▶ offseason               (no playoffs)
//   postseason round r ──/advance──▶ postseason round r+1 (r < playoffRounds)
//   postseason round R ──/advance──▶ offseason
//   offseason ──/season start──▶ preseason of season n+1
//
// `setup` and `offseason` are the only phases `/advance` cannot leave: the
// season has to be opened first, which is what keeps a dynasty from skipping a
// season by holding down the advance button.
//
// A dynasty week is the calendar week the fixtures use, so the regular season
// starts at the title's first week — 0 for college football, which plays a real
// Week 0 slate. The preseason is the phase before it, with no week and no games.
// The numbers come from the game title's season shape
// (src/lib/games/titles.ts) so CFB runs 15 weeks and Madden 18 without anyone
// typing them, and `settings.regular_weeks` / `settings.playoff_weeks` override
// them for a league whose rulebook says otherwise.
//
// This module is pure: it computes the next state and describes it. The write
// is store.applyDynastyState, which refuses if the row moved underneath it.

import { getGameTitle, latestGameTitle, sportFamilyOf } from "@/lib/games/titles";
import {
  PHASE_LABEL,
  type Dynasty,
  type DynastyPhase,
  type DynastyState,
} from "./types";

export interface SeasonConfig {
  /** Regular-season weeks before the post-season. */
  regularWeeks: number;
  /** Games each team plays in the regular season, from the title. */
  regularGames: number;
  /** First calendar week of the regular season (0 for college football). */
  firstWeek: number;
  /** Last calendar week of the regular season, conference championship included. */
  lastWeek: number;
  /** Teams in the post-season field; 0 when the title crowns a champion instead. */
  playoffTeams: number;
  /** Post-season rounds; 0 when the title crowns a season champion instead. */
  playoffRounds: number;
  championship: string;
  /** Where the numbers came from, so `/season status` can say so. */
  source: "dynasty settings" | "game title" | "default";
}

export const DEFAULT_REGULAR_WEEKS = 12;
export const MAX_REGULAR_WEEKS = 40;
export const MAX_PLAYOFF_ROUNDS = 10;
export const MAX_PLAYOFF_TEAMS = 128;

/**
 * How much of the regular season a team must have played before the bracket
 * seeds itself from the standings: three quarters, so 9 of 12 in college
 * football.
 *
 * The floor exists because seeding off a partial season is not a smaller version
 * of seeding off a real one — two weeks of results makes half the league
 * undefeated, and the tiebreak then decides the field on point differential from
 * two games. A commissioner can still seed from the standings with
 * `/advance confirm:true`, or skip the standings entirely by naming the field
 * from the game's own CFP screen with `/season playoffs`.
 */
export const BRACKET_SAMPLE_RATIO = 0.75;

/** Games a seeded team must have played for the bracket to build itself. */
export function bracketSampleFloor(config: SeasonConfig): number {
  return Math.max(1, Math.ceil(config.regularGames * BRACKET_SAMPLE_RATIO));
}
/** A single `/advance` may not jump more than this many steps. */
export const MAX_ADVANCE_STEPS = 20;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function intSetting(
  settings: Record<string, unknown> | null | undefined,
  key: string
): number | null {
  const raw = (settings ?? {})[key];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(value) ? Math.trunc(value) : null;
}

/**
 * The title whose season shape applies: the edition itself when the league
 * names one (`cfb27`), otherwise the family's newest edition (`cfb` -> the
 * latest College Football in the catalog).
 *
 * That fallback matters: every league created before the catalog stores a
 * family id, so without it a CFB dynasty opened a 12-week season with no
 * playoffs instead of 15 weeks and four rounds.
 */
function titleFor(dynasty: Dynasty) {
  return (
    getGameTitle(dynasty.game_title) ??
    latestGameTitle(sportFamilyOf(dynasty.game_title))
  );
}

/** Regular-season length and playoff depth for this dynasty. */
export function seasonConfig(dynasty: Dynasty): SeasonConfig {
  const title = titleFor(dynasty);
  const overrideWeeks = intSetting(dynasty.settings, "regular_weeks");
  const overridePlayoffs = intSetting(dynasty.settings, "playoff_weeks");
  const overrideTeams = intSetting(dynasty.settings, "playoff_teams");

  const regularWeeks = clamp(
    overrideWeeks ?? title?.season.regularSeasonWeeks ?? DEFAULT_REGULAR_WEEKS,
    1,
    MAX_REGULAR_WEEKS
  );
  const playoffRounds = clamp(
    overridePlayoffs ?? title?.season.playoffRounds ?? 0,
    0,
    MAX_PLAYOFF_ROUNDS
  );
  const playoffTeams = clamp(
    overrideTeams ?? title?.season.playoffTeams ?? 0,
    0,
    MAX_PLAYOFF_TEAMS
  );

  const firstWeek = clamp(title?.season.firstWeek ?? 1, 0, 1);
  const regularGames = clamp(
    title?.season.regularSeasonGames ?? regularWeeks,
    1,
    200
  );

  return {
    regularWeeks,
    regularGames,
    firstWeek,
    lastWeek: firstWeek + regularWeeks - 1,
    playoffTeams,
    playoffRounds,
    championship: title?.season.championship ?? "Championship",
    source:
      overrideWeeks !== null || overridePlayoffs !== null || overrideTeams !== null
        ? "dynasty settings"
        : title
          ? "game title"
          : "default",
  };
}

export interface StateStep {
  from: DynastyState;
  to: DynastyState;
  /** What this one step did, in words the channel reads. */
  note: string;
}

export interface AdvanceResult {
  steps: StateStep[];
  /** The state after the steps that ran. Unchanged when none did. */
  state: DynastyState;
  /** Set when advancing stopped short of the weeks asked for. */
  stopped: "setup" | "offseason" | null;
}

/**
 * One step of the machine, or null when the current phase has nowhere to go
 * without `/season start`.
 */
function nextState(
  current: DynastyState,
  config: SeasonConfig
): { to: DynastyState; note: string } | null {
  const season = current.season_number;

  if (current.phase === "preseason") {
    return {
      to: { season_number: season, phase: "regular", week: config.firstWeek },
      note: `Preseason closed — Week ${config.firstWeek} is open.`,
    };
  }

  if (current.phase === "regular") {
    if (current.week < config.lastWeek) {
      return {
        to: { season_number: season, phase: "regular", week: current.week + 1 },
        note: `Week ${current.week} → Week ${current.week + 1} of ${config.lastWeek}.`,
      };
    }
    if (config.playoffRounds > 0) {
      return {
        to: { season_number: season, phase: "postseason", week: 1 },
        note: `Regular season complete — playoffs, round 1 of ${config.playoffRounds}.`,
      };
    }
    return {
      to: { season_number: season, phase: "offseason", week: 0 },
      note: "Regular season complete — the season is over.",
    };
  }

  if (current.phase === "postseason") {
    if (current.week < config.playoffRounds) {
      return {
        to: { season_number: season, phase: "postseason", week: current.week + 1 },
        note: `Playoffs round ${current.week} → round ${current.week + 1} of ${config.playoffRounds}.`,
      };
    }
    return {
      to: { season_number: season, phase: "offseason", week: 0 },
      note: "Playoffs complete — the season is over.",
    };
  }

  return null;
}

/**
 * Runs up to `weeks` steps, stopping early at a phase only `/season start` can
 * leave. Never writes; the caller persists `state`.
 */
export function advanceState(
  dynasty: Dynasty,
  config: SeasonConfig,
  weeks: number
): AdvanceResult {
  const start: DynastyState = {
    season_number: dynasty.season_number,
    week: dynasty.week,
    phase: dynasty.phase,
  };

  const steps: StateStep[] = [];
  let current = start;
  let stopped: AdvanceResult["stopped"] = null;
  const limit = clamp(Math.trunc(weeks) || 1, 1, MAX_ADVANCE_STEPS);

  for (let i = 0; i < limit; i++) {
    const step = nextState(current, config);
    if (!step) {
      stopped = current.phase === "setup" ? "setup" : "offseason";
      break;
    }
    steps.push({ from: current, to: step.to, note: step.note });
    current = step.to;
  }

  return { steps, state: current, stopped };
}

export type StartSeasonResult =
  | { ok: true; state: DynastyState; bumped: boolean }
  | { ok: false; error: string };

/**
 * Opens the next season's preseason.
 *
 * From `setup` that is season 1 (or whatever the dynasty was created with);
 * from `offseason` it is the next season number. A season that is already
 * running is not restarted here — `/advance` moves it on, and reaching the
 * off-season first is what stops a season being abandoned half-played.
 */
export function startSeason(
  dynasty: Dynasty,
  options: { regularWeeks?: number | null } = {}
): StartSeasonResult {
  if (dynasty.phase === "regular" || dynasty.phase === "postseason") {
    return {
      ok: false,
      error: `Season ${dynasty.season_number} is already under way (${PHASE_LABEL[dynasty.phase]} · Week ${dynasty.week}). Use \`/advance\` to move it on.`,
    };
  }

  if (dynasty.phase === "preseason") {
    return {
      ok: false,
      error:
        "The preseason is already open. `/advance` closes it and starts Week 1.",
    };
  }

  const weeks = options.regularWeeks ?? null;
  if (weeks !== null && (weeks < 1 || weeks > MAX_REGULAR_WEEKS)) {
    return {
      ok: false,
      error: `Regular-season length must be 1–${MAX_REGULAR_WEEKS} weeks.`,
    };
  }

  const bumped = dynasty.phase === "offseason";
  return {
    ok: true,
    bumped,
    state: {
      season_number: bumped ? dynasty.season_number + 1 : dynasty.season_number,
      phase: "preseason",
      week: 0,
    },
  };
}

/** What `/advance` would do right now, as one sentence. */
export function nextAdvanceLabel(dynasty: Dynasty, config: SeasonConfig): string {
  if (dynasty.phase === "setup") {
    return `nothing — the season hasn't been opened. \`/season start\` does that.`;
  }
  if (dynasty.phase === "offseason") {
    return `nothing — the season is over. \`/season start\` opens Season ${dynasty.season_number + 1}.`;
  }
  const preview = advanceState(dynasty, config, 1);
  return preview.steps[0]?.note ?? "nothing left to advance.";
}
