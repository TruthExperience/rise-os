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
import {
  applyDynastyState,
  getCoach,
  getDynasty,
  listCoaches,
  listTeams,
  logDynastyChange,
  parseTeamNames,
} from "@/lib/dynasty/store";
import { readDiscordRoleId } from "@/lib/dynasty/team-tools";
import { announceDynastyEvent } from "@/lib/discord/dynasty-announce";
import { recordAdvance } from "@/lib/dynasty/advances";
import {
  MAX_ADVANCE_STEPS,
  advanceState,
  bracketSampleFloor,
  nextAdvanceLabel,
  seasonConfig,
  startSeason,
  type SeasonConfig,
  type StateStep,
} from "@/lib/dynasty/season";
import {
  bowlCalendarWeeks,
  bracketRound,
  calendarWeekFor,
  ensureSeasonId,
  gameBowlsForWeek,
  indexFranchises,
  isResolved,
  labelForWeek,
  listFranchises,
  listWeekLabels,
  openPlayoffRound,
  playoffCalendarWeeks,
  readGamesForWeeks,
  readSeasonWeek,
  readWeekGames,
  readStandings,
  seedTeams,
  seedsShortOfSample,
  winnerOf,
  type BracketSide,
  type FranchiseRef,
  type RoundResult,
  type ScheduleGame,
  type TeamRecord,
  type WeekLabel,
  type WeekPoint,
} from "@/lib/dynasty/schedule";
import { jsonFromAnswer, pictureAsDataUrl, readPicture } from "@/lib/discord/picture";
import { dropPlan, readPlan, stashPlan, withToken, withoutPlan } from "@/lib/dynasty/plans";
import {
  bowlNameFor,
  bowlNamesOf,
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  parseBowlAssignments,
  playoffFieldOf,
  type Dynasty,
  type DynastyPhase,
  type PlayoffFieldEntry,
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

/** " · week 5 of 15 (10 to go)" or " · playoffs round 2 of 4" — nothing unless it applies. */
function progressSuffix(phase: DynastyPhase, week: number, config: SeasonConfig): string {
  if (phase === "regular") {
    const left = Math.max(config.lastWeek - week, 0);
    return ` · week ${week} of ${config.lastWeek}${left > 0 ? ` (${left} to go)` : " (final week)"}`;
  }
  if (phase === "postseason") {
    return ` · playoffs round ${week} of ${config.playoffRounds}`;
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
  const [teamsResult, coachesResult, labelsResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
    listWeekLabels(),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);
  if (!labelsResult.ok) return say(labelsResult.error);

  const teams = teamsResult.value;
  const coaches = coachesResult.value;

  const field = playoffFieldOf(dynasty);

  const lines = [
    `**${dynasty.name}** — ${dynastyStateLabel(dynasty)}`,
    `**Game** — ${dynasty.game_title ? sportLabel(dynasty.game_title) : "not set on the league"}`,
    `**Regular season** — ${config.regularWeeks} weeks, Week ${config.firstWeek}–${config.lastWeek}${progressSuffix(
      dynasty.phase,
      dynasty.week,
      config
    )} (${config.source})`,
    config.playoffRounds > 0
      ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
      : `**Playoffs** — none · ${config.championship}`,
    // The weeks the bracket will actually write to, so a commissioner can check
    // them against the game's own calendar instead of trusting a label list.
    ...(config.playoffRounds > 0
      ? [
          `**Playoff weeks** — ${playoffCalendarWeeks(labelsResult.value, config)
            .map((week) => `${labelForWeek(labelsResult.value, week)} (W${week})`)
            .join(" · ")}`,
        ]
      : []),
    // Which post-season weeks already carry bowl names, so a commissioner can see
    // at a glance what is named and what still needs naming.
    ...(config.playoffRounds > 0
      ? (() => {
          const bowlWeeks = Array.from(
            new Set([
              ...bowlCalendarWeeks(labelsResult.value, config),
              ...playoffCalendarWeeks(labelsResult.value, config),
            ])
          ).sort((a, b) => a - b);
          if (bowlWeeks.length === 0) return [];
          const names = bowlNamesOf(dynasty);
          return [
            `**Bowl names** — ${bowlWeeks
              .map((week) => {
                const count = names?.get(week)?.size ?? 0;
                return `${labelForWeek(labelsResult.value, week)} (W${week}): ${
                  count > 0 ? `${count} named` : "not named"
                }`;
              })
              .join(" · ")}`,
          ];
        })()
      : []),
    `**Next \`/advance\`** — ${nextAdvanceLabel(dynasty, config)}`,
    ...(field
      ? [
          `**Playoff field** — set by hand: ${field.length} teams, ${field
            .slice(0, 3)
            .map((entry) => entry.name)
            .join(", ")}${field.length > 3 ? ", …" : ""}`,
        ]
      : []),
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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "season.start",
    summary: `Opened the Season ${applied.value.season_number} preseason`,
    actorDiscordId: ctx.discordUserId,
    actorName: ctx.resolvedUsers[ctx.discordUserId]?.username ?? null,
  });

  const config = seasonConfig(applied.value);
  const lines = [
    opened.bumped
      ? `**Season ${applied.value.season_number} is open** — ${dynasty.name}, preseason.`
      : `**${dynasty.name}** — the preseason is open for Season ${applied.value.season_number}.`,
    `**Regular season** — ${config.regularWeeks} weeks, Week ${config.firstWeek}–${config.lastWeek} (${config.source})`,
    config.playoffRounds > 0
      ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
      : `**Playoffs** — none · ${config.championship}`,
    "",
    "`/advance` closes the preseason and opens Week 1.",
  ];
  return announce(lines.join("\n"));
});

