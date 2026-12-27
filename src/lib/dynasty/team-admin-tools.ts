// src/lib/dynasty/team-admin-tools.ts
//
// Pure helpers for the team administration commands added in batch 13:
//   /teams emoji-sync   match server emojis to team names
//   /teams history      label team claim / release / repair audit rows
//   /teams repair       find inconsistent team claims
//   /teams setup        team selection panel text
//   /week-control       compute the week/phase a commissioner asks for
//   /weekly-ops add     render the official matchup card
//
// No database calls here — the commands own the reads and writes.

import type { DynastyPhase, DynastyState } from "./types";
import type { SeasonConfig } from "./season";

// Kept local so this module stays free of runtime imports and runs under plain
// Node in the unit tests.
const PHASE_LABEL: Record<DynastyPhase, string> = {
  setup: "Setting up",
  preseason: "Preseason",
  regular: "Regular season",
  postseason: "Playoffs",
  offseason: "Off-season",
};

// ─── Emoji matching ─────────────────────────────────────────────────────

export interface TeamEmojiCandidate {
  id: string;
  name: string;
  animated?: boolean;
}

/** Lowercase letters and digits only, so "Ohio State" matches "ohio_state". */
export function normalizeEmojiKey(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

/** Discord custom emoji markup for one guild emoji. */
export function emojiMark(emoji: TeamEmojiCandidate): string {
  return `<${emoji.animated ? "a" : ""}:${emoji.name}:${emoji.id}>`;
}

/**
 * Finds the server emoji that matches a team by name: full name, then
 * abbreviation, then the mascot word (last), then the school word (first).
 * Returns the emoji markup, or null when nothing matches.
 */
export function matchTeamEmoji(
  team: { name: string; abbreviation?: string | null },
  emojis: TeamEmojiCandidate[]
): string | null {
  const byKey = new Map<string, TeamEmojiCandidate>();
  for (const emoji of emojis) {
    const key = normalizeEmojiKey(emoji.name);
    if (key && !byKey.has(key)) byKey.set(key, emoji);
  }

  const words = team.name
    .split(/\s+/)
    .map((word) => normalizeEmojiKey(word))
    .filter(Boolean);
  const candidates: string[] = [];
  const full = normalizeEmojiKey(team.name);
  if (full) candidates.push(full);
  const abbr = normalizeEmojiKey(team.abbreviation);
  if (abbr) candidates.push(abbr);
  if (words.length > 1) {
    candidates.push(words[words.length - 1]);
    candidates.push(words[0]);
  }

  for (const key of candidates) {
    const hit = byKey.get(key);
    if (hit) return emojiMark(hit);
  }
  return null;
}

// ─── Team claims ────────────────────────────────────────────────────────

export interface ClaimTeamInput {
  id: string;
  name: string;
}

export interface ClaimCoachInput {
  id: string;
  discord_id: string;
  display_name: string | null;
  team_id: string | null;
  status: string;
  joined_at?: string | null;
}

export interface TeamClaimIssue {
  kind: "missing_team" | "inactive_holder" | "duplicate_holder";
  coachId: string;
  coachLabel: string;
  teamId: string | null;
  detail: string;
}

function coachLabel(coach: ClaimCoachInput): string {
  return coach.display_name?.trim() || `<@${coach.discord_id}>`;
}

/**
 * Inconsistent team claims, one entry per coach row whose `team_id` should be
 * cleared: a holder of a team that is no longer registered, an inactive coach
 * still holding a team, and a second active holder of the same team (the coach
 * who joined first keeps it).
 */
export function findTeamClaimIssues(
  teams: ClaimTeamInput[],
  coaches: ClaimCoachInput[]
): TeamClaimIssue[] {
  const teamById = new Map(teams.map((team) => [team.id, team]));
  const issues: TeamClaimIssue[] = [];
  const holdersByTeam = new Map<string, ClaimCoachInput[]>();

  for (const coach of coaches) {
    if (!coach.team_id) continue;
    const label = coachLabel(coach);
    const team = teamById.get(coach.team_id);
    if (!team) {
      issues.push({
        kind: "missing_team",
        coachId: coach.id,
        coachLabel: label,
        teamId: coach.team_id,
        detail: `${label} holds a team that is no longer registered`,
      });
      continue;
    }
    if (coach.status !== "active") {
      issues.push({
        kind: "inactive_holder",
        coachId: coach.id,
        coachLabel: label,
        teamId: coach.team_id,
        detail: `${label} is ${coach.status || "inactive"} but still holds ${team.name}`,
      });
      continue;
    }
    const list = holdersByTeam.get(team.id) ?? [];
    list.push(coach);
    holdersByTeam.set(team.id, list);
  }

  for (const [teamId, list] of holdersByTeam) {
    if (list.length < 2) continue;
    const team = teamById.get(teamId);
    if (!team) continue;
    const sorted = [...list].sort(
      (a, b) =>
        (a.joined_at ?? "").localeCompare(b.joined_at ?? "") || a.id.localeCompare(b.id)
    );
    const keep = sorted[0];
    for (const extra of sorted.slice(1)) {
      issues.push({
        kind: "duplicate_holder",
        coachId: extra.id,
        coachLabel: coachLabel(extra),
        teamId,
        detail: `${coachLabel(extra)} also holds ${team.name}; ${coachLabel(keep)} keeps it`,
      });
    }
  }

  return issues;
}

// ─── History labels ─────────────────────────────────────────────────────

const TEAM_HISTORY_LABELS: Record<string, string> = {
  "teams.setup": "Teams added",
  "teams.assign": "Claim",
  "teams.transfer": "Transfer",
  "teams.emoji": "Emoji set",
  "teams.emoji-sync": "Emoji sync",
  "teams.sync": "Franchise sync",
  "teams.repair": "Repair",
  "teams.refresh": "Panel refresh",
  "teams.setup-panel": "Team panel",
};

/** Readable label for a team audit action, or null when it is not a team event. */
export function teamHistoryLabel(action: string): string | null {
  if (!action.startsWith("teams.")) return null;
  return TEAM_HISTORY_LABELS[action] ?? action.slice(6).replace(/[-_.]+/g, " ");
}

// ─── Team selection panel ───────────────────────────────────────────────

export interface TeamSelectionEntry {
  name: string;
  emoji: string | null;
  coach: string | null;
}

/** The public team selection panel: open teams first, then claimed teams. */
export function teamSelectionPanelText(input: {
  dynastyName: string;
  stateLabel: string;
  teams: TeamSelectionEntry[];
}): string {
  const open = input.teams.filter((team) => !team.coach);
  const taken = input.teams.filter((team) => !!team.coach);
  const mark = (team: TeamSelectionEntry) =>
    `${team.emoji ? `${team.emoji} ` : ""}**${team.name}**`;

  const lines = [
    `🏈 **${input.dynastyName} — Team selection**`,
    `_${input.stateLabel} · ${open.length} open · ${taken.length} claimed_`,
    "",
  ];
  if (input.teams.length === 0) {
    lines.push("No teams yet. A commissioner can add them with `/teams sync` or `/teams setup`.");
    return lines.join("\n");
  }

  lines.push(`**Open teams (${open.length})**`);
  if (open.length === 0) lines.push("_Every team is claimed._");
  else lines.push(open.map(mark).join(" · "));

  lines.push("", `**Claimed (${taken.length})**`);
  if (taken.length === 0) lines.push("_No team is claimed yet._");
  else lines.push(taken.map((team) => `${mark(team)} — ${team.coach}`).join("\n"));

  lines.push("", "Ask a commissioner to assign a team with `/teams assign`, or see `/teams list`.");
  const text = lines.join("\n");
  return text.length > 2000 ? `${text.slice(0, 1999)}…` : text;
}

// ─── Week control ───────────────────────────────────────────────────────

export type WeekControlAction = "advance" | "set" | "regress";

export interface WeekControlInput {
  action: WeekControlAction;
  week?: number | null;
  phase?: DynastyPhase | null;
}

export type WeekControlResult =
  | { ok: true; state: DynastyState; note: string }
  | { ok: false; error: string };

const WEEK_ZERO_PHASES: DynastyPhase[] = ["setup", "preseason", "offseason"];

/**
 * The state `/week-control` asks for. `advance` takes one step of the season
 * state machine; `regress` moves back inside the same phase; `set` jumps to a
 * week (and, when given, a phase). The season number never changes here.
 */
function nextWeekStep(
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

export function weekControlTarget(
  current: DynastyState,
  config: SeasonConfig,
  input: WeekControlInput
): WeekControlResult {
  const season = current.season_number;

  if (input.action === "advance") {
    const step = nextWeekStep(current, config);
    if (!step) {
      return {
        ok: false,
        error:
          current.phase === "setup"
            ? "The season has not started yet. Run `/season start` first."
            : "The season is over. Run `/season start` to open the next season.",
      };
    }
    return { ok: true, state: step.to, note: step.note };
  }

  if (input.action === "regress") {
    const phase = current.phase;
    if (WEEK_ZERO_PHASES.includes(phase)) {
      return {
        ok: false,
        error: `${PHASE_LABEL[phase]} has no earlier week to move back to.`,
      };
    }
    const minWeek = phase === "regular" ? config.firstWeek : 1;
    const targetWeek = input.week === null || input.week === undefined
      ? current.week - 1
      : Math.trunc(input.week);
    if (current.week <= minWeek) {
      return {
        ok: false,
        error: `Already at the first week of ${PHASE_LABEL[phase]}. Use action set to move to another phase.`,
      };
    }
    if (targetWeek >= current.week) {
      return {
        ok: false,
        error: `Regress needs an earlier week than week ${current.week}.`,
      };
    }
    if (targetWeek < minWeek) {
      return {
        ok: false,
        error: `Weeks in ${PHASE_LABEL[phase]} start at ${minWeek}. Use action set to move to another phase.`,
      };
    }
    return {
      ok: true,
      state: { season_number: season, phase, week: targetWeek },
      note: `Moved back to Week ${targetWeek} (${PHASE_LABEL[phase]}).`,
    };
  }

  // action === "set"
  if (input.week === null || input.week === undefined) {
    return { ok: false, error: "Give the week to move to, e.g. week:5." };
  }
  const week = Math.trunc(input.week);
  const phase = input.phase ?? current.phase;

  if (WEEK_ZERO_PHASES.includes(phase)) {
    if (week !== 0) {
      return { ok: false, error: `${PHASE_LABEL[phase]} has no week. Set week:0.` };
    }
    return {
      ok: true,
      state: { season_number: season, phase, week: 0 },
      note: `Set to ${PHASE_LABEL[phase]}.`,
    };
  }

  if (phase === "regular") {
    if (week < config.firstWeek || week > config.lastWeek) {
      return {
        ok: false,
        error: `Regular season weeks run ${config.firstWeek}–${config.lastWeek}.`,
      };
    }
  } else {
    if (config.playoffRounds === 0) {
      return { ok: false, error: "This league has no playoff rounds." };
    }
    if (week < 1 || week > config.playoffRounds) {
      return { ok: false, error: `Playoff rounds run 1–${config.playoffRounds}.` };
    }
  }

  return {
    ok: true,
    state: { season_number: season, phase, week },
    note: `Set to ${PHASE_LABEL[phase]} · Week ${week}.`,
  };
}

// ─── Weekly ops card ────────────────────────────────────────────────────

/** The public card posted by `/weekly-ops add`. */
export function weeklyOpsCard(input: {
  dynastyName: string;
  stateLabel: string;
  seasonNumber: number;
  week: number;
  home: string;
  away: string;
  homeEmoji?: string | null;
  awayEmoji?: string | null;
  note?: string | null;
  featured?: boolean;
}): string {
  const mark = (name: string, emoji?: string | null) =>
    `${emoji ? `${emoji} ` : ""}**${name}**`;
  const lines = [
    input.featured
      ? `⭐ **Game of the Week — ${input.dynastyName}**`
      : `🏈 **Official matchup — ${input.dynastyName}**`,
    `${mark(input.away, input.awayEmoji)} @ ${mark(input.home, input.homeEmoji)}`,
    `Season ${input.seasonNumber} · Week ${input.week} · ${input.stateLabel}`,
  ];
  const note = input.note?.trim();
  if (note) lines.push("", note);
  return lines.join("\n");
}

// ─── Team season view ───────────────────────────────────────────────────

export interface TeamScheduleEntry {
  label: string;
  opponent: string;
  home: boolean;
  scoreLine: string;
  result: "W" | "L" | "T" | null;
}

/** The read-only schedule list for /weekly-ops team-season. */
export function teamScheduleText(input: {
  dynastyName: string;
  teamName: string;
  games: TeamScheduleEntry[];
}): string {
  const wins = input.games.filter((game) => game.result === "W").length;
  const losses = input.games.filter((game) => game.result === "L").length;
  const ties = input.games.filter((game) => game.result === "T").length;
  const lines = [
    `📅 **${input.dynastyName} — ${input.teamName} schedule**`,
    `**Games** — ${input.games.length} · **Record** — ${wins}–${losses}${ties > 0 ? `–${ties}` : ""}`,
  ];
  if (input.games.length === 0) {
    lines.push(
      "",
      "No games on record for this team yet. Add fixtures in the app or with `/season-schedule`.",
      "Run `/teams sync` if this team's name does not match its Rise OS franchise."
    );
    return lines.join("\n");
  }
  lines.push("");
  for (const game of input.games) {
    const side = game.home ? "vs" : "@";
    const outcome = game.result ? ` — ${game.scoreLine} ${game.result}` : ` — ${game.scoreLine}`;
    lines.push(`• ${game.label} · ${side} ${game.opponent}${outcome}`);
  }
  const text = lines.join("\n");
  return text.length > 2000 ? `${text.slice(0, 1999)}…` : text;
}
