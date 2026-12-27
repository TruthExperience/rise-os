// src/lib/dynasty/schedule.ts
//
// The dynasty's schedule, read from the league's own fixtures.
//
// rise_os.games holds the matchups (week, home/away franchise, scores,
// played_at) and rise_os.week_labels holds the calendar's names — the same rows
// the Rise OS app renders. This module maps the dynasty's state machine onto
// that calendar rather than keeping a second copy of it:
//
//   preseason          -> the league's Week 0 (CFB plays one)
//   regular week n     -> calendar week n
//   postseason round r -> the r-th playoff week in week_labels ("Playoffs -
//                         First Round" = 17 for a CFB calendar), falling back to
//                         lastWeek + r for a league whose labels don't fit
//
// Everything else here is derived from results: standings from the regular
// season's games, seeds from the standings, and each playoff round's matchups
// from the seeds (round 1) or from the previous round's winners (after that).
// The pairings are written back into rise_os.games, so the app shows the
// bracket the bot is running and an unplayed playoff game blocks `/advance`
// exactly like a regular-season one.
//
// Two things this deliberately does *not* do:
//
//   - It never invents results. A game counts as resolved when it has a
//     played_at or any score; anything else is unplayed.
//   - It reseeds nothing. The draw is fixed once the seeds are known (see
//     bracketRound), and every later round's survivors are read back from the
//     results, so the bot runs the game's bracket rather than a running
//     re-ranking of whoever is left.
//
// Seasons: the regular season's fixtures belong to the app, which imports them
// without a season_id, so those reads scope by league and week. Post-season
// fixtures are the bot's own and are written against the league's
// rise_os.seasons row for the season that opened them, so week 17 of one season
// can't be read as week 17 of the next.

import { createAdminClient } from "@/lib/supabase/server";
import { getGameTitle } from "@/lib/games/titles";
import type { Result } from "./store";
import type { SeasonConfig } from "./season";
import type { DynastyState, PlayoffFieldEntry } from "./types";

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

function failed(what: string, error: { message?: string } | null) {
  console.error(`[dynasty] ${what} failed:`, error);
  return {
    ok: false as const,
    error: `Couldn't read the league schedule (${error?.message ?? "unknown database error"}). Try again; if it keeps failing, this is a permissions or connection problem, not an empty calendar.`,
  };
}

// ─── Calendar labels ────────────────────────────────────────────────────

export interface WeekLabel {
  week: number;
  label: string;
}

/** rise_os.week_labels, ordered by week. */
export async function listWeekLabels(): Promise<Result<WeekLabel[]>> {
  const { data, error } = await db()
    .from("week_labels")
    .select("week, label")
    .order("week", { ascending: true });
  if (error) return failed("calendar labels", error);
  return { ok: true, value: (data ?? []) as WeekLabel[] };
}

export function labelForWeek(labels: WeekLabel[], week: number): string {
  return labels.find((entry) => entry.week === week)?.label ?? `Week ${week}`;
}

/**
 * The calendar weeks the post-season rounds land on.
 *
 * Labels that name a playoff round, plus the championship that follows them,
 * limited to weeks *after* this season's regular season so a CFB-shaped global
 * calendar can't collide with an 18-week Madden season. Where the labels can't
 * supply a round, the weeks simply continue from the previous one.
 */
export function playoffCalendarWeeks(
  labels: WeekLabel[],
  config: SeasonConfig
): number[] {
  const rounds = config.playoffRounds;
  if (rounds <= 0) return [];

  const after = labels.filter((entry) => entry.week > config.lastWeek);
  const playoffs = after
    .filter((entry) => /playoff/i.test(entry.label))
    .sort((a, b) => a.week - b.week)
    .map((entry) => entry.week);
  const lastPlayoff = playoffs.length > 0 ? playoffs[playoffs.length - 1] : config.lastWeek;

  const finalWeek =
    after
      .filter(
        (entry) =>
          /championship|final/i.test(entry.label) &&
          !/conference/i.test(entry.label) &&
          entry.week > lastPlayoff
      )
      .sort((a, b) => a.week - b.week)[0]?.week ?? null;

  // When the calendar names more playoff weeks than the bracket needs — a bowl
  // week that also carries the first round, say — take the ones immediately
  // before the championship, so no round is skipped and the final still follows
  // its semifinal.
  const needed = Math.max(rounds - 1, 0);
  const roundWeeks =
    playoffs.length > needed ? playoffs.slice(playoffs.length - needed) : playoffs;

  const weeks: number[] = [];
  for (let round = 0; round < rounds; round += 1) {
    const isFinal = round === rounds - 1;
    if (isFinal && finalWeek !== null) {
      weeks.push(finalWeek);
    } else if (roundWeeks[round] !== undefined) {
      weeks.push(roundWeeks[round]);
    } else {
      weeks.push((weeks[round - 1] ?? lastPlayoff) + 1);
    }
  }

  // A championship label that lands before the rounds it should follow is
  // ignored above, which can leave the list out of order; sort it so a round's
  // week is never earlier than the one before it.
  return weeks
    .map((week, index) => (index === 0 ? week : Math.max(week, weeks[index - 1] + 1)))
    .sort((a, b) => a - b);
}

