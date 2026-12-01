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
import { getCoach, getDynasty, type Result } from "@/lib/dynasty/store";
import { seasonConfig, type SeasonConfig } from "@/lib/dynasty/season";
import { jsonFromAnswer, pictureAsDataUrl, readPicture } from "@/lib/discord/picture";
import { sportLabel } from "@/lib/games/titles";
import {
  addWeekFixtures,
  bowlCalendarWeeks,
  calendarWeekFor,
  indexFranchises,
  isPlaceholderTeam,
  isResolved,
  labelForWeek,
  listFranchises,
  listWeekLabels,
  playoffCalendarWeeks,
  readSeasonWeek,
  readWeekGames,
  recordScores,
  type ScheduleGame,
  type WeekLabel,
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
/** Fixtures one schedule picture may read, so a misread can't write a season. */
const MAX_SCHEDULE_LINES = 300;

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

/** An integer option, or null when it wasn't given (or wasn't a whole number). */
function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isInteger(value) ? value : null;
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

/**
 * One named calendar week's fixtures.
 *
 * A post-season round is the bot's own draw and is read for this season alone;
 * everything else — a regular week, the bowl week the app imports — carries no
 * season, so it's read by league and week. That's what lets a commissioner fill
 * week 16's bowls or a week from last month while the dynasty is sitting
 * somewhere else on the calendar.
 */
async function readCalendarWeek(
  dynasty: Dynasty,
  config: SeasonConfig,
  labels: WeekLabel[],
  week: number
): Promise<Result<ScheduleGame[]>> {
  const round =
    dynasty.phase === "postseason" && playoffCalendarWeeks(labels, config).includes(week);
  return round
    ? readSeasonWeek(dynasty.league_id, dynasty.season_number, dynasty.phase, week)
    : readWeekGames(dynasty.league_id, week);
}

/**
 * The dynasty, the calendar week being asked about, and that week's fixtures.
 *
 * `week` names a calendar week — a past one, or a bowl week the dynasty isn't
 * on — instead of the week it's playing; leaving it out is the week being
 * played, which is what the card shows.
 */
async function loadWeek(
  ctx: CommandContext,
  week?: number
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
    week !== undefined
      ? { week, label: labelForWeek(labels.value, week) }
      : (current ?? {
          week: config.firstWeek,
          label: labelForWeek(labels.value, config.firstWeek),
        });

  // Regular weeks come from the app; post-season weeks are the bot's own and are
  // read for this season alone, so the card never shows last season's games.
  const games =
    week !== undefined
      ? await readCalendarWeek(dynasty, config, labels.value, week)
      : await readSeasonWeek(dynasty.league_id, dynasty.season_number, dynasty.phase, point.week);
  if (!games.ok) return { error: games.error };

  // Bowls are the app's own imports, read the way a regular-season week is — by
  // league and week, with no season row — so their card needs no bracket write
  // and their results never reach the standings the bracket seeds from. A bowl
  // week with nothing on record stays quiet rather than showing an empty card.
  // Only the card shows the bowl weeks, so a named week skips them.
  const bowls: BowlWeek[] = [];
  if (week === undefined && dynasty.phase === "postseason") {
    for (const bowlWeek of bowlCalendarWeeks(labels.value, config)) {
      const bowlGames = await readWeekGames(dynasty.league_id, bowlWeek);
      if (!bowlGames.ok) return { error: bowlGames.error };
      if (bowlGames.value.length === 0) continue;
      bowls.push({
        point: { week: bowlWeek, label: labelForWeek(labels.value, bowlWeek) },
        games: bowlGames.value,
      });
    }
  }

  return {
    dynasty,
    config,
    point,
    games: games.value,
    upcoming: week === undefined && current === null,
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

// ─── Pictures: scores and schedules ─────────────────────────────────────
//
// The commissioner is already looking at the game's screens, so neither command
// asks them to retype what they can see. Both read a picture through the same
// gateway the bowl names use (lib/discord/picture.ts), and both only ever fill
// blanks: a result already recorded is reported instead of replaced, and a
// fixture already on the calendar is skipped instead of duplicated.

/** The week's fixtures numbered, so an answer names a line rather than a team. */
function numberedFixtures(games: ScheduleGame[]): string[] {
  return games.map(
    (game, index) =>
      `${index + 1}. ${game.awayName} @ ${game.homeName} — ${
        isResolved(game) ? `${game.awayScore}–${game.homeScore}` : "not played"
      }`
  );
}

/**
 * A whole number the picture gave us, or null when it didn't give us one.
 *
 * Deliberately not `Number()`: it turns null and "" into 0, which would record a
 * game nobody scored as a 0–0 result and drop a week-less game into Week 0 — a
 * real slate for college football. Digits in a string are still read; anything
 * else is a value we don't have.
 */
function wholeNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isInteger(value) ? value : null;
  const text = typeof value === "string" ? value.trim() : "";
  return /^\d{1,3}$/.test(text) ? Number(text) : null;
}

/** The model's scores, placed on the fixtures they name, in away-then-home order. */
function pictureScores(
  raw: string,
  fixtures: ScheduleGame[]
): { game: ScheduleGame; away: number; home: number }[] {
  const list = (jsonFromAnswer(raw) as { games?: unknown } | null)?.games;
  if (!Array.isArray(list)) return [];

  const out: { game: ScheduleGame; away: number; home: number }[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    if (typeof item !== "object" || item === null) continue;
    const { matchup, away, home } = item as Record<string, unknown>;
    const index = wholeNumber(matchup);
    if (index === null || index < 1) continue;
    const game = fixtures[index - 1];
    if (!game || seen.has(game.id)) continue;

    // A score the picture didn't show is dropped, never written as 0: the app
    // reads 0–0 as a game nobody has played, so a guessed zero would record a
    // result there wasn't one.
    const awayScore = wholeNumber(away);
    const homeScore = wholeNumber(home);
    if (awayScore === null || homeScore === null) continue;
    if (awayScore > 999 || homeScore > 999 || (awayScore === 0 && homeScore === 0)) continue;

    seen.add(game.id);
    out.push({ game, away: awayScore, home: homeScore });
  }
  return out;
}

registerCommand("week_scores", async (ctx) => {
  // A named week is any week on the calendar — a past one, or a bowl week the
  // dynasty isn't on — so results can be filled in when the commissioner gets
  // to them instead of only while the week is being played.
  const requested = intOption(ctx, "week");
  const loaded = await loadWeek(ctx, requested ?? undefined);
  if ("error" in loaded) return say(loaded.error);

  const denied = await managerError(ctx, loaded.dynasty);
  if (denied) return say(denied);

  const attachmentId = typeof ctx.options.picture === "string" ? ctx.options.picture : "";
  const picture = attachmentId ? ctx.resolvedAttachments[attachmentId] : undefined;
  if (!picture) return say("Attach a `picture:` of the week's results.");

  const { dynasty, point, games } = loaded;
  const where = requested === null ? point.label : `${point.label} (W${point.week})`;
  const confirmed = ctx.options.confirm === true;

  if (loaded.upcoming) {
    return say(
      `No week is being played yet — ${point.label} opens when \`/advance\` closes the preseason.`
    );
  }
  if (games.length === 0) {
    return say(
      requested === null
        ? `No fixtures on record for ${point.label}, so there are no results to fill. Add the schedule first with \`/week schedule picture:\`.`
        : `No fixtures on record for ${where}, so there are no results to fill. Bowl weeks are the app's own imports; a regular week can be added with \`/week schedule picture:\`.`
    );
  }

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const image = await pictureAsDataUrl(picture);
      if (!image.ok) return { content: truncate(image.error) };

      const prompt = [
        `This is a screenshot of results in ${sportLabel(dynasty.game_title)}.`,
        "Read the final score of each matchup numbered below.",
        'Answer with JSON only, no prose: {"games":[{"matchup":1,"away":24,"home":17}]}',
        "Rules: matchup is the number below; away and home are the scores in the order the line writes them (Away @ Home); use null for a score the screenshot doesn't show; never guess one.",
        "",
        "Matchups:",
        ...numberedFixtures(games),
      ].join("\n");

      const answer = await readPicture(prompt, image.value, {
        cutOffHint: "Try a tighter crop, or one week at a time with `/week scores week:…`.",
      });
      if (!answer.ok) return { content: truncate(answer.error) };

      const read = pictureScores(answer.value, games);
      if (read.length === 0) {
        return {
          content:
            "The picture didn't give me a score I could place on a game. Nothing was saved — try a tighter crop of the results screen.",
        };
      }

      // A recorded result is a decision the app already holds; the picture is
      // one reading of it, so it fills the games that have no result and leaves
      // the rest alone, saying where the two disagree.
      const fill = read.filter((entry) => !isResolved(entry.game));
      const conflicts = read.filter(
        (entry) =>
          isResolved(entry.game) &&
          (entry.game.homeScore !== entry.home || entry.game.awayScore !== entry.away)
      );
      const agreed = read.length - fill.length - conflicts.length;
      const scoreLine = (entry: { game: ScheduleGame; away: number; home: number }) =>
        `• ${entry.game.awayName} ${entry.away}–${entry.home} ${entry.game.homeName}`;
      const conflictsBlock =
        conflicts.length > 0
          ? [
              "",
              `**Left alone** — the picture disagreed with ${conflicts.length} recorded result${
                conflicts.length === 1 ? "" : "s"
              }:`,
              ...conflicts
                .slice(0, 8)
                .map(
                  (entry) =>
                    `• ${entry.game.awayName} @ ${entry.game.homeName} — recorded ${entry.game.awayScore}–${entry.game.homeScore}, picture ${entry.away}–${entry.home}`
                ),
              ...(conflicts.length > 8 ? [`…and ${conflicts.length - 8} more.`] : []),
              "",
              "Recorded results are left as they are — fix one in the app if the picture was right.",
            ]
          : [];

      // Nothing is written until the same picture comes back with `confirm:true`.
      // A result the standings and the bracket then believe is worth one more
      // look from the person who took the screenshot.
      if (!confirmed) {
        const preview = [
          fill.length > 0
            ? `**Preview — nothing saved yet.** This picture would record ${fill.length} result${
                fill.length === 1 ? "" : "s"
              } for ${where}:`
            : `**Preview — nothing saved yet.** ${where}: no result to add — every game the picture scored is already recorded.`,
          ...fill.slice(0, 12).map(scoreLine),
          ...(fill.length > 12 ? [`…and ${fill.length - 12} more.`] : []),
          ...(agreed > 0
            ? [
                `_${agreed} already-recorded result${
                  agreed === 1 ? "" : "s"
                } matched the picture._`,
              ]
            : []),
          ...conflictsBlock,
          ...(fill.length > 0
            ? ["", "Attach the same picture again with `confirm:true` to save these."]
            : []),
        ];
        return { content: truncate(preview.join("\n")) };
      }

      let recomputed = true;
      if (fill.length > 0) {
        const saved = await recordScores(
          dynasty.league_id,
          fill.map((entry) => ({ id: entry.game.id, homeScore: entry.home, awayScore: entry.away }))
        );
        if (!saved.ok) return { content: truncate(saved.error) };
        recomputed = saved.value.recomputed;
      }

      const lines = [
        fill.length > 0
          ? `**Results recorded from the picture** — ${where}: ${fill.length} game${
              fill.length === 1 ? "" : "s"
            } filled.`
          : `**Results** — ${where}: nothing filled — every game the picture scored is already recorded.`,
        ...fill.slice(0, 12).map(scoreLine),
        ...(fill.length > 12 ? [`…and ${fill.length - 12} more.`] : []),
      ];

      if (agreed > 0) {
        lines.push(
          `_${agreed} already-recorded result${agreed === 1 ? "" : "s"} matched the picture._`
        );
      }
      if (!recomputed) {
        lines.push(
          "_Results saved, but the app's win/loss columns didn't recompute — the bracket reads the games._"
        );
      }

      lines.push(...conflictsBlock);

      return { content: truncate(lines.join("\n")) };
    },
  };
});