// ─── /season playoffs ───────────────────────────────────────────────────
//
// Names the post-season field by hand, in seed order. This is the path for a
// league that runs the bracket the game shows (the CFP screen names the 12)
// instead of the standings computed from imported results.

registerCommand("season_playoffs", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  if (dynasty.phase === "postseason" || dynasty.phase === "offseason") {
    return say(
      `Season ${dynasty.season_number} is already ${dynasty.phase === "postseason" ? "in the playoffs" : "over"} — the field is named before the post-season opens.`
    );
  }

  const config = seasonConfig(dynasty);
  const raw = typeof ctx.options.teams === "string" ? ctx.options.teams.trim() : "";

  // `clear` hands seeding back to the standings.
  if (raw.toLowerCase() === "clear") {
    const settings = { ...(dynasty.settings ?? {}) };
    delete settings.playoff_field;
    const cleared = await applyDynastyState({
      dynastyId: dynasty.id,
      expected: dynastyStateOf(dynasty),
      next: dynastyStateOf(dynasty),
      settings,
    });
    if (!cleared.ok) return say(cleared.error);
    return say("**Playoff field cleared** — the bracket seeds itself from the standings again.");
  }

  const names = parseTeamNames(raw);
  if (names.length < 2) {
    return say(
      "Name the field in seed order, e.g. `teams:Miami, Oklahoma, LSU, Penn State, …` (at least two teams), or `teams:clear` to seed from the standings."
    );
  }
  const franchises = await listFranchises(dynasty.league_id);
  if (!franchises.ok) return say(franchises.error);

  // A full name always wins over an abbreviation.
  const byKey = indexFranchises(franchises.value);

  const field: PlayoffFieldEntry[] = [];
  const missing: string[] = [];
  const seen = new Set<string>();

  for (const name of names) {
    const hit = byKey.get(name.toLowerCase());
    if (!hit) {
      missing.push(name);
      continue;
    }
    if (seen.has(hit.id)) continue;
    seen.add(hit.id);
    field.push({ id: hit.id, name: hit.name });
  }

  if (missing.length > 0) {
    return say(
      `These aren't franchises in this league's Rise OS data: ${missing.join(", ")}. Run \`/teams sync\` if the app has them, or check the spelling.`
    );
  }
  if (field.length < 2) return say("The field needs at least two different teams.");

  const settings = {
    ...(dynasty.settings ?? {}),
    playoff_field: { season_number: dynasty.season_number, teams: field },
  };
  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: dynastyStateOf(dynasty),
    settings,
  });
  if (!applied.ok) return say(applied.error);

  const lines = [
    `**Playoff field set** — Season ${dynasty.season_number}, ${field.length} teams in seed order:`,
    field.map((entry, index) => `${index + 1}. ${entry.name}`).join(" · "),
    "",
    "`/advance` builds the bracket from this instead of the standings. It applies to this season only; `teams:clear` undoes it.",
  ];
  if (config.playoffTeams > 0 && field.length > config.playoffTeams) {
    lines.push(
      `The title's field is ${config.playoffTeams}, so the bracket uses the top ${config.playoffTeams} of these.`
    );
  }
  return say(lines.join("\n"));
});

// ─── /season bowls ──────────────────────────────────────────────────────
//
// The game names its bowls; nothing in `rise_os.games` carries that name, so a
// commissioner types them once per post-season week as `Team = Bowl`. Names are
// stored against the team, so a name follows its game whichever side of it that
// team ends up on, and they belong to the season they were named for. Purely a
// label: naming a bowl changes no result, no seed and no advance.

// ─── Reading bowl names off a picture ─────────────────────────────────
//
// The bowl screen is the one place the names actually are, and typing four or
// forty of them is the part a commissioner skips. The same command takes a
// screenshot of that screen and reads the names off it (lib/discord/picture.ts),
// then fills the week the way `games:` would. A name already set by hand is
// never replaced: the picture fills the blanks and reports what it disagreed
// with.

/**
 * The model's answer — `{"games":[{"matchup":1,"bowl":"Rose Bowl"}]}` — placed
 * back on the fixtures it names.
 *
 * A matchup number outside the list we sent is dropped: a model that invents
 * game 9 of 4 cannot name a game that isn't there. A name it gives to more than
 * one game is dropped too, because one of them is certainly wrong and nothing in
 * the answer says which, so neither is worth saving.
 */