/**
 * The calendar weeks that carry bowls but no bracket round.
 *
 * Bowls run through the post-season — the quarterfinals and semifinals are bowl
 * games themselves — so this is not "the week before the playoffs". It is the
 * weeks a bowl label names that no round lands on: CFB's week 16 is one, which
 * is why it would otherwise be a week nobody ever shows. `/week` reads these to
 * put the bowl card up without touching the bracket.
 */
export function bowlCalendarWeeks(labels: WeekLabel[], config: SeasonConfig): number[] {
  const rounds = new Set(playoffCalendarWeeks(labels, config));
  return labels
    .filter((entry) => entry.week > config.lastWeek)
    .filter((entry) => /bowl/i.test(entry.label))
    .map((entry) => entry.week)
    .filter((week) => !rounds.has(week))
    .sort((a, b) => a - b);
}

/**
 * The bowls the game's own calendar lists for a post-season week.
 *
 * Rise OS records a matchup and a week, never a bowl, so this is as close to what
 * the game shows as the data supports: the bowl week's lineup for the bowl week,
 * and the bowls that host each round after it. Empty where the title lists none —
 * round one is played on campus and the final is its own game — and for a title
 * with no bowl list at all.
 */
export function gameBowlsForWeek(
  gameTitle: string | null,
  config: SeasonConfig,
  labels: WeekLabel[],
  week: number
): string[] {
  const catalogue = getGameTitle(gameTitle)?.season.bowls;
  if (!catalogue) return [];
  if (bowlCalendarWeeks(labels, config).includes(week)) return catalogue.bowlWeek;

  const index = playoffCalendarWeeks(labels, config).indexOf(week);
  return index >= 0 ? (catalogue.rounds[index] ?? []) : [];
}

export interface WeekPoint {
  week: number;
  label: string;
}

/**
 * The calendar week the dynasty is currently playing, and what it's called.
 *
 * Null in the preseason, in setup and in the off-season: those phases have no
 * week, which is exactly why the preseason is not "Week 0" — Week 0 is a real
 * slate that opens when the preseason closes.
 */
export function calendarWeekFor(
  state: DynastyState,
  config: SeasonConfig,
  labels: WeekLabel[]
): WeekPoint | null {
  if (state.phase === "regular") {
    return { week: state.week, label: labelForWeek(labels, state.week) };
  }
  if (state.phase === "postseason") {
    const weeks = playoffCalendarWeeks(labels, config);
    const week = weeks[state.week - 1] ?? config.lastWeek + state.week;
    return { week, label: labelForWeek(labels, week) };
  }
  return null;
}

// ─── Seasons ────────────────────────────────────────────────────────────

/**
 * The `rise_os.seasons` row for one of this league's seasons, or null when the
 * app has never recorded one. `games.season_id` points here.
 */
export async function findSeasonId(
  leagueId: string,
  seasonNumber: number
): Promise<Result<string | null>> {
  const { data, error } = await db()
    .from("seasons")
    .select("id")
    .eq("league_id", leagueId)
    .eq("season_number", seasonNumber)
    .order("created_at", { ascending: true })
    .limit(1);

  if (error) return failed("season", error);
  return { ok: true, value: ((data ?? []) as { id: string }[])[0]?.id ?? null };
}

/**
 * The same row, created when the league has none — a dynasty opened straight from
 * Discord may never have had one written by the app.
 */