/** A schedule picture's matchups, with the week each was printed under. */
function pictureSchedule(raw: string): { week: number | null; away: string; home: string }[] {
  const list = (jsonFromAnswer(raw) as { games?: unknown } | null)?.games;
  if (!Array.isArray(list)) return [];

  const out: { week: number | null; away: string; home: string }[] = [];
  for (const item of list) {
    if (typeof item !== "object" || item === null) continue;
    const { week, away, home } = item as Record<string, unknown>;
    if (typeof away !== "string" || typeof home !== "string") continue;
    const awayName = away.trim();
    const homeName = home.trim();
    if (awayName === "" || homeName === "") continue;
    // Same rule as the scores: a week the picture doesn't print stays null and
    // is reported as unplaced, because `Number(null)` is 0 and Week 0 is a real
    // slate — a fixture nobody can place must never land there.
    out.push({ week: wholeNumber(week), away: awayName, home: homeName });
    if (out.length >= MAX_SCHEDULE_LINES) break;
  }
  return out;
}

registerCommand("week_schedule", async (ctx) => {
  const loaded = await loadWeek(ctx);
  if ("error" in loaded) return say(loaded.error);

  const denied = await managerError(ctx, loaded.dynasty);
  if (denied) return say(denied);

  const attachmentId = typeof ctx.options.picture === "string" ? ctx.options.picture : "";
  const picture = attachmentId ? ctx.resolvedAttachments[attachmentId] : undefined;
  if (!picture) return say("Attach a `picture:` of the schedule.");

  const { dynasty, config } = loaded;
  const confirmed = ctx.options.confirm === true;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const image = await pictureAsDataUrl(picture);
      if (!image.ok) return { content: truncate(image.error) };

      const prompt = [
        `This is a screenshot of a college football schedule in ${sportLabel(dynasty.game_title)}.`,
        "Read every matchup it shows.",
        'Answer with JSON only, no prose: {"games":[{"week":1,"away":"Miami","home":"Florida"}]}',
        "Rules: away and home are the team names exactly as the picture writes them; week is the week number the picture shows beside the game, or null when it doesn't show one; skip anything that isn't a matchup between two teams; never invent a game.",
      ].join("\n");

      const answer = await readPicture(prompt, image.value, {
        cutOffHint: "Try a tighter crop — one week per screenshot.",
      });
      if (!answer.ok) return { content: truncate(answer.error) };

      const read = pictureSchedule(answer.value);
      if (read.length === 0) {
        return {
          content:
            "The picture didn't give me a matchup I could read. Nothing was saved — try a tighter crop of the schedule.",
        };
      }

      const franchises = await listFranchises(dynasty.league_id);
      if (!franchises.ok) return { content: truncate(franchises.error) };
      const lookup = indexFranchises(franchises.value);
      const nameById = new Map(franchises.value.map((team) => [team.id, team.name]));
      // The game reuses a few FCS names as opponents, so the same one is in
      // several games in a week; every other school plays once.
      const repeatableTeamIds = franchises.value
        .filter((team) => isPlaceholderTeam(team.name))
        .map((team) => team.id);

      const unknown = new Set<string>();
      const noWeek: string[] = [];
      const outside = new Set<number>();
      const byWeek = new Map<number, { homeTeamId: string; awayTeamId: string }[]>();

      for (const entry of read) {
        const away = lookup.get(entry.away.toLowerCase());
        const home = lookup.get(entry.home.toLowerCase());
        if (!away) unknown.add(entry.away);
        if (!home) unknown.add(entry.home);
        if (!away || !home) continue;

        // The regular season is the only stretch the app's schedule owns: a round
        // is the bracket's own draw and bowl weeks are the app's imports, so a
        // picture can't add a fixture to either.
        if (entry.week === null) {
          noWeek.push(`${entry.away} @ ${entry.home}`);
          continue;
        }
        if (entry.week < config.firstWeek || entry.week > config.lastWeek) {
          outside.add(entry.week);
          continue;
        }

        const fixtures = byWeek.get(entry.week) ?? [];
        fixtures.push({ homeTeamId: home.id, awayTeamId: away.id });
        byWeek.set(entry.week, fixtures);
      }

      // Without `confirm:true` this is the same walk with `dryRun` set: the
      // guard's answer — would add, already there, skipped — comes back without
      // an insert, so a bad reading of a 14-week schedule costs a re-read rather
      // than a database clean-up.
      let inserted = 0;
      let existing = 0;
      const doubled: string[] = [];
      const perWeek: string[] = [];
      /** The games the picture would add, by week, named as it would write them. */
      const wouldAdd = new Map<number, string[]>();
      for (const week of [...byWeek.keys()].sort((a, b) => a - b)) {
        const added = await addWeekFixtures({
          leagueId: dynasty.league_id,
          week,
          games: byWeek.get(week) ?? [],
          repeatableTeamIds,
          dryRun: !confirmed,
        });
        if (!added.ok) return { content: truncate(added.error) };
        inserted += added.value.inserted;
        existing += added.value.existing;
        if (added.value.added.length > 0) {
          wouldAdd.set(
            week,
            added.value.added.map(
              (game) =>
                `${nameById.get(game.awayTeamId) ?? "Unknown team"} @ ${
                  nameById.get(game.homeTeamId) ?? "Unknown team"
                }`
            )
          );
        }
        // A team can only play one game a week, so a game that would double one
        // up is dropped rather than written; name it so the commissioner can
        // see what the picture got wrong. FCS placeholders are the exception and
        // are never in this list.
        for (const game of added.value.skipped) {
          doubled.push(
            `• Week ${week}: ${nameById.get(game.awayTeamId) ?? "Unknown team"} @ ${
              nameById.get(game.homeTeamId) ?? "Unknown team"
            }`
          );
        }
        // Tense-neutral: the same line reads correctly in a preview and in the
        // report of what was written.
        perWeek.push(
          `• Week ${week}: ${added.value.inserted} game${
            added.value.inserted === 1 ? "" : "s"
          }${added.value.existing > 0 ? `, ${added.value.existing} already there` : ""}${
            added.value.skipped.length > 0 ? `, ${added.value.skipped.length} skipped` : ""
          }`
        );
      }

      const weeks = `${byWeek.size} week${byWeek.size === 1 ? "" : "s"}`;

      // A picture can read the right *number* of games and the wrong teams, and
      // a count can't tell the difference — so the preview names what it would
      // write. Capped per week and in total, because a 14-week read would
      // otherwise push the instruction at the bottom past Discord's limit.
      const NAMED_PER_WEEK = 10;
      // Leaves room for the skip/unknown lists below and the instruction at the
      // bottom inside Discord's 1900-character message, so nothing important is
      // the part that gets cut.
      const NAMED_CHARS = 900;
      const namedLines = (): string[] => {
        const out: string[] = [];
        let used = 0;
        const ordered = [...wouldAdd.keys()].sort((a, b) => a - b);
        for (let index = 0; index < ordered.length; index += 1) {
          const week = ordered[index];
          const names = wouldAdd.get(week) ?? [];
          const shown = names.slice(0, NAMED_PER_WEEK);
          const hidden = names.length - shown.length;
          const line = `• Week ${week} (${names.length}): ${shown.join(" · ")}${
            hidden > 0 ? ` · …and ${hidden} more` : ""
          }`;
          if (used + line.length > NAMED_CHARS) {
            const rest = ordered.slice(index);
            const count = rest.reduce(
              (sum, value) => sum + (wouldAdd.get(value)?.length ?? 0),
              0
            );
            out.push(
              `…and ${count} more fixture${count === 1 ? "" : "s"} across ${rest.length} week${
                rest.length === 1 ? "" : "s"
              }.`
            );
            break;
          }
          out.push(line);
          used += line.length;
        }
        return out;
      };

      const lines = confirmed
        ? [
            inserted > 0
              ? `**Fixtures added from the picture** — ${inserted} game${
                  inserted === 1 ? "" : "s"
                } across ${weeks}.`
              : "**Fixtures** — nothing added: every game the picture showed is already on the calendar.",
            ...perWeek.slice(0, 15),
            ...(perWeek.length > 15 ? [`…and ${perWeek.length - 15} more weeks.`] : []),
          ]
        : [
            inserted > 0
              ? `**Preview — nothing saved yet.** This picture would add ${inserted} game${
                  inserted === 1 ? "" : "s"
                } across ${weeks}:`
              : "**Preview — nothing saved yet.** No game to add: every game the picture showed is already on the calendar.",
            ...namedLines(),
          ];

      if (existing > 0) {
        lines.push(
          "",
          confirmed
            ? `${existing} already on the calendar — nothing there was changed.`
            : `${existing} already on the calendar — those would be left alone.`
        );
      }
      if (doubled.length > 0) {
        lines.push(
          "",
          `**Skipped** — ${doubled.length} game${
            doubled.length === 1 ? "" : "s"
          } would have put a team in two games that week:`,
          ...doubled.slice(0, 8),
          ...(doubled.length > 8 ? [`…and ${doubled.length - 8} more.`] : []),
          "A team plays one game a week, so the first fixture is kept and the second dropped — FCS opponents aside."
        );
      }
      if (outside.size > 0) {
        lines.push(
          `Weeks outside the regular season were skipped: ${[...outside]
            .sort((a, b) => a - b)
            .join(", ")} — the bracket writes round weeks and the app imports bowls.`
        );
      }
      if (noWeek.length > 0) {
        lines.push(
          `${noWeek.length} game${noWeek.length === 1 ? "" : "s"} had no week printed beside ${
            noWeek.length === 1 ? "it" : "them"
          }, so I couldn't place ${noWeek.length === 1 ? "it" : "them"}: ${noWeek
            .slice(0, 5)
            .join(" · ")}${noWeek.length > 5 ? ", …" : ""}.`
        );
      }
      if (unknown.size > 0) {
        const listed = [...unknown];
        lines.push(
          `Teams I couldn't match to this league: ${listed.slice(0, 8).join(", ")}${
            listed.length > 8 ? ", …" : ""
          }. Run \`/teams sync\` if the app has them.`
        );
      }
      if (!confirmed && inserted > 0) {
        lines.push(
          "",
          "Nothing has been written. Attach the same picture again with `confirm:true` to add these."
        );
      }

      return { content: truncate(lines.join("\n")) };
    },
  };
});