function pictureBowls(
  raw: string,
  fixtures: ScheduleGame[]
): { bowl: string; game: ScheduleGame }[] {
  const list = (jsonFromAnswer(raw) as { games?: unknown } | null)?.games;
  if (!Array.isArray(list)) return [];

  const found: { bowl: string; game: ScheduleGame }[] = [];
  const games = new Set<string>();
  for (const item of list) {
    if (typeof item !== "object" || item === null) continue;
    const { matchup, bowl } = item as Record<string, unknown>;
    const index = Number(matchup);
    if (!Number.isInteger(index)) continue;
    const game = fixtures[index - 1];
    if (!game || games.has(game.homeTeamId)) continue;
    if (typeof bowl !== "string") continue;
    const name = bowl.trim().slice(0, 80);
    if (name === "" || /^null$/i.test(name)) continue;
    games.add(game.homeTeamId);
    found.push({ bowl: name, game });
  }

  const counts = new Map<string, number>();
  for (const entry of found) {
    const key = entry.bowl.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return found.filter((entry) => counts.get(entry.bowl.toLowerCase()) === 1);
}

/**
 * The plan a bowls preview printed, as the week's names map takes it.
 *
 * `homeTeamId`/`awayTeamId` are the two sides of the game, so a replay can
 * tell whether a name was set for *that game* rather than for the one team it
 * happened to store; a plan kept before they were written falls back to
 * `teamId` alone.
 */
function storedBowls(payload: Record<string, unknown>): {
  teamId: string;
  bowl: string;
  game: string;
  homeTeamId: string | null;
  awayTeamId: string | null;
}[] {
  if (!Array.isArray(payload.names)) return [];
  const out: {
    teamId: string;
    bowl: string;
    game: string;
    homeTeamId: string | null;
    awayTeamId: string | null;
  }[] = [];
  for (const item of payload.names) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    if (typeof row.teamId !== "string" || typeof row.bowl !== "string") continue;
    if (row.bowl.trim() === "") continue;
    out.push({
      teamId: row.teamId,
      bowl: row.bowl,
      game: typeof row.game === "string" ? row.game : row.teamId,
      homeTeamId: typeof row.homeTeamId === "string" ? row.homeTeamId : null,
      awayTeamId: typeof row.awayTeamId === "string" ? row.awayTeamId : null,
    });
  }
  return out;
}