export async function ensureSeasonId(
  leagueId: string,
  seasonNumber: number
): Promise<Result<string>> {
  const found = await findSeasonId(leagueId, seasonNumber);
  if (!found.ok) return found;
  if (found.value !== null) return { ok: true, value: found.value };

  const { data, error } = await db()
    .from("seasons")
    .insert({
      league_id: leagueId,
      season_number: seasonNumber,
      name: `Season ${seasonNumber}`,
      status: "active",
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[dynasty] season insert failed:", error);
    return {
      ok: false,
      error: `Couldn't open Season ${seasonNumber} for the league (${error?.message ?? "no row returned"}). The bracket needs that season row before it can write fixtures.`,
    };
  }

  return { ok: true, value: (data as { id: string }).id };
}

// ─── Fixtures ───────────────────────────────────────────────────────────

interface GameRow {
  id: string;
  week: number;
  home_franchise_id: string;
  away_franchise_id: string;
  home_score: number;
  away_score: number;
  played_at: string | null;
}

export interface ScheduleGame {
  id: string;
  week: number;
  homeTeamId: string;
  awayTeamId: string;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  playedAt: string | null;
}

/**
 * A game is resolved when somebody recorded it: a played_at date, or any score.
 * rise_os.games stores scores as NOT NULL, so an unplayed fixture is the one
 * still sitting at 0–0 with no date — the same signal the app's schedule uses.
 */
export function isResolved(game: ScheduleGame): boolean {
  return game.playedAt !== null || game.homeScore > 0 || game.awayScore > 0;
}

/** "27–24" for a played game, "not played" otherwise. */
export function scoreLine(game: ScheduleGame): string {
  return isResolved(game) ? `${game.homeScore}–${game.awayScore}` : "not played";
}

/** Which side won, or null for a game nobody has won yet (including a tie). */
export function winnerOf(game: ScheduleGame): "home" | "away" | null {
  if (!isResolved(game)) return null;
  if (game.homeScore > game.awayScore) return "home";
  if (game.awayScore > game.homeScore) return "away";
  return null;
}

function nameMap(rows: { id: string; name: string | null; abbreviation: string | null }[]) {
  return new Map(
    rows.map((row) => [
      row.id,
      (row.name ?? "").trim() || row.abbreviation || "Unknown team",
    ])
  );
}

/** One calendar week's fixtures, with team names resolved. */
export async function readWeekGames(
  leagueId: string,
  week: number,
  seasonId?: string
): Promise<Result<ScheduleGame[]>> {
  return readGamesForWeeks(leagueId, [week], seasonId);
}

/**
 * A calendar week's fixtures for whichever phase owns them.
 *
 * Regular-season games belong to the app, so they're read by league and week.
 * Post-season weeks are the bot's own and read for this season alone, so last
 * season's first round can't answer for this one. A season with no row yet has no
 * post-season fixtures of its own, so the week is empty rather than somebody
 * else's.
 */
export async function readSeasonWeek(
  leagueId: string,
  seasonNumber: number,
  phase: DynastyState["phase"],
  week: number
): Promise<Result<ScheduleGame[]>> {
  if (phase !== "postseason") return readWeekGames(leagueId, week);

  const season = await findSeasonId(leagueId, seasonNumber);
  if (!season.ok) return season;
  if (season.value === null) return { ok: true, value: [] };

  return readWeekGames(leagueId, week, season.value);
}

/**
 * Fixtures for one or more calendar weeks, with team names resolved — the whole
 * post-season's rounds arrive in one read instead of one per round. Pass
 * `seasonId` to read one season's fixtures only.
 */
export async function readGamesForWeeks(
  leagueId: string,
  weeks: number[],
  seasonId?: string
): Promise<Result<ScheduleGame[]>> {
  if (weeks.length === 0) return { ok: true, value: [] };

  let query = db()
    .from("games")
    .select("id, week, home_franchise_id, away_franchise_id, home_score, away_score, played_at")
    .eq("league_id", leagueId)
    .in("week", weeks);

  if (seasonId) query = query.eq("season_id", seasonId);

  const { data, error } = await query
    .order("week", { ascending: true })
    .order("home_franchise_id", { ascending: true });

  if (error) return failed("week fixtures", error);
  const rows = (data ?? []) as GameRow[];
  if (rows.length === 0) return { ok: true, value: [] };

  const ids = Array.from(
    new Set(rows.flatMap((row) => [row.home_franchise_id, row.away_franchise_id]))
  );
  const { data: teams, error: teamError } = await db()
    .from("franchises")
    .select("id, name, abbreviation")
    .in("id", ids);
  if (teamError) return failed("franchise names", teamError);

  const names = nameMap(
    (teams ?? []) as { id: string; name: string | null; abbreviation: string | null }[]
  );

  return {
    ok: true,
    value: rows.map((row) => ({
      id: row.id,
      week: row.week,
      homeTeamId: row.home_franchise_id,
      awayTeamId: row.away_franchise_id,
      homeName: names.get(row.home_franchise_id) ?? "Unknown team",
      awayName: names.get(row.away_franchise_id) ?? "Unknown team",
      homeScore: row.home_score,
      awayScore: row.away_score,
      playedAt: row.played_at,
    })),
  };
}

/**
 * Every fixture one franchise plays in the league, across all calendar weeks
 * (regular season and post-season), ordered by week. Used by
 * /weekly-ops team-season.
 */
export async function readTeamSchedule(
  leagueId: string,
  franchiseId: string
): Promise<Result<ScheduleGame[]>> {
  const { data, error } = await db()
    .from("games")
    .select("id, week, home_franchise_id, away_franchise_id, home_score, away_score, played_at")
    .eq("league_id", leagueId)
    .or(`home_franchise_id.eq.${franchiseId},away_franchise_id.eq.${franchiseId}`)
    .order("week", { ascending: true })
    .order("home_franchise_id", { ascending: true });

  if (error) return failed("team schedule", error);
  const rows = (data ?? []) as GameRow[];
  if (rows.length === 0) return { ok: true, value: [] };

  const ids = Array.from(
    new Set(rows.flatMap((row) => [row.home_franchise_id, row.away_franchise_id]))
  );
  const { data: teams, error: teamError } = await db()
    .from("franchises")
    .select("id, name, abbreviation")
    .in("id", ids);
  if (teamError) return failed("franchise names", teamError);

  const names = nameMap(
    (teams ?? []) as { id: string; name: string | null; abbreviation: string | null }[]
  );

  return {
    ok: true,
    value: rows.map((row) => ({
      id: row.id,
      week: row.week,
      homeTeamId: row.home_franchise_id,
      awayTeamId: row.away_franchise_id,
      homeName: names.get(row.home_franchise_id) ?? "Unknown team",
      awayName: names.get(row.away_franchise_id) ?? "Unknown team",
      homeScore: row.home_score,
      awayScore: row.away_score,
      playedAt: row.played_at,
    })),
  };
}

/**
 * What is on record right now for a set of fixtures, by id.
 *
 * A planned score is checked against this before it is written: a result
 * recorded after the preview is the newer decision, and a plan must report it
 * rather than put its own reading over it.
 */
export async function readRecordedResults(
  leagueId: string,
  ids: string[]
): Promise<Result<Map<string, { homeScore: number; awayScore: number; playedAt: string | null }>>> {
  if (ids.length === 0) return { ok: true, value: new Map() };

  const { data, error } = await db()
    .from("games")
    .select("id, home_score, away_score, played_at")
    .eq("league_id", leagueId)
    .in("id", ids);
  if (error) return failed("recorded results", error);

  const results = new Map<
    string,
    { homeScore: number; awayScore: number; playedAt: string | null }
  >();
  for (const row of (data ?? []) as {
    id: string;
    home_score: number;
    away_score: number;
    played_at: string | null;
  }[]) {
    results.set(row.id, {
      homeScore: row.home_score,
      awayScore: row.away_score,
      playedAt: row.played_at,
    });
  }
  return { ok: true, value: results };
}

export interface FranchiseRef {
  id: string;
  name: string;
  abbreviation: string | null;
}

/** The league's franchises, for resolving team names to the ids games point at. */
export async function listFranchises(leagueId: string): Promise<Result<FranchiseRef[]>> {
  const { data, error } = await db()
    .from("franchises")
    .select("id, name, abbreviation")
    .eq("league_id", leagueId)
    .order("name", { ascending: true });
  if (error) return failed("franchise list", error);
  return {
    ok: true,
    value: ((data ?? []) as { id: string; name: string | null; abbreviation: string | null }[])
      .filter((row) => !!row.name && row.name.trim() !== "")
      .map((row) => ({ id: row.id, name: row.name!.trim(), abbreviation: row.abbreviation })),
  };
}

/**
 * Franchises keyed by lowercased name and abbreviation, for turning the names a
 * commissioner types into the ids games point at. A full name always wins over
 * an abbreviation.
 */
export function indexFranchises(franchises: FranchiseRef[]): Map<string, FranchiseRef> {
  const byKey = new Map<string, FranchiseRef>();
  for (const franchise of franchises) {
    byKey.set(franchise.name.toLowerCase(), franchise);
  }
  for (const franchise of franchises) {
    const abbr = franchise.abbreviation?.trim().toLowerCase();
    if (abbr && !byKey.has(abbr)) byKey.set(abbr, franchise);
  }
  return byKey;
}

/**
 * A placeholder opponent rather than a school.
 *
 * CFB schedules FCS teams, and the game reuses a handful of names for them (FCS
 * East, FCS Southeast, FCS West…), so the same one is the opponent in several
 * different games in the same week. Every other school plays once a week; these
 * are the exception, and the only one.
 */
export function isPlaceholderTeam(name: string): boolean {
  return /^fcs(\s|$)/i.test(name.trim());
}

// ─── Standings ──────────────────────────────────────────────────────────

export interface TeamRecord {
  franchiseId: string;
  name: string;
  games: number;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  /** Wins plus half a tie, over games played. */
  winPct: number;
}

const PAGE = 1000;

/**
 * Standings from the results on record, counting only games through
 * `throughWeek` (the last regular-season week, so playoff games never leak in).
 *
 * Ranking is the plain thing the fixtures support: win percentage, then point
 * difference, then points scored, then name — a stable order, so seeds don't
 * shuffle between two runs on the same data.
 */
export async function readStandings(
  leagueId: string,
  throughWeek: number
): Promise<Result<TeamRecord[]>> {
  const rows: GameRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from("games")
      .select("id, week, home_franchise_id, away_franchise_id, home_score, away_score, played_at")
      .eq("league_id", leagueId)
      .gte("week", 0)
      .lte("week", throughWeek)
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);

    if (error) return failed("season results", error);
    const page = (data ?? []) as GameRow[];
    rows.push(...page);
    if (page.length < PAGE) break;
  }

  const { data: teams, error: teamError } = await db()
    .from("franchises")
    .select("id, name, abbreviation")
    .eq("league_id", leagueId);
  if (teamError) return failed("franchise names", teamError);
  const names = nameMap(
    (teams ?? []) as { id: string; name: string | null; abbreviation: string | null }[]
  );

  const records = new Map<string, TeamRecord>();
  for (const row of rows) {
    const game = {
      id: row.id,
      week: row.week,
      homeTeamId: row.home_franchise_id,
      awayTeamId: row.away_franchise_id,
      homeName: "",
      awayName: "",
      homeScore: row.home_score,
      awayScore: row.away_score,
      playedAt: row.played_at,
    };
    if (!isResolved(game)) continue;

    for (const [teamId, scored, allowed] of [
      [row.home_franchise_id, row.home_score, row.away_score],
      [row.away_franchise_id, row.away_score, row.home_score],
    ] as [string, number, number][]) {
      const record =
        records.get(teamId) ??
        ({
          franchiseId: teamId,
          name: names.get(teamId) ?? "Unknown team",
          games: 0,
          wins: 0,
          losses: 0,
          ties: 0,
          pointsFor: 0,
          pointsAgainst: 0,
          winPct: 0,
        } satisfies TeamRecord);

      record.games += 1;
      record.pointsFor += scored;
      record.pointsAgainst += allowed;
      if (scored > allowed) record.wins += 1;
      else if (scored < allowed) record.losses += 1;
      else record.ties += 1;
      records.set(teamId, record);
    }
  }

  const value = Array.from(records.values()).map((record) => ({
    ...record,
    winPct: (record.wins + record.ties / 2) / record.games,
  }));

  value.sort(
    (a, b) =>
      b.winPct - a.winPct ||
      b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst) ||
      b.pointsFor - a.pointsFor ||
      a.name.localeCompare(b.name)
  );

  return { ok: true, value };
}

