// src/lib/sportsboss/standings.ts
//
// SportsBoss Standings: season standings for a team-sport league, built from
// recorded results in rise_os.games (regular season weeks only, up to the
// game title's last regular-season week). Teams come from rise_os.franchises;
// conference, division and emoji come from the league's dynasty_teams rows when
// the dynasty exists and a team name matches.
//
// Racing leagues do not use this: PitBoss owns driver and constructor
// standings at /pitboss/standings.

import { createAdminClient } from '@/lib/supabase/server'
import { isSimRacing } from '@/lib/games/titles'
import { getDynasty, listTeams } from '@/lib/dynasty/store'
import { seasonConfig } from '@/lib/dynasty/season'
import { dynastyStateLabel, type DynastyPhase } from '@/lib/dynasty/types'
import { listAccessibleLeagues, type GovernanceActor, type LeagueHeader } from './data'
import {
  buildStandings,
  type StandingsRow,
  type StandingsGameInput,
  type StandingsTeamInput,
} from './standings-tools'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

function pb() {
  return (createAdminClient() as any).schema('pitboss')
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

export interface LeagueStandings {
  league: LeagueHeader
  dynasty: {
    id: string
    name: string
    season_number: number
    week: number
    phase: DynastyPhase
    state_label: string
  } | null
  rows: StandingsRow[]
  conferences: string[]
  gamesPlayed: number
  gamesScheduled: number
  throughWeek: number | null
  viewer: { can_manage: boolean }
}

async function teamLeagueContext(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<{ league: LeagueHeader; canManage: boolean }>> {
  const accessible = await listAccessibleLeagues(actor)
  const league = accessible.find((l) => l.id === leagueId)
  if (!league) {
    return {
      ok: false,
      status: 403,
      error: 'You do not have access to this league in SportsBoss.',
    }
  }
  if (isSimRacing(league.sport)) {
    return {
      ok: false,
      status: 400,
      error: 'Standings for racing leagues are in PitBoss (/pitboss/standings).',
    }
  }
  return {
    ok: true,
    value: {
      league: {
        id: league.id,
        name: league.name,
        slug: league.slug,
        sport: league.sport,
        label: league.label,
        emoji: league.emoji,
      },
      canManage: league.canManage,
    },
  }
}

const PAGE = 1000

interface GameRow {
  home_franchise_id: string
  away_franchise_id: string
  home_score: number | null
  away_score: number | null
  played_at: string | null
}

async function readRegularSeasonGames(
  leagueId: string,
  throughWeek: number
): Promise<{ ok: true; rows: GameRow[] } | { ok: false; error: string }> {
  const rows: GameRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from('games')
      .select('home_franchise_id, away_franchise_id, home_score, away_score, played_at')
      .eq('league_id', leagueId)
      .gte('week', 0)
      .lte('week', throughWeek)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) return { ok: false, error: error.message }
    const page = (data ?? []) as GameRow[]
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return { ok: true, rows }
}

export async function getLeagueStandings(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<LeagueStandings>> {
  const context = await teamLeagueContext(leagueId, actor)
  if (!context.ok) return context
  const { league, canManage } = context.value

  const [franchisesResult, dynastyResult] = await Promise.all([
    db()
      .from('franchises')
      .select('id, name, abbreviation, logo_url')
      .eq('league_id', leagueId)
      .order('name', { ascending: true }),
    getDynasty(leagueId),
  ])

  if (franchisesResult.error) {
    return { ok: false, status: 500, error: franchisesResult.error.message }
  }
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  const dynasty = dynastyResult.value

  const franchises = ((franchisesResult.data ?? []) as {
    id: string
    name: string | null
    abbreviation: string | null
    logo_url: string | null
  }[])
    .filter((row) => !!row.name && row.name.trim() !== '')
    .map((row) => ({
      id: row.id,
      name: row.name!.trim(),
      abbreviation: row.abbreviation,
      logoUrl: row.logo_url,
    }))

  let teams: StandingsTeamInput[] = franchises.map((franchise) => ({
    ...franchise,
    emoji: null,
    conference: null,
    division: null,
  }))

  if (dynasty) {
    const teamsResult = await listTeams(dynasty.id)
    if (teamsResult.ok) {
      const byName = new Map(
        teamsResult.value.map((team) => [team.name.trim().toLowerCase(), team])
      )
      const byAbbr = new Map(
        teamsResult.value
          .filter((team) => !!team.abbreviation)
          .map((team) => [team.abbreviation!.trim().toLowerCase(), team])
      )
      teams = franchises.map((franchise) => {
        const detail =
          byName.get(franchise.name.toLowerCase()) ??
          (franchise.abbreviation
            ? byAbbr.get(franchise.abbreviation.trim().toLowerCase())
            : undefined) ??
          null
        return {
          ...franchise,
          emoji: detail?.emoji ?? null,
          conference: detail?.conference ?? null,
          division: detail?.division ?? null,
        }
      })
    }
  }

  const throughWeek = dynasty ? seasonConfig(dynasty).lastWeek : 99
  const gamesResult = await readRegularSeasonGames(leagueId, throughWeek)
  if (!gamesResult.ok) {
    return { ok: false, status: 500, error: gamesResult.error }
  }

  const games: StandingsGameInput[] = gamesResult.rows.map((row) => ({
    homeTeamId: row.home_franchise_id,
    awayTeamId: row.away_franchise_id,
    homeScore: row.home_score ?? 0,
    awayScore: row.away_score ?? 0,
    played:
      row.played_at !== null || (row.home_score ?? 0) > 0 || (row.away_score ?? 0) > 0,
  }))

  const built = buildStandings(teams, games)

  return {
    ok: true,
    value: {
      league,
      dynasty: dynasty
        ? {
            id: dynasty.id,
            name: dynasty.name,
            season_number: dynasty.season_number,
            week: dynasty.week,
            phase: dynasty.phase,
            state_label: dynastyStateLabel(dynasty),
          }
        : null,
      rows: built.rows,
      conferences: built.conferences,
      gamesPlayed: games.filter((game) => game.played).length,
      gamesScheduled: games.length,
      throughWeek: dynasty ? throughWeek : null,
      viewer: { can_manage: canManage },
    },
  }
}
