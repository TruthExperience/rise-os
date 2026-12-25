// src/lib/sportsboss/coaching.ts
//
// SportsBoss Coaching module: the active coaches of a team-sport league's
// dynasty, the team each one holds, and the teams with no coach. Server-only:
// it reads rise_os.dynasty_coaches / dynasty_teams through the dynasty store
// and checks access with the same league list SportsBoss uses elsewhere.

import { isSimRacing } from '@/lib/games/titles'
import { getDynasty, listCoaches, listTeams } from '@/lib/dynasty/store'
import { dynastyStateLabel, type DynastyPhase, type DynastyRole } from '@/lib/dynasty/types'
import { listAccessibleLeagues, type GovernanceActor, type LeagueHeader } from './data'

export interface CoachingCoach {
  id: string
  display_name: string | null
  role: DynastyRole
  team: { id: string; name: string; emoji: string | null } | null
  joined_at: string
}

export interface CoachingTeam {
  id: string
  name: string
  abbreviation: string | null
  conference: string | null
  division: string | null
  emoji: string | null
  color: string | null
  coach: { display_name: string | null; role: DynastyRole } | null
}

export interface LeagueCoaching {
  league: LeagueHeader
  dynasty: {
    id: string
    name: string
    state_label: string
    phase: DynastyPhase
  } | null
  coaches: CoachingCoach[]
  teams: CoachingTeam[]
  openTeamCount: number
}

type Result =
  | { ok: true; value: LeagueCoaching }
  | { ok: false; status: number; error: string }

export async function getLeagueCoaching(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result> {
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
      error: 'Coaching is for team-sport leagues. Racing leagues use PitBoss.',
    }
  }

  const header: LeagueHeader = {
    id: league.id,
    name: league.name,
    slug: league.slug,
    sport: league.sport,
    label: league.label,
    emoji: league.emoji,
  }

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  const dynasty = dynastyResult.value
  if (!dynasty) {
    return {
      ok: true,
      value: {
        league: header,
        dynasty: null,
        coaches: [],
        teams: [],
        openTeamCount: 0,
      },
    }
  }

  const [coachesResult, teamsResult] = await Promise.all([
    listCoaches(dynasty.id),
    listTeams(dynasty.id),
  ])
  if (!coachesResult.ok) {
    return { ok: false, status: 500, error: coachesResult.error }
  }
  if (!teamsResult.ok) {
    return { ok: false, status: 500, error: teamsResult.error }
  }

  const activeCoaches = coachesResult.value
  const coachByTeam = new Map(
    activeCoaches
      .filter((c) => typeof c.team_id === 'string' && c.team_id.length > 0)
      .map((c) => [c.team_id as string, c])
  )

  const coaches: CoachingCoach[] = activeCoaches.map((c) => ({
    id: c.id,
    display_name: c.display_name,
    role: c.role,
    team: c.team,
    joined_at: c.joined_at,
  }))

  const teams: CoachingTeam[] = teamsResult.value.map((t) => {
    const coach = coachByTeam.get(t.id)
    return {
      id: t.id,
      name: t.name,
      abbreviation: t.abbreviation,
      conference: t.conference,
      division: t.division,
      emoji: t.emoji,
      color: t.color,
      coach: coach
        ? { display_name: coach.display_name, role: coach.role }
        : null,
    }
  })

  return {
    ok: true,
    value: {
      league: header,
      dynasty: {
        id: dynasty.id,
        name: dynasty.name,
        state_label: dynastyStateLabel(dynasty),
        phase: dynasty.phase,
      },
      coaches,
      teams,
      openTeamCount: teams.filter((t) => !t.coach).length,
    },
  }
}