/** The top `count` teams, best first. */
export function seedTeams(records: TeamRecord[], count: number): TeamRecord[] {
  return records.slice(0, Math.max(count, 0));
}

/**
 * Seeds that haven't played enough of the season for the standings to mean
 * anything: the ones the bracket rule refuses to seed from. Pure, and exported
 * so the rule can be checked against real records without a database.
 */
export function seedsShortOfSample(seeds: TeamRecord[], floor: number): TeamRecord[] {
  return seeds.filter((seed) => seed.games < floor);
}

// ─── Bracket ────────────────────────────────────────────────────────────

/** A team on one line of the bracket — the same shape as a hand-set field. */
export type BracketSide = PlayoffFieldEntry;

/** A game recorded in a post-season round: who played, and who won (null = level). */
export interface RoundResult {
  homeId: string;
  awayId: string;
  winnerId: string | null;
}

/**
 * Standard bracket seeding order for `slots` lines: [1, 16, 8, 9, 4, 13, 5, 12,
 * 2, 15, 7, 10, 3, 14, 6, 11]. The 1 seed's half cannot meet the 2 seed's before
 * the final, which is the whole point of a fixed draw.
 */
export function seedOrder(slots: number): number[] {
  let order = [1, 2];
  while (order.length < slots) {
    const size = order.length * 2;
    const next: number[] = [];
    for (const seed of order) {
      next.push(seed, size + 1 - seed);
    }
    order = next;
  }
  return order;
}

