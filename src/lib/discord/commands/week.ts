// src/lib/discord/commands/week.ts
//
// /week show — where the dynasty is and this week's matchups, read from the
//              league's Rise OS fixtures. Ephemeral: it's a lookup.
// /week post — the same card said in the channel (commissioner only), so every
//              coach sees who they play without anyone retyping the schedule.
//
// Both come from rise_os.games by calendar week (see lib/dynasty/schedule.ts),
// so a fixture added, moved or scored in the app is what the channel shows. A
// week with no fixtures on record is reported as exactly that — it is not an
// error, and it doesn't block `/advance`.
//
// In the post-season the card carries each bowl week as well. Bowls run through
// the playoffs, and the week no round lands on (CFB's week 16) would otherwise
// never be shown: the dynasty's state is the round, so the calendar alone never
// stops there. The bowl card is read-only by construction — bowl rows are the
// app's imports, not the bracket's, so their results seed nothing and an
// unplayed bowl is never what holds `/advance` back.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { getCoach, getDynasty } from "@/lib/dynasty/store";
import { seasonConfig, type SeasonConfig } from "@/lib/dynasty/season";
import {
  bowlCalendarWeeks,
  calendarWeekFor,
  isResolved,
  labelForWeek,
  listWeekLabels,
  readSeasonWeek,
  readWeekGames,
  type ScheduleGame,
  type WeekPoint,
} from "@/lib/dynasty/schedule";
import {
  bowlNameFor,
  bowlNamesOf,
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  type BowlNames,
  type Dynasty,
} from "@/lib/dynasty/types";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;
/** Matchups listed before the rest is summarised, so a 194-team slate fits. */
const MAX_LINES = 20;
/** Bowl fixtures listed before the rest is summarised — a bowl slate is long. */
const MAX_BOWL_LINES = 10;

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

async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can post the week.";
}

const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

interface BowlWeek {
  point: WeekPoint;
  games: ScheduleGame[];
}

interface LoadedWeek {
  dynasty: Dynasty;
  config: SeasonConfig;
  point: WeekPoint;
  games: ScheduleGame[];
  /** True in the preseason/off-season: the card shows the week that opens next. */
  upcoming: boolean;
  /**
   * Bowl weeks in the post-season that have fixtures — the calendar weeks bowls
   * occupy but no round lands on. Never read for the bracket.
   */
  bowls: BowlWeek[];
  /** Bowl names the commissioner set for this season, by week and team. */
  bowlNames: BowlNames | null;
}

/** The dynasty, its current calendar week, and that week's fixtures. */
async function loadWeek(
  ctx: CommandContext
): Promise<LoadedWeek | { error: string }> {
  if (!ctx.leagueId) return { error: "Run this inside the league's Discord server." };

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return { error: found.error };
  if (!found.value) return { error: NO_DYNASTY };
  const dynasty = found.value;

  const config = seasonConfig(dynasty);
  const labels = await listWeekLabels();
  if (!labels.ok) return { error: labels.error };

  // The preseason and the off-season have no week of their own, so the card
  // there shows the week that opens next — Week 0 for a CFB season.
  const current = calendarWeekFor(dynastyStateOf(dynasty), config, labels.value);
  const point =
    current ?? { week: config.firstWeek, label: labelForWeek(labels.value, config.firstWeek) };

  // Regular weeks come from the app; post-season weeks are the bot's own and are
  // read for this season alone, so the card never shows last season's games.
  const games = await readSeasonWeek(
    dynasty.league_id,
    dynasty.season_number,
    dynasty.phase,
    point.week
  );
  if (!games.ok) return { error: games.error };

  // Bowls are the app's own imports, read the way a regular-season week is — by
  // league and week, with no season row — so their card needs no bracket write
  // and their results never reach the standings the bracket seeds from. A bowl
  // week with nothing on record stays quiet rather than showing an empty card.
  const bowls: BowlWeek[] = [];
  if (dynasty.phase === "postseason") {
    for (const week of bowlCalendarWeeks(labels.value, config)) {
      const bowlGames = await readWeekGames(dynasty.league_id, week);
      if (!bowlGames.ok) return { error: bowlGames.error };
      if (bowlGames.value.length === 0) continue;
      bowls.push({
        point: { week, label: labelForWeek(labels.value, week) },
        games: bowlGames.value,
      });
    }
  }

  return {
    dynasty,
    config,
    point,
    games: games.value,
    upcoming: current === null,
    bowls,
    bowlNames: bowlNamesOf(dynasty),
  };
}