registerCommand("season_bowls", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const config = seasonConfig(dynasty);
  const labelsResult = await listWeekLabels();
  if (!labelsResult.ok) return say(labelsResult.error);
  const labels = labelsResult.value;

  // The weeks a bowl name can belong to: the bowl weeks and the bracket's own.
  const weeks = Array.from(
    new Set([
      ...bowlCalendarWeeks(labels, config),
      ...playoffCalendarWeeks(labels, config),
    ])
  ).sort((a, b) => a - b);

  const week = intOption(ctx, "week");
  const raw = typeof ctx.options.games === "string" ? ctx.options.games.trim() : "";

  if (week === null || !weeks.includes(week)) {
    if (weeks.length === 0) {
      return say(
        "This calendar has no bowl or playoff weeks to name. Check `rise_os.week_labels` in the app."
      );
    }
    return say(
      `Name a post-season week. This calendar's are: ${weeks
        .map((value) => `${labelForWeek(labels, value)} (W${value})`)
        .join(" · ")}.`
    );
  }

  const label = labelForWeek(labels, week);
  // A picture only shows what it read until the same picture comes back with
  // `confirm:true`; hand-typed `games:` is already an explicit instruction.
  const confirmed = ctx.options.confirm === true;

  // Everything named so far this season, so setting one week's bowls doesn't
  // drop another's.
  const weeksNamed: Record<string, Record<string, string>> = {};
  const existing = bowlNamesOf(dynasty);
  if (existing) {
    for (const [namedWeek, names] of existing) {
      weeksNamed[String(namedWeek)] = Object.fromEntries(names);
    }
  }

  const save = async (base?: Record<string, unknown>) => {
    const settings = { ...(base ?? dynasty.settings ?? {}) };
    if (Object.keys(weeksNamed).length === 0) {
      delete settings.bowl_names;
    } else {
      settings.bowl_names = {
        season_number: dynasty.season_number,
        weeks: weeksNamed,
      };
    }
    return applyDynastyState({
      dynastyId: dynasty.id,
      expected: dynastyStateOf(dynasty),
      next: dynastyStateOf(dynasty),
      settings,
    });
  };

  // A bowl week's games are the app's own imports, read by league and week; a
  // round's are the bracket's, read for this season alone.
  const isBowlWeek = bowlCalendarWeeks(labels, config).includes(week);
  const weekFixtures = () =>
    isBowlWeek
      ? readWeekGames(dynasty.league_id, week)
      : readSeasonWeek(dynasty.league_id, dynasty.season_number, "postseason", week);

  // The token a picture preview handed back: its plan is replayed instead of
  // the picture being read again. Hand-typed `games:` is already an explicit
  // instruction, so the two don't mix: a token stands for a picture.
  const token = typeof ctx.options.token === "string" ? ctx.options.token.trim() : "";
  if (token && !confirmed) {
    return say("Add `confirm:true` with a token — the token alone saves nothing.");
  }
  if (token && raw !== "") {
    return say(
      "Send either `games:` or the `token:` a preview gave you, not both — the token already holds the names that picture showed."
    );
  }

  const replay = token
    ? readPlan({
        dynasty,
        token,
        kind: "bowls",
        by: ctx.discordUserId,
        channel: ctx.channelId ?? "",
      })
    : null;
  if (token && !replay) {
    return say(
      `Token **${token.toUpperCase()}** isn't one this channel's previews handed out — it may have been used already, or expired (tokens last 30 minutes). Send the picture again to start over.`
    );
  }
  if (replay) {
    if (replay.week !== null && replay.week !== week) {
      return say(
        `That token is for ${labelForWeek(labels, replay.week)} (W${replay.week}) — run it with \`week:${replay.week}\`.`
      );
    }

    const stored = storedBowls(replay.payload);
    if (stored.length === 0) {
      return say(
        `Token **${token.toUpperCase()}** has no bowl names in it — send the picture again to read them.`
      );
    }

    // A name set after the preview is the newer decision, exactly as a score
    // recorded after one is: the plan fills the games that still have no name
    // and lists the ones it disagrees with instead of putting its reading over
    // them.
    const weekNames = new Map<string, string>(
      Object.entries(weeksNamed[String(week)] ?? {})
    );
    const namedOn = (entry: (typeof stored)[number]): string | null => {
      for (const id of [entry.homeTeamId, entry.awayTeamId, entry.teamId]) {
        if (!id) continue;
        const name = weekNames.get(id);
        if (name) return name;
      }
      return null;
    };

    const filled: typeof stored = [];
    const agreed: typeof stored = [];
    const left: { entry: (typeof stored)[number]; kept: string }[] = [];

    for (const entry of stored) {
      const kept = namedOn(entry);
      if (!kept) {
        weekNames.set(entry.teamId, entry.bowl);
        filled.push(entry);
      } else if (kept.toLowerCase() === entry.bowl.toLowerCase()) {
        agreed.push(entry);
      } else {
        left.push({ entry, kept });
      }
    }

    if (filled.length > 0) {
      weeksNamed[String(week)] = Object.fromEntries(weekNames);
      // The token is cleared in the same write as the names: a second write
      // would put back the settings this one just read.
      const saved = await save(withoutPlan(dynasty.settings ?? {}, token));
      if (!saved.ok) return say(saved.error);
    } else {
      // Nothing to write, so the token is spent on its own: a second confirm
      // can't fill a week this one left alone.
      await dropPlan({ dynasty, token });
    }

    const count = (value: number, word: string) =>
      `${value} ${word}${value === 1 ? "" : "s"}`;
    const listed = filled
      .slice(0, 8)
      .map((entry) => `**${entry.bowl}** — ${entry.game}`)
      .join(" · ");

    const lines = [
      filled.length > 0
        ? `**Bowl names recorded — the plan from token ${token.toUpperCase()}** — Season ${dynasty.season_number}, ${label} (W${week}): ${filled.length} of ${count(
            stored.length,
            "game"
          )} named.`
        : `**Bowl names** — ${label} (W${week}): nothing filled — every game the plan would name already has a name set.`,
      ...(listed ? [`${listed}${filled.length > 8 ? ", …" : ""}`] : []),
    ];
    if (agreed.length > 0) {
      lines.push(
        `_${count(agreed.length, "name")} already set — the plan agreed with ${
          agreed.length === 1 ? "it" : "them"
        }._`
      );
    }
    if (left.length > 0) {
      lines.push(
        "",
        `**Left alone** — ${count(left.length, "game")} named after the preview:`,
        ...left
          .slice(0, 8)
          .map(
            ({ entry, kept }) => `• ${entry.game} — yours **${kept}**, plan **${entry.bowl}**`
          ),
        ...(left.length > 8 ? [`…and ${left.length - 8} more.`] : []),
        "A name set after a preview is the newer decision — rename in the app if the plan was right."
      );
    }
    if (filled.length > 0) {
      lines.push(
        "",
        "`/week show` and `/week post` put these on the card. Sending a team again replaces its bowl; `games:clear` removes the whole week."
      );
    }
    return say(lines.join("\n"));
  }

  // A picture of the bowl screen, read for the names. Deferred rather than
  // answered inline: the vision call takes longer than Discord's 3-second ACK.
  const pictureId = typeof ctx.options.picture === "string" ? ctx.options.picture : "";
  const picture = pictureId ? ctx.resolvedAttachments[pictureId] : undefined;

  if (picture) {
    if (raw !== "") {
      return say(
        "Send either `games:` or a `picture:`, not both — a picture fills the week it's attached to."
      );
    }

    return {
      defer: true,
      ephemeral: true,
      background: async () => {
        const fixtures = await weekFixtures();
        if (!fixtures.ok) return { content: truncate(fixtures.error) };
        if (fixtures.value.length === 0) {
          return {
            content: truncate(
              `No ${label} fixtures on record yet, so there is nothing to name. They appear once the app has the games — or, for a round, once \`/advance\` writes it.`
            ),
          };
        }

        const image = await pictureAsDataUrl(picture);
        if (!image.ok) return { content: truncate(image.error) };

        // The week's own matchups and the bowls the game lists for it are the
        // vocabulary: a name the picture doesn't show is not one to guess at,
        // and a game that isn't in the list is not one to answer.
        const catalogue = gameBowlsForWeek(dynasty.game_title, config, labels, week);
        const prompt = [
          `This is a screenshot of the post-season bowl screen in ${sportLabel(dynasty.game_title)}.`,
          `For each matchup below, read the bowl name the screenshot shows for that game.`,
          'Answer with JSON only, no prose: {"games":[{"matchup":1,"bowl":"Rose Bowl"}]}',
          "Rules: matchup is the number below; bowl is the name exactly as the screenshot writes it; use null when the screenshot shows no bowl for that game; never invent a name.",
          "",
          "Matchups:",
          ...fixtures.value.map(
            (game, index) => `${index + 1}. ${game.awayName} @ ${game.homeName}`
          ),
          ...(catalogue.length > 0
            ? ["", `The bowls this week can carry: ${catalogue.join(", ")}`]
            : []),
        ].join("\n");

        const answer = await readPicture(
          prompt,
          image.value,
          'Try a tighter crop of the bowl screen, or send the names as `games:"Team = Bowl"`.'
        );
        if (!answer.ok) return { content: truncate(answer.error) };

        const read = pictureBowls(answer.value, fixtures.value);
        if (read.length === 0) {
          return {
            content: [
              "The picture didn't give me any bowl name I could place on a game.",
              "Nothing was saved. A tighter crop of the bowl screen works better — or send the names as `games:\"Team = Bowl\"`.",
            ].join("\n"),
          };
        }

        // A name set by hand is a decision, not a guess: the picture fills the
        // games that have none and reports the ones it disagrees with, so a bad
        // read can never quietly replace what the commissioner typed.
        const weekNames = new Map<string, string>(
          Object.entries(weeksNamed[String(week)] ?? {})
        );
        const filled: typeof read = [];
        const conflicts: { game: ScheduleGame; kept: string; read: string }[] = [];

        for (const entry of read) {
          const kept =
            weekNames.get(entry.game.homeTeamId) ?? weekNames.get(entry.game.awayTeamId);
          if (!kept) {
            weekNames.set(entry.game.homeTeamId, entry.bowl);
            filled.push(entry);
          } else if (kept.toLowerCase() !== entry.bowl.toLowerCase()) {
            conflicts.push({ game: entry.game, kept, read: entry.bowl });
          }
        }

        if (filled.length > 0 && confirmed) {
          weeksNamed[String(week)] = Object.fromEntries(weekNames);
          const saved = await save();
          if (!saved.ok) return { content: truncate(saved.error) };
        }

        const describe = (game: ScheduleGame) => `${game.awayName} @ ${game.homeName}`;
        const games = `${fixtures.value.length} game${
          fixtures.value.length === 1 ? "" : "s"
        }`;
        const lines = [
          filled.length > 0
            ? confirmed
              ? `**Bowl names filled from the picture** — Season ${dynasty.season_number}, ${label} (W${week}): ${filled.length} of ${games} named.`
              : `**Preview — nothing saved yet.** This picture would name ${filled.length} of ${games} in Season ${dynasty.season_number}, ${label} (W${week}):`
            : confirmed
              ? `**Bowl names** — ${label} (W${week}): nothing filled — every game the picture named already has a name set.`
              : `**Preview — nothing saved yet.** ${label} (W${week}): no name to add — every game the picture named already has a name set.`,
          ...filled.slice(0, 12).map((entry) => `• **${entry.bowl}** — ${describe(entry.game)}`),
          ...(filled.length > 12 ? [`…and ${filled.length - 12} more.`] : []),
        ];

        if (conflicts.length > 0) {
          lines.push(
            "",
            `**Kept your names** — the picture disagreed on ${conflicts.length} game${
              conflicts.length === 1 ? "" : "s"
            }:`,
            ...conflicts
              .slice(0, 8)
              .map(
                (entry) =>
                  `• ${describe(entry.game)} — yours **${entry.kept}**, picture **${entry.read}**`
              ),
            ...(conflicts.length > 8 ? [`…and ${conflicts.length - 8} more.`] : []),
            "",
            "If the picture was right, rename with `games:\"Team = Bowl\"`."
          );
        } else if (filled.length > 0 && confirmed) {
          lines.push("", "_Filled only where nothing was set. `/week show` labels them._");
        }
        // A preview hands back a token that stands for exactly these names, so
        // the confirming pass writes this plan instead of reading the picture
        // again — a re-encoded screenshot can't rename a bowl it never read.
        if (!confirmed && filled.length > 0) {
          const kept = await stashPlan({
            dynasty,
            kind: "bowls",
            by: ctx.discordUserId,
            channel: ctx.channelId ?? "",
            week,
            payload: {
              names: filled.map((entry) => ({
                teamId: entry.game.homeTeamId,
                homeTeamId: entry.game.homeTeamId,
                awayTeamId: entry.game.awayTeamId,
                bowl: entry.bowl,
                game: describe(entry.game),
              })),
            },
          });
          if (kept.ok) {
            return { content: withToken(lines.join("\n"), kept.value.token) };
          }
          lines.push(
            "",
            "Nothing has been written. Send the same picture again with `confirm:true` to save these."
          );
        }

        return { content: truncate(lines.join("\n")) };
      },
    };
  }

  // No names given: show the game's own bowl list for the week, so naming them is
  // a copying job rather than a spelling test.
  if (raw === "") {
    const catalogue = gameBowlsForWeek(dynasty.game_title, config, labels, week);
    if (catalogue.length === 0) {
      return say(
        `The game lists no bowls for ${label} (W${week}). Name the games as \`Team = Bowl\`, or send \`games:auto\` to fill them from another week's list.`
      );
    }
    return say(
      [
        `**${label}** (W${week}) — the game's ${catalogue.length} bowl${
          catalogue.length === 1 ? "" : "s"
        }:`,
        catalogue.join(" · "),
        "",
        `Name them: \`/season bowls week:${week} games:"Team = Bowl, …"\`, or send \`games:auto\` to fill the card from this list in order.`,
      ].join("\n")
    );
  }

  // Filled from the game's list, in card order. Rise OS has no bowl assignment to
  // read, so this is a starting point the commissioner checks against the game.
  if (raw.toLowerCase() === "auto") {
    const catalogue = gameBowlsForWeek(dynasty.game_title, config, labels, week);
    if (catalogue.length === 0) {
      return say(
        `The game lists no bowls for ${label} (W${week}), so there is nothing to fill from. Name them by hand with \`Team = Bowl\`.`
      );
    }

    const fixtures = await weekFixtures();
    if (!fixtures.ok) return say(fixtures.error);
    if (fixtures.value.length === 0) {
      return say(
        `No ${label} fixtures on record yet, so there is nothing to name. They appear once the app has the bowl games — or, for a round, once \`/advance\` writes it.`
      );
    }

    const weekNames = new Map<string, string>(
      Object.entries(weeksNamed[String(week)] ?? {})
    );
    const applied: { bowl: string; game: string }[] = [];
    fixtures.value.forEach((game, index) => {
      const bowl = catalogue[index];
      if (!bowl) return;
      weekNames.set(game.homeTeamId, bowl);
      applied.push({ bowl, game: `${game.awayName} @ ${game.homeName}` });
    });

    weeksNamed[String(week)] = Object.fromEntries(weekNames);
    const saved = await save();
    if (!saved.ok) return say(saved.error);

    const listed = applied
      .slice(0, 8)
      .map((entry) => `${entry.bowl} — ${entry.game}`)
      .join("\n• ");
    const lines = [
      `**Bowl names filled from the game's list** — Season ${dynasty.season_number}, ${label} (W${week}): ${applied.length} game${
        applied.length === 1 ? "" : "s"
      } named.`,
      `• ${listed}${applied.length > 8 ? `\n…and ${applied.length - 8} more.` : ""}`,
      "",
      applied.length < fixtures.value.length
        ? `The game lists ${catalogue.length} bowls and there are ${fixtures.value.length} games, so ${
            fixtures.value.length - applied.length
          } still need a name.`
        : null,
      "_Assigned in card order. Rise OS doesn't record which bowl a game is in, so check each against the game and rename any that landed on the wrong game._",
    ].filter((line): line is string => line !== null);
    return say(lines.join("\n"));
  }

  if (raw.toLowerCase() === "clear") {
    delete weeksNamed[String(week)];
    const cleared = await save();
    if (!cleared.ok) return say(cleared.error);
    return say(
      `**Bowl names cleared** — ${label} (W${week}) has none set, so the card shows the matchups alone.`
    );
  }

  const parsed = parseBowlAssignments(raw);
  if (parsed.entries.length === 0) {
    return say(
      "Name at least one game as `Team = Bowl`, e.g. `Memphis = Citrus Bowl, Toledo = Las Vegas Bowl` (or `clear` to remove the week's names)."
    );
  }

  const franchises = await listFranchises(dynasty.league_id);
  if (!franchises.ok) return say(franchises.error);
  const lookup = indexFranchises(franchises.value);

  // Named by team: whichever side of the fixture that team is on, the name lands
  // on that game, and the fixture order on the card can't move names around.
  const weekNames = new Map<string, string>(
    Object.entries(weeksNamed[String(week)] ?? {})
  );
  const unknown: string[] = [];
  const applied: { bowl: string; team: string }[] = [];

  for (const entry of parsed.entries) {
    const hit = lookup.get(entry.team.toLowerCase());
    if (!hit) {
      unknown.push(entry.team);
      continue;
    }
    weekNames.set(hit.id, entry.bowl);
    applied.push({ bowl: entry.bowl, team: hit.name });
  }

  if (unknown.length > 0) {
    return say(
      `These aren't franchises in this league's Rise OS data: ${unknown.join(", ")}. ` +
        "Nothing was saved — check the spelling, or run `/teams sync` if the app has them."
    );
  }
  if (weekNames.size === 0 || applied.length === 0) {
    return say(`No bowl names to set for ${label} (W${week}).`);
  }

  weeksNamed[String(week)] = Object.fromEntries(weekNames);
  const saved = await save();
  if (!saved.ok) return say(saved.error);

  const listed = applied
    .slice(0, 8)
    .map((entry) => `${entry.bowl} — ${entry.team}`)
    .join(" · ");
  const lines = [
    `**Bowl names set** — Season ${dynasty.season_number}, ${label} (W${week}): ${weekNames.size} game${
      weekNames.size === 1 ? "" : "s"
    } named.`,
    `${listed}${applied.length > 8 ? ", …" : ""}`,
    "",
    "`/week show` and `/week post` put these on the card. Sending a team again replaces its bowl; `games:clear` removes the whole week.",
  ];
  if (parsed.problems.length > 0) {
    lines.push(
      "",
      `Ignored ${parsed.problems.length} item${
        parsed.problems.length === 1 ? "" : "s"
      } with no bowl name: ${parsed.problems.slice(0, 4).join(" · ")}.`
    );
  }

  return say(lines.join("\n"));
});