/**
 * One post-season round's matchups, in bracket order.
 *
 * The draw is fixed once the seeds are known: round one pairs the lines of
 * `seedOrder`, and every later round is the winner of one line against the
 * winner of the next. So a 5 seed that beats the 12 travels to the 4 — it is not
 * handed the 1 seed for having been the lowest seed left. A line with no team in
 * it is a bye (a 12-team field in a 16-line bracket), and a line whose result is
 * missing stays null so the caller reports it instead of guessing.
 *
 * Survivors come from the recorded results, round by round; nothing is reseeded.
 */
export function bracketRound(input: {
  seeds: BracketSide[];
  rounds: number;
  /** 1-based round to return matchups for. */
  round: number;
  /** Recorded games, keyed by 1-based round number. */
  results: Map<number, RoundResult[]>;
}): {
  matchups: { home: BracketSide | null; away: BracketSide | null }[];
  byes: BracketSide[];
} {
  const order = seedOrder(2 ** Math.max(input.rounds, 1));
  const byes: BracketSide[] = [];
  const target = Math.max(input.round, 1);

  let positions: (BracketSide | null)[] = order.map(
    (seed) => input.seeds[seed - 1] ?? null
  );

  for (let round = 1; round <= target; round += 1) {
    const matchups: { home: BracketSide | null; away: BracketSide | null }[] = [];
    const next: (BracketSide | null)[] = [];

    for (let index = 0; index < positions.length; index += 2) {
      const home = positions[index] ?? null;
      const away = positions[index + 1] ?? null;
      matchups.push({ home, away });

      // No game on this line: either both halves are empty, or one team draws a
      // bye into the next round.
      if (home === null || away === null) {
        const survivor = home ?? away;
        next.push(survivor);
        if (survivor !== null && round === 1) byes.push(survivor);
        continue;
      }

      const homeId = home.id;
      const awayId = away.id;
      const recorded = input.results.get(round) ?? [];
      const game = recorded.find(
        (result) =>
          (result.homeId === homeId && result.awayId === awayId) ||
          (result.homeId === awayId && result.awayId === homeId)
      );

      next.push(
        game && game.winnerId ? (game.winnerId === homeId ? home : away) : null
      );
    }

    if (round === target) return { matchups, byes };
    positions = next;
  }

  return { matchups: [], byes };
}

