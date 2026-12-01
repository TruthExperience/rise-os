// src/lib/discord/commands/season.ts
//
// The week and season state machine for the Rise Dynasty bot:
//
//   /season start  [weeks:N]   open the preseason (commissioner)
//   /season status             where the dynasty is and what happens next
//   /advance       [weeks:N]   close the week, or several (commissioner)
//
// The transitions themselves live in src/lib/dynasty/season.ts and are pure;
// this module owns the permission check, the words, and the one write.
//
// `/advance` and `/season start` answer publicly on purpose: a week turning over
// is league-wide news, and every coach needs to see it. `/season status` is
// ephemeral — it is a lookup, not an announcement.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { sportLabel } from "@/lib/games/titles";
import { applyDynastyState, getCoach, getDynasty, listCoaches, listTeams } from "@/lib/dynasty/store";
import {
  MAX_ADVANCE_STEPS,
  advanceState,
  nextAdvanceLabel,
  seasonConfig,
  startSeason,
} from "@/lib/dynasty/season";
import {
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  type Dynasty,
  type DynastyPhase,
} from "@/lib/dynasty/types";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;

function isGuildAdmin(memberPermissions: string): boolean {
  try {
    return (BigInt(memberPermissions || "0") & ADMINISTRATOR) !== BigInt(0);
  } catch {
    return false;
  }
}

function truncate(text: string): string {
  return text.length > DISCORD_MAX ? `${text.slice(0, DISCORD_MAX - 1)}…` : text;
}

function say(content: string) {
  return { content: truncate(content), ephemeral: true };
}

function announce(content: string) {
  return { content: truncate(content), ephemeral: false };
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(value) ? Math.trunc(value) : null;
}

/**
 * Who may move the season: server admins, the dynasty's commissioners and
 * admins, and the league's owners/co-owners/commissioners — the last group so a
 * league whose coach table is empty can still be run.
 */
async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can move the season.";
}

const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

/** "Week 5 of 13 · 8 to go" or "playoffs round 2 of 4" — no line unless it applies. */
function progressSuffix(phase: DynastyPhase, week: number, regularWeeks: number, playoffRounds: number): string {
  if (phase === "regular") {
    const left = Math.max(regularWeeks - week, 0);
    return ` · week ${week} of ${regularWeeks}${left > 0 ? ` (${left} to go)` : " (final week)"}`;
  }
  if (phase === "postseason") {
    return ` · playoffs round ${week} of ${playoffRounds}`;
  }
  return "";
}

// ─── /season status ─────────────────────────────────────────────────────

registerCommand("season_status", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const config = seasonConfig(dynasty);
  const [teamsResult, coachesResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);

  const teams = teamsResult.value;
  const coaches = coachesResult.value;

  const lines = [
    `**${dynasty.name}** — ${dynastyStateLabel(dynasty)}`,
    `**Game** — ${dynasty.game_title ? sportLabel(dynasty.game_title) : "not set on the league"}`,
    `**Regular season** — ${config.regularWeeks} weeks${progressSuffix(
      dynasty.phase,
      dynasty.week,
      config.regularWeeks,
      config.playoffRounds
    )} (${config.source})`,
    config.playoffRounds > 0
      ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
      : `**Playoffs** — none · ${config.championship}`,
    `**Next \`/advance\`** — ${nextAdvanceLabel(dynasty, config)}`,
    `**Teams** — ${teams.length} of ${dynasty.max_teams} · **Coaches** — ${coaches.length}`,
    `**Advance timezone** — ${dynasty.timezone}`,
  ];

  const last = dynasty.settings?.last_advance as
    | { at?: unknown; by?: unknown }
    | undefined;
  if (last && typeof last.at === "string") {
    const seconds = Math.floor(new Date(last.at).getTime() / 1000);
    const by = typeof last.by === "string" ? ` by <@${last.by}>` : "";
    lines.push(
      Number.isFinite(seconds)
        ? `**Last advance** — <t:${seconds}:R>${by}`
        : `**Last advance** — ${last.at}${by}`
    );
  } else {
    lines.push("**Last advance** — never");
  }

  return say(lines.join("\n"));
});

// ─── /season start ──────────────────────────────────────────────────────

registerCommand("season_start", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const weeks = intOption(ctx, "weeks");
  const opened = startSeason(dynasty, { regularWeeks: weeks });
  if (!opened.ok) return say(opened.error);

  // A season with one team has nothing to play, and finding that out at Week 1
  // costs a week of the calendar.
  const teamsResult = await listTeams(dynasty.id);
  if (!teamsResult.ok) return say(teamsResult.error);
  const teams = teamsResult.value;
  if (teams.length < 2) {
    return say(
      `**${dynasty.name}** has ${teams.length} team${teams.length === 1 ? "" : "s"}. ` +
        "Add at least two with `/teams setup` before opening the season."
    );
  }

  const settings = { ...(dynasty.settings ?? {}) };
  if (weeks !== null) settings.regular_weeks = weeks;

  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: opened.state,
    settings,
  });
  if (!applied.ok) return say(applied.error);

  const config = seasonConfig(applied.value);
  const lines = [
    opened.bumped
      ? `**Season ${applied.value.season_number} is open** — ${dynasty.name}, preseason.`
      : `**${dynasty.name}** — the preseason is open for Season ${applied.value.season_number}.`,
    `**Regular season** — ${config.regularWeeks} weeks (${config.source})`,
    config.playoffRounds > 0
      ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
      : `**Playoffs** — none · ${config.championship}`,
    "",
    "`/advance` closes the preseason and opens Week 1.",
  ];
  return announce(lines.join("\n"));
});

// ─── /advance ───────────────────────────────────────────────────────────

registerCommand("advance", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const requested = intOption(ctx, "weeks") ?? 1;
  if (requested < 1 || requested > MAX_ADVANCE_STEPS) {
    return say(`Advance 1–${MAX_ADVANCE_STEPS} weeks at a time.`);
  }

  const config = seasonConfig(dynasty);
  const result = advanceState(dynasty, config, requested);

  if (result.steps.length === 0) {
    return say(
      dynasty.phase === "setup"
        ? `**${dynasty.name}** hasn't opened its season yet. \`/season start\` does that.`
        : `**${dynasty.name}** is in the off-season — Season ${dynasty.season_number} is over. \`/season start\` opens Season ${dynasty.season_number + 1}.`
    );
  }

  const settings = {
    ...(dynasty.settings ?? {}),
    last_advance: {
      at: new Date().toISOString(),
      by: ctx.discordUserId,
      weeks: result.steps.length,
    },
  };

  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: result.state,
    settings,
  });
  if (!applied.ok) return say(applied.error);

  const moved = result.steps.length;
  const lines = [
    `**${dynasty.name}** — ${moved === 1 ? "Week advanced" : `${moved} weeks advanced`}`,
    `**Now** — ${dynastyStateLabel(applied.value)}`,
    "",
    ...result.steps.map((step) => `• ${step.note}`),
  ];

  if (applied.value.phase === "offseason") {
    lines.push(
      "",
      `Season ${applied.value.season_number} is over. \`/season start\` opens Season ${applied.value.season_number + 1}.`
    );
  } else {
    const ahead = advanceState(applied.value, seasonConfig(applied.value), 1);
    if (ahead.steps.length > 0) {
      lines.push("", `**Next \`/advance\`** — ${ahead.steps[0].note}`);
    }
    if (moved < requested) {
      lines.push(
        "",
        `Asked for ${requested} weeks; the calendar stopped after ${moved}.`
      );
    }
  }

  return announce(lines.join("\n"));
});
