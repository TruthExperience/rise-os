// src/lib/sportsboss/standings-tools.ts
//
// Pure standings maths for SportsBoss team-sport leagues. Results come from
// rise_os.games (same rules as the Discord /standings command: a game counts
// when it has a played date or any score; win = 1, tie = 0.5 for win pct).
//
// Overall order: win pct, then point difference, then points scored, then name.
// Conference games are the games between two teams whose dynasty team row has
// the same conference; a team with no conference has no conference games.

export interface StandingsTeamInput {
  id: string;
  name: string;
  abbreviation: string | null;
  logoUrl: string | null;
  emoji: string | null;
  conference: string | null;
  division: string | null;
}

export interface StandingsGameInput {
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  played: boolean;
}

export interface StandingsRow extends StandingsTeamInput {
  games: number;
  wins: number;
  losses: number;
  ties: number;
  winPct: number;
  pointsFor: number;
  pointsAgainst: number;
  pointDiff: number;
  conferenceGames: number;
  conferenceWins: number;
  conferenceLosses: number;
  conferenceTies: number;
  conferenceWinPct: number;
}

function winPctOf(wins: number, ties: number, games: number): number {
  return games > 0 ? (wins + ties / 2) / games : 0;
}

function keyOf(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

/** Builds one sorted standings row per team, including teams with no games. */
export function buildStandings(
  teams: StandingsTeamInput[],
  games: StandingsGameInput[]
): { rows: StandingsRow[]; conferences: string[] } {
  const rows = new Map<string, StandingsRow>();
  for (const team of teams) {
    rows.set(team.id, {
      ...team,
      games: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      winPct: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      pointDiff: 0,
      conferenceGames: 0,
      conferenceWins: 0,
      conferenceLosses: 0,
      conferenceTies: 0,
      conferenceWinPct: 0,
    });
  }

  for (const game of games) {
    if (!game.played) continue;
    const home = rows.get(game.homeTeamId) ?? null;
    const away = rows.get(game.awayTeamId) ?? null;
    if (!home && !away) continue;

    const homeConf = keyOf(home?.conference);
    const awayConf = keyOf(away?.conference);
    const isConferenceGame = !!homeConf && !!awayConf && homeConf === awayConf;

    const sides: { row: StandingsRow | null; scored: number; allowed: number }[] = [
      { row: home, scored: game.homeScore, allowed: game.awayScore },
      { row: away, scored: game.awayScore, allowed: game.homeScore },
    ];

    for (const side of sides) {
      const row = side.row;
      if (!row) continue;
      row.games += 1;
      row.pointsFor += side.scored;
      row.pointsAgainst += side.allowed;

      let result: 'win' | 'loss' | 'tie';
      if (side.scored > side.allowed) {
        row.wins += 1;
        result = 'win';
      } else if (side.scored < side.allowed) {
        row.losses += 1;
        result = 'loss';
      } else {
        row.ties += 1;
        result = 'tie';
      }

      if (isConferenceGame) {
        row.conferenceGames += 1;
        if (result === 'win') row.conferenceWins += 1;
        else if (result === 'loss') row.conferenceLosses += 1;
        else row.conferenceTies += 1;
      }
    }
  }

  const list = Array.from(rows.values()).map((row) => ({
    ...row,
    winPct: winPctOf(row.wins, row.ties, row.games),
    pointDiff: row.pointsFor - row.pointsAgainst,
    conferenceWinPct: winPctOf(row.conferenceWins, row.conferenceTies, row.conferenceGames),
  }));

  list.sort(
    (a, b) =>
      b.winPct - a.winPct ||
      b.pointDiff - a.pointDiff ||
      b.pointsFor - a.pointsFor ||
      a.name.localeCompare(b.name)
  );

  const seen = new Set<string>();
  const conferences: string[] = [];
  for (const row of list) {
    const name = (row.conference ?? '').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    conferences.push(name);
  }
  conferences.sort((a, b) => a.localeCompare(b));

  return { rows: list, conferences };
}

/** Conference view order: conference win pct, then overall win pct, then name. */
export function sortConferenceRows(rows: StandingsRow[]): StandingsRow[] {
  return [...rows].sort(
    (a, b) =>
      b.conferenceWinPct - a.conferenceWinPct ||
      b.winPct - a.winPct ||
      a.name.localeCompare(b.name)
  );
}

/** `1.000` for a win percentage, or `—` for a team that has not played. */
export function formatWinPct(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '.000';
  return value.toFixed(3).replace(/^0/, '');
}