// ─── Writing a round back to the calendar ───────────────────────────────

export interface RoundGameInput {
  homeTeamId: string;
  awayTeamId: string;
}
/**
 * Writes a week's fixtures.
 *
 * A pairing already on the calendar, in either home/away order, is skipped and
 * counted as `existing`. A game that would give a team a second fixture that
 * week is skipped into `skipped`: one team can only play one game a week, so a
 * doubled team would leave a game nobody can play and `/advance` would wait on
 * it forever. That covers a picture naming the same team twice as well as a
 * pairing that collides with one already recorded.
 *
 * `repeatableTeamIds` are the teams the one-game-a-week rule doesn't apply to —
 * the FCS placeholders, which the game itself schedules more than once a week.
 *
 * `seasonId` is the season the rows belong to; the app's own regular-season
 * imports carry none, so a regular week isn't duplicated once per season.
 */
/** What writing one week's fixtures did — or, on a dry run, would do. */
export interface FixtureWrite {
  inserted: number;
  /** Pairings already on the calendar, in either home/away order. */
  existing: number;
  /** Games dropped: they would have put a team in two games that week. */
  skipped: RoundGameInput[];
  /** The games this wrote, or on a dry run would write, in order. */
  added: RoundGameInput[];
}

async function insertFixtures(input: {
  leagueId: string;
  week: number;
  seasonId: string | null;
  games: RoundGameInput[];
  repeatableTeamIds?: string[];
  /**
   * Work out what this would do without doing it — a picture shows its import
   * before writing it, and the numbers it shows have to be the real ones, not a
   * second guess at what the calendar already holds.
   */
  dryRun?: boolean;
}): Promise<Result<FixtureWrite>> {
  if (input.games.length === 0) {
    return { ok: true, value: { inserted: 0, existing: 0, skipped: [], added: [] } };
  }

  let query = db()
    .from("games")
    .select("home_franchise_id, away_franchise_id")
    .eq("league_id", input.leagueId)
    .eq("week", input.week);
  if (input.seasonId) query = query.eq("season_id", input.seasonId);

  const { data, error } = await query;
  if (error) return failed("existing fixtures", error);

  // Pairings already on the calendar, and the teams already playing that week.
  const repeatable = new Set(input.repeatableTeamIds ?? []);
  const onCalendar = new Set<string>();
  const busy = new Set<string>();
  const occupy = (teamId: string) => {
    if (!repeatable.has(teamId)) busy.add(teamId);
  };
  for (const row of (data ?? []) as {
    home_franchise_id: string;
    away_franchise_id: string;
  }[]) {
    onCalendar.add(`${row.home_franchise_id}:${row.away_franchise_id}`);
    onCalendar.add(`${row.away_franchise_id}:${row.home_franchise_id}`);
    occupy(row.home_franchise_id);
    occupy(row.away_franchise_id);
  }

  let existing = 0;
  const skipped: RoundGameInput[] = [];
  const accepted: RoundGameInput[] = [];

  for (const game of input.games) {
    if (onCalendar.has(`${game.homeTeamId}:${game.awayTeamId}`)) {
      existing += 1;
      continue;
    }
    if (
      game.homeTeamId === game.awayTeamId ||
      busy.has(game.homeTeamId) ||
      busy.has(game.awayTeamId)
    ) {
      skipped.push(game);
      continue;
    }
    // Adding to `busy` as games are accepted is what stops a game the picture
    // printed twice from being written twice.
    occupy(game.homeTeamId);
    occupy(game.awayTeamId);
    accepted.push(game);
  }

  if (accepted.length === 0) {
    return { ok: true, value: { inserted: 0, existing, skipped, added: [] } };
  }
  // `inserted` is what *would* be written on a dry run: the same accepted list
  // the insert below would carry, so a preview can't disagree with the write.
  if (input.dryRun) {
    return { ok: true, value: { inserted: accepted.length, existing, skipped, added: accepted } };
  }

  const now = new Date().toISOString();
  const rows = accepted.map((game) => ({
    league_id: input.leagueId,
    season_id: input.seasonId,
    week: input.week,
    home_franchise_id: game.homeTeamId,
    away_franchise_id: game.awayTeamId,
    home_score: 0,
    away_score: 0,
    played_at: null,
    created_at: now,
    updated_at: now,
  }));

  const { error: insertError } = await db().from("games").insert(rows);
  if (insertError) {
    console.error("[dynasty] fixture insert failed:", insertError);
    return {
      ok: false,
      error: `Couldn't put the fixtures on the calendar: ${insertError.message}`,
    };
  }

  return { ok: true, value: { inserted: rows.length, existing, skipped, added: accepted } };
}