/** One fixture line, with the bowl's name in front when one is set. */
function fixtureLine(
  game: ScheduleGame,
  week: number,
  names: BowlNames | null
): string {
  const bowl = bowlNameFor(names, week, game.homeTeamId, game.awayTeamId);
  const score = isResolved(game) ? `${game.awayScore}–${game.homeScore}` : "not played";
  const prefix = bowl ? `**${bowl}** — ` : "";
  return `• ${prefix}${game.awayName} @ ${game.homeName} — ${score}`;
}

/**
 * The bowl week's own card: the week's fixtures and how many are still unplayed.
 * Deliberately read-only — a bowl seeds nothing and blocks nothing, and the card
 * says so, because a commissioner who sees 30 unplayed bowls expects them to
 * hold the playoffs up and they never do.
 */
function renderBowlWeek(bowl: BowlWeek, names: BowlNames | null): string[] {
  const unplayed = bowl.games.filter((game) => !isResolved(game));
  const header = `**${bowl.point.label}** (W${bowl.point.week}) — ${bowl.games.length} game${
    bowl.games.length === 1 ? "" : "s"
  }`;
  const note =
    "_Bowl games aren't in the bracket: they never seed it, and an unplayed bowl never blocks `/advance`._";

  if (unplayed.length === 0) {
    return ["", `${header}, all played.`, note];
  }

  // Unplayed first, like the week card: those are the ones still to be played.
  const ordered = [...unplayed, ...bowl.games.filter((game) => isResolved(game))];
  const shown = ordered.slice(0, MAX_BOWL_LINES);

  const lines = [
    "",
    `${header} · ${bowl.games.length - unplayed.length} played · ${unplayed.length} to go`,
    note,
    "",
  ];
  for (const game of shown) {
    lines.push(fixtureLine(game, bowl.point.week, names));
  }
  if (ordered.length > shown.length) {
    lines.push(`…and ${ordered.length - shown.length} more.`);
  }

  return lines;
}

function renderWeek(loaded: LoadedWeek): string {
  const { dynasty, point, games } = loaded;

  const lines = [
    `**${dynasty.name}** — ${point.label}`,
    `_${dynastyStateLabel(dynasty)}_`,
  ];

  if (loaded.upcoming) {
    lines.push(
      "",
      `_No week is being played yet — this is ${point.label}, the first week of the season._`
    );
  }

  if (games.length === 0) {
    lines.push(
      "",
      "No fixtures in Rise OS for this week.",
      "Add them in the app and they appear here. A week with no fixtures on record doesn't block `/advance`."
    );
    for (const bowl of loaded.bowls) lines.push(...renderBowlWeek(bowl, loaded.bowlNames));
    return lines.join("\n");
  }

  const unplayed = games.filter((game) => !isResolved(game));
  const played = games.length - unplayed.length;

  lines.push(
    `**${games.length} game${games.length === 1 ? "" : "s"}** · ${played} played · ${unplayed.length} to go`
  );

  // Unplayed first: those are the ones a coach or commissioner has to act on.
  const ordered = [...unplayed, ...games.filter((game) => isResolved(game))];
  const shown = ordered.slice(0, MAX_LINES);

  lines.push("");
  for (const game of shown) {
    lines.push(fixtureLine(game, point.week, loaded.bowlNames));
  }

  if (ordered.length > shown.length) {
    lines.push(`…and ${ordered.length - shown.length} more.`);
  }

  for (const bowl of loaded.bowls) {
    lines.push(...renderBowlWeek(bowl, loaded.bowlNames));
  }

  return lines.join("\n");
}

// ─── /week show ─────────────────────────────────────────────────────────

registerCommand("week_show", async (ctx) => {
  const loaded = await loadWeek(ctx);
  if ("error" in loaded) return say(loaded.error);
  return say(renderWeek(loaded));
});

// ─── /week post ─────────────────────────────────────────────────────────

registerCommand("week_post", async (ctx) => {
  const loaded = await loadWeek(ctx);
  if ("error" in loaded) return say(loaded.error);

  const denied = await managerError(ctx, loaded.dynasty);
  if (denied) return say(denied);

  return announce(renderWeek(loaded));
});
