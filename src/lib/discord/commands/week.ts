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

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { getCoach, getDynasty } from "@/lib/dynasty/store";
import { seasonConfig, type SeasonConfig } from "@/lib/dynasty/season";
import {
  calendarWeekFor,
  isResolved,
  labelForWeek,
  listWeekLabels,
  readWeekGames,
  weeksOutsideSeason,
  type OutsideWindowWeek,
  type ScheduleGame,
  type WeekPoint,
} from "@/lib/dynasty/schedule";
import {
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  type Dynasty,
} from "@/lib/dynasty/types";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;
/** Matchups listed before the rest is summarised, so a 194-team slate fits. */
const MAX_LINES = 20;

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

interface LoadedWeek {
  dynasty: Dynasty;
  config: SeasonConfig;
  point: WeekPoint;
  games: ScheduleGame[];
  outside: OutsideWindowWeek[];
  /** True in the preseason/off-season: the card shows the week that opens next. */
  upcoming: boolean;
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

  const games = await readWeekGames(dynasty.league_id, point.week);
  if (!games.ok) return { error: games.error };

  const outside = await weeksOutsideSeason(dynasty.league_id, config, labels.value);
  if (!outside.ok) return { error: outside.error };

  return {
    dynasty,
    config,
    point,
    games: games.value,
    outside: outside.value,
    upcoming: current === null,
  };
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
    pushOutsideWindow(lines, loaded);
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
    const score = isResolved(game)
      ? `${game.awayScore}–${game.homeScore}`
      : "not played";
    lines.push(`• ${game.awayName} @ ${game.homeName} — ${score}`);
  }

  if (ordered.length > shown.length) {
    lines.push(`…and ${ordered.length - shown.length} more.`);
  }

  pushOutsideWindow(lines, loaded);
  return lines.join("\n");
}

/**
 * Fixtures the season window doesn't reach: on the calendar, never closed by
 * `/advance`. Said out loud so a season length picked before the import landed
 * doesn't quietly drop two weeks of somebody's schedule.
 */
function pushOutsideWindow(lines: string[], loaded: LoadedWeek): void {
  if (loaded.outside.length === 0) return;
  const listed = loaded.outside
    .map((entry) => `${entry.label} (${entry.games})`)
    .join(", ");
  lines.push(
    "",
    `_Also on the calendar, outside this ${loaded.config.regularWeeks}-week season: ${listed}. \`/advance\` doesn't check those; \`/season start weeks:N\` sets the length when a season opens._`
  );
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