/**
 * Records a playoff round's matchups as real fixtures in the calendar, so the
 * app shows them and `/advance` refuses to close the round until they're
 * played. Re-running is safe: a pairing already on the calendar for that week
 * and season is skipped, in either home/away order.
 */
export async function openPlayoffRound(input: {
  leagueId: string;
  week: number;
  /** The season these fixtures belong to; every row is written against it. */
  seasonId: string;
  games: RoundGameInput[];
}): Promise<Result<FixtureWrite>> {
  return insertFixtures(input);
}

/** Adds fixtures to a regular-season week from the league's own schedule. */
export async function addWeekFixtures(input: {
  leagueId: string;
  week: number;
  games: RoundGameInput[];
  /** The FCS placeholders, which may appear more than once in a week. */
  repeatableTeamIds?: string[];
  /** Report what would be added without adding it. */
  dryRun?: boolean;
}): Promise<Result<FixtureWrite>> {
  return insertFixtures({ ...input, seasonId: null });
}

export interface ScoreInput {
  id: string;
  homeScore: number;
  awayScore: number;
}

/**
 * Records results the app hasn't recorded yet: each row by its own id, scoped to
 * the league, with `played_at` set the way the app sets it.
 *
 * The app also keeps wins and losses on the franchise rows, so those are
 * recomputed once at the end. A failed recompute is logged rather than undoing
 * results that are already saved — the bracket reads the games, not those
 * columns.
 */
