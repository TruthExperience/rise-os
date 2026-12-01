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
  parseTeamNames,
} from "@/lib/dynasty/store";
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
  bracketRound,
  calendarWeekFor,
  isResolved,
  labelForWeek,
  listFranchises,
  listWeekLabels,
  openPlayoffRound,
  playoffCalendarWeeks,
  readStandings,
  readWeekGames,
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
  const [teamsResult, coachesResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);

  const teams = teamsResult.value;
  const coaches = coachesResult.value;

  const field = readPlayoffField(dynasty);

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
  if (names.length > 64) {
    return say("That's more teams than a bracket holds — name at most 64.");
  }

  const franchises = await listFranchises(dynasty.league_id);
  if (!franchises.ok) return say(franchises.error);

  // A full name always wins over an abbreviation.
  const byKey = new Map<string, FranchiseRef>();
  for (const franchise of franchises.value) {
    byKey.set(franchise.name.toLowerCase(), franchise);
  }
  for (const franchise of franchises.value) {
    const abbr = franchise.abbreviation?.trim().toLowerCase();
    if (abbr && !byKey.has(abbr)) byKey.set(abbr, franchise);
  }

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

// ─── The playoff field ──────────────────────────────────────────────────

interface PlayoffFieldEntry {
  id: string;
  name: string;
}

/**
 * The field a commissioner named by hand, in seed order, or null when the
 * bracket should seed itself from the standings.
 */
function readPlayoffField(dynasty: Dynasty): PlayoffFieldEntry[] | null {
  const raw = dynasty.settings?.playoff_field;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;

  const stored = raw as Record<string, unknown>;
  const season = typeof stored.season_number === "number" ? stored.season_number : null;

  // A field belongs to the season it was named for. One carried over from last
  // season is ignored — and stops being advertised by `/season status` — so the
  // next bracket seeds from the next season's results or gets its own field.
  if (season === null || season !== dynasty.season_number) return null;

  const teams = Array.isArray(stored.teams) ? stored.teams : [];
  const entries: PlayoffFieldEntry[] = [];
  for (const item of teams) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id : null;
    const name = typeof record.name === "string" ? record.name : null;
    if (id && name) entries.push({ id, name });
  }

  return entries.length >= 2 ? entries : null;
}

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
 * Round one comes from the standings; later rounds come from the previous
 * round's winners, reseeded by where they finished the regular season. Nothing
 * is invented: a round with no results behind it produces a note, not fixtures,
 * so a league that records results outside Rise OS still advances.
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

  const manual = readPlayoffField(dynasty);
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

  // The draw is fixed from the seeds; survivors come from the recorded results,
  // round by round. Nothing is reseeded, so a 5 that beats the 12 goes to the 4.
  const results = new Map<number, RoundResult[]>();
  for (let earlier = 1; earlier < round; earlier += 1) {
    const earlierWeek = weeks[earlier - 1] ?? config.lastWeek + earlier;
    const played = await readWeekGames(dynasty.league_id, earlierWeek);
    if (!played.ok) return played;

    results.set(
      earlier,
      played.value.map((game) => {
        const winner = winnerOf(game);
        return {
          homeId: game.homeTeamId,
          awayId: game.awayTeamId,
          winnerId:
            winner === "home"
              ? game.homeTeamId
              : winner === "away"
                ? game.awayTeamId
                : null,
        };
      })
    );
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
    games,
  });
  if (!opened.ok) return opened;

  const parts = [
    `**${label}** — ${games.length} game${games.length === 1 ? "" : "s"} on the calendar`,
  ];
  if (opened.value.existing > 0) parts.push(`${opened.value.existing} already there`);
  if (byes.length > 0) parts.push(`bye: ${byes.join(", ")}`);
  parts.push(`seeded from ${seedSource}`);
  return { ok: true, note: parts.join(" · ") };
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
      const fixtures = await readWeekGames(dynasty.league_id, point.week);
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

  return announce(lines.join("\n"));
});