// ─── /advance ───────────────────────────────────────────────────────────
//
// The calendar is checked one week at a time even when the commissioner asks for
// several, because each step has to be verified before the next one starts: the
// week being closed must have no unplayed games, and a step into the playoffs has
// to become real fixtures. The state write still happens once, at the end,
// guarded by the state it was read from.

/**
 * Puts one playoff round on the calendar.
 *
 * Round one comes from the seeds; later rounds follow the fixed draw and each
 * line's winner is read back from the round before. Nothing is invented: a round
 * with a result missing behind it is refused, not guessed.
 */
async function openRound(
  dynasty: Dynasty,
  config: SeasonConfig,
  labels: WeekLabel[],
  round: number,
  confirmed: boolean
): Promise<{ ok: true; note: string | null } | { ok: false; error: string }> {
  const weeks = playoffCalendarWeeks(labels, config);
  const week = weeks[round - 1] ?? config.lastWeek + round;
  const label = labelForWeek(labels, week);

  const manual = playoffFieldOf(dynasty);
  let seeds: TeamRecord[];
  let seedSource: string;

  if (manual) {
    // A field named by the commissioner, in seed order: the bracket follows the
    // game's own CFP screen and never looks at the imported standings.
    const capped = config.playoffTeams > 0 ? manual.slice(0, config.playoffTeams) : manual;
    seeds = capped.map((entry, index) => ({
      franchiseId: entry.id,
      name: entry.name,
      games: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      winPct: 1 - index / 1000,
    }));
    seedSource = `the ${seeds.length}-team field set with \`/season playoffs\``;
  } else {
    const standings = await readStandings(dynasty.league_id, config.lastWeek);
    if (!standings.ok) return standings;

    const fieldSize =
      config.playoffTeams > 0 ? config.playoffTeams : 2 ** config.playoffRounds;
    seeds = seedTeams(standings.value, fieldSize);

    if (seeds.length < 2) {
      return {
        ok: true,
        note: `No bracket for ${label}: Rise OS has regular-season results for ${seeds.length} team${seeds.length === 1 ? "" : "s"}. Set the field with \`/season playoffs teams:…\` once the game shows it.`,
      };
    }

    // The sample rule. Two weeks of results leaves half a league undefeated, and
    // the bracket would then be decided by point differential from two games.
    const floor = bracketSampleFloor(config);
    const thin = seedsShortOfSample(seeds, floor);

    if (thin.length > 0 && !confirmed) {
      const listed = thin
        .slice(0, 6)
        .map((seed) => `${seed.name} (${seed.games})`)
        .join(", ");
      return {
        ok: false,
        error: [
          `**Bracket rule** — a seed needs **${floor} of ${config.regularGames}** regular-season games before the bracket seeds itself from the standings. ${thin.length} of the ${seeds.length} seeds are short: ${listed}${thin.length > 6 ? ", …" : ""}.`,
          "",
          "Nothing moved. Three ways forward:",
          "• finish the season so the results exist, then `/advance`",
          "• name the field from the game's own bracket with `/season playoffs teams:…`",
          "• seed off these standings anyway with `/advance confirm:true`",
        ].join("\n"),
      };
    }

    seedSource =
      thin.length > 0
        ? `the standings, with \`confirm:true\` over the ${floor}-game rule (${thin.length} seed${thin.length === 1 ? "" : "s"} short)`
        : `the standings — every seed has played ${config.regularGames}`;
  }

  // These fixtures are written against the season that opened this bracket, so
  // this season's week 17 is never read as last season's. The row is created if
  // the app never wrote one.
  const season = await ensureSeasonId(dynasty.league_id, dynasty.season_number);
  if (!season.ok) return season;

  // The draw is fixed from the seeds; survivors come from the recorded results,
  // round by round. Nothing is reseeded, so a 5 that beats the 12 goes to the 4.
  // Every earlier round's fixtures arrive in one read rather than one per round.
  const earlierWeeks = weeks.slice(0, Math.max(round - 1, 0));
  const roundOfWeek = new Map(weeks.map((week, index) => [week, index + 1]));
  const results = new Map<number, RoundResult[]>();

  if (earlierWeeks.length > 0) {
    const played = await readGamesForWeeks(dynasty.league_id, earlierWeeks, season.value);
    if (!played.ok) return played;

    for (const game of played.value) {
      const earlier = roundOfWeek.get(game.week);
      if (earlier === undefined || earlier >= round) continue;

      const winner = winnerOf(game);
      const recorded = results.get(earlier) ?? [];
      recorded.push({
        homeId: game.homeTeamId,
        awayId: game.awayTeamId,
        winnerId:
          winner === "home"
            ? game.homeTeamId
            : winner === "away"
              ? game.awayTeamId
              : null,
      });
      results.set(earlier, recorded);
    }
  }

  const bracket = bracketRound({
    seeds: seeds.map((seed) => ({ id: seed.franchiseId, name: seed.name })),
    rounds: config.playoffRounds,
    round,
    results,
  });

  const complete = bracket.matchups.filter(
    (match): match is { home: BracketSide; away: BracketSide } =>
      !!match.home && !!match.away
  );

  // Round one's one-sided lines are byes. In any later round a missing side
  // means a result never landed, which is a different problem.
  if (round > 1 && complete.length < bracket.matchups.length) {
    return {
      ok: false,
      error: `**${label}** can't be drawn yet — ${bracket.matchups.length - complete.length} of ${bracket.matchups.length} lines have no winner behind them. Check the round before for a level game, then \`/advance\` again.`,
    };
  }

  const games = complete.map((match) => ({
    homeTeamId: match.home.id,
    awayTeamId: match.away.id,
  }));
  const byes = bracket.byes.map((team) => team.name);

  if (games.length === 0) {
    return { ok: true, note: `No matchups for ${label} — the field is empty.` };
  }

  const opened = await openPlayoffRound({
    leagueId: dynasty.league_id,
    week,
    seasonId: season.value,
    games,
  });
  if (!opened.ok) return opened;

  const parts = [
    `**${label}** — ${games.length} game${games.length === 1 ? "" : "s"} on the calendar`,
  ];
  if (opened.value.existing > 0) parts.push(`${opened.value.existing} already there`);
  if (byes.length > 0) parts.push(`bye: ${byes.join(", ")}`);
  parts.push(`seeded from ${seedSource}`);

  // The bowls a commissioner named for this round, in front of each game they
  // named — a label on the announcement and nothing more. The draw, the seeds and
  // the results that fill it are read exactly as before, so a name can neither
  // move a game nor stand in for a missing winner.
  const names = bowlNamesOf(dynasty);
  let named = 0;
  const matchups = complete.map((match) => {
    const bowl = bowlNameFor(names, week, match.home.id, match.away.id);
    const game = `${match.away.name} @ ${match.home.name}`;
    if (!bowl) return `• ${game}`;
    named += 1;
    return `• **${bowl}** — ${game}`;
  });

  // No names for this round: the post reads as it always has.
  return {
    ok: true,
    note: named > 0 ? [parts.join(" · "), ...matchups].join("\n") : parts.join(" · "),
  };
}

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
  const force = ctx.options.force === true;
  const confirmed = ctx.options.confirm === true;

  const config = seasonConfig(dynasty);
  const labelsResult = await listWeekLabels();
  if (!labelsResult.ok) return say(labelsResult.error);
  const labels = labelsResult.value;

  let current = dynastyStateOf(dynasty);
  const steps: StateStep[] = [];
  const notes: string[] = [];
  let blocked: { point: WeekPoint; unresolved: ScheduleGame[]; total: number } | null = null;
  let bracketBlock: string | null = null;

  for (let index = 0; index < requested; index += 1) {
    // Asked first whether there is anywhere to go: `setup` and `offseason` are
    // left by `/season start`, not `/advance`, so an unplayed Week 0 there is not
    // the reason the command can't move.
    const preview = advanceState({ ...dynasty, ...current }, config, 1);
    const step = preview.steps[0];
    if (!step) break;

    // A week the calendar doesn't name (the preseason, the off-season) has no
    // games to check, so there is nothing to block on.
    const point = calendarWeekFor(current, config, labels);
    if (point !== null) {
      // Post-season weeks are read for this season only: last season's first
      // round must not answer for this one.
      const fixtures = await readSeasonWeek(
        dynasty.league_id,
        current.season_number,
        current.phase,
        point.week
      );
      if (!fixtures.ok) return say(fixtures.error);

      const unresolved = fixtures.value.filter((game) => !isResolved(game));
      if (unresolved.length > 0 && !force) {
        blocked = { point, unresolved, total: fixtures.value.length };
        break;
      }
    }

    if (step.to.phase === "postseason") {
      const round = await openRound(dynasty, config, labels, step.to.week, confirmed);
      // A refused bracket is not a failed advance: weeks already stepped through
      // in this run still count, so the reason is reported alongside them.
      if (!round.ok) {
        bracketBlock = round.error;
        break;
      }
      if (round.note) notes.push(round.note);
    }

    steps.push(step);
    current = step.to;
  }

  if (blocked !== null) {
    const point = blocked.point;
    const listed = blocked.unresolved
      .slice(0, 8)
      .map((game) => `• ${game.awayName} @ ${game.homeName}`)
      .join("\n");
    const rest =
      blocked.unresolved.length > 8
        ? `\n…and ${blocked.unresolved.length - 8} more.`
        : "";
    const message = [
      `**${dynasty.name}** — ${point.label} isn't finished.`,
      `${blocked.unresolved.length} of ${blocked.total} game${blocked.total === 1 ? "" : "s"} still unplayed:`,
      listed + rest,
      "",
      "Record the results in Rise OS, then run `/advance` again. A commissioner can move on anyway with `force:true`.",
    ].join("\n");

    // Nothing moved: the week is the whole answer.
    if (steps.length === 0) return say(message);

    // Some weeks moved before this one blocked — keep them, then say why we
    // stopped short.
    notes.push(
      `Stopped before ${point.label}: ${blocked.unresolved.length} of ${blocked.total} games still unplayed. Record them, then \`/advance\` again.`
    );
  }

  if (steps.length === 0) {
    if (bracketBlock) return say(bracketBlock);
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
      weeks: steps.length,
    },
  };

  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: current,
    settings,
  });
  if (!applied.ok) return say(applied.error);

  // Keep the move in the advance log for `/advance-audit`. The state has
  // already moved, so a failed log write is logged and never blocks the reply.
  const logged = await recordAdvance({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    seasonNumber: dynasty.season_number,
    fromPhase: dynasty.phase,
    fromWeek: dynasty.week,
    toPhase: applied.value.phase,
    toWeek: applied.value.week,
    weeksAdvanced: steps.length,
    forced: force,
    blockedLabel: blocked ? blocked.point.label : null,
    blockedUnplayed: blocked ? blocked.unresolved.length : null,
    notes: [...steps.map((step) => step.note), ...notes],
    byDiscordId: ctx.discordUserId,
    byName: ctx.resolvedUsers[ctx.discordUserId]?.username ?? null,
  });
  if (!logged.ok) console.error("[advance] audit log failed:", logged.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "season.advance",
    summary: `Advanced from ${dynastyStateLabel(dynasty)} to ${dynastyStateLabel(applied.value)}`,
    details: {
      from: dynastyStateOf(dynasty),
      to: dynastyStateOf(applied.value),
      weeks: steps.length,
      forced: force,
    },
    actorDiscordId: ctx.discordUserId,
    actorName: ctx.resolvedUsers[ctx.discordUserId]?.username ?? null,
  });

  const moved = steps.length;
  const lines = [
    `**${dynasty.name}** — ${moved === 1 ? "Week advanced" : `${moved} weeks advanced`}`,
    `**Now** — ${dynastyStateLabel(applied.value)}`,
    "",
    ...steps.map((step) => `• ${step.note}`),
  ];

  if (notes.length > 0) lines.push("", ...notes.map((note) => `• ${note}`));
  if (bracketBlock) lines.push("", bracketBlock);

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
    if (moved < requested && blocked === null) {
      lines.push(
        "",
        `Asked for ${requested} weeks; the calendar stopped after ${moved}.`
      );
    }
  }

  const roleId = readDiscordRoleId(applied.value.settings);
  const content = lines.join("\n");
  await announceDynastyEvent(applied.value, "advance", content);
  return announce(roleId ? `<@&${roleId}>\n${content}` : content);
});