export async function recordScores(
  leagueId: string,
  scores: ScoreInput[]
): Promise<Result<{ updated: number; recomputed: boolean }>> {
  const playedAt = new Date().toISOString();

  for (const score of scores) {
    const { error } = await db()
      .from("games")
      .update({
        home_score: score.homeScore,
        away_score: score.awayScore,
        played_at: playedAt,
        updated_at: playedAt,
      })
      .eq("id", score.id)
      .eq("league_id", leagueId);

    if (error) {
      console.error("[dynasty] score write failed:", error);
      return {
        ok: false,
        error: `Couldn't save every result (${error.message}). Check \`/week show\` and send the rest again.`,
      };
    }
  }

  const { error: recomputeError } = await db().rpc("recompute_franchise_records", {
    p_league_id: leagueId,
  });
  if (recomputeError) console.error("[dynasty] standings recompute failed:", recomputeError);

  return { ok: true, value: { updated: scores.length, recomputed: !recomputeError } };
}

/**
 * Deletes one season's playoff fixtures across the given weeks, for an
 * explicit bracket reset. Regular-season games carry no season_id, so they
 * are never touched.
 */
export async function clearPlayoffGames(input: {
  leagueId: string;
  seasonId: string;
  weeks: number[];
}): Promise<Result<{ deleted: number }>> {
  if (input.weeks.length === 0) return { ok: true, value: { deleted: 0 } };
  const { data, error } = await db()
    .from("games")
    .delete()
    .eq("league_id", input.leagueId)
    .eq("season_id", input.seasonId)
    .in("week", input.weeks)
    .select("id");
  if (error) return failed("playoff clear", error);
  return { ok: true, value: { deleted: (data ?? []).length } };
}

/**
 * One game in a calendar week between two franchises, in either home/away
 * order. Used by `/league report` and `/league result` so a typed pair of team
 * names lands on the real fixture instead of a second copy of it.
 */
export async function findWeekGame(input: {
  leagueId: string;
  week: number;
  teamAId: string;
  teamBId: string;
}): Promise<Result<ScheduleGame | null>> {
  const games = await readGamesForWeeks(input.leagueId, [input.week]);
  if (!games.ok) return games;
  const match = games.value.find(
    (game) =>
      (game.homeTeamId === input.teamAId && game.awayTeamId === input.teamBId) ||
      (game.homeTeamId === input.teamBId && game.awayTeamId === input.teamAId)
  );
  return { ok: true, value: match ?? null };
}

/**
 * Writes a final score onto one game, first result or correction, keeping the
 * original `played_at` when the game was already played, and recomputes the
 * franchise win/loss records.
 */
export async function setGameScore(input: {
  leagueId: string;
  gameId: string;
  homeScore: number;
  awayScore: number;
}): Promise<Result<{ updated: number; recomputed: boolean }>> {
  const { data: existing, error: readError } = await db()
    .from("games")
    .select("id, played_at")
    .eq("id", input.gameId)
    .eq("league_id", input.leagueId)
    .maybeSingle();
  if (readError) return failed("game read", readError);
  if (!existing) {
    return { ok: false, error: "That fixture is no longer on the calendar." };
  }

  const now = new Date().toISOString();
  const { error } = await db()
    .from("games")
    .update({
      home_score: input.homeScore,
      away_score: input.awayScore,
      played_at: (existing as { played_at: string | null }).played_at ?? now,
      updated_at: now,
    })
    .eq("id", input.gameId)
    .eq("league_id", input.leagueId);
  if (error) {
    console.error("[dynasty] final score write failed:", error);
    return { ok: false, error: `Couldn't save the final score (${error.message}).` };
  }

  const { error: recomputeError } = await db().rpc("recompute_franchise_records", {
    p_league_id: input.leagueId,
  });
  if (recomputeError) console.error("[dynasty] standings recompute failed:", recomputeError);

  return { ok: true, value: { updated: 1, recomputed: !recomputeError } };
}
