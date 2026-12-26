// src/lib/sportsboss/coaching.ts
//
// SportsBoss Coaching module: the active coaches of a team-sport league's
// dynasty, the team each one holds, the open teams, each coach's profile
// (offense/defense scheme and notes), and the staff moves a governor can make
// (assign or release a coach). Server-only: it reads rise_os.dynasty_coaches /
// dynasty_teams / sportsboss_coach_profiles through the dynasty store and
// checks access with the same league list SportsBoss uses elsewhere.

import { createAdminClient } from '@/lib/supabase/server'
import { isSimRacing } from '@/lib/games/titles'
import { assignTeam, getCoach, getDynasty, listCoaches, listTeams } from '@/lib/dynasty/store'
import { dynastyStateLabel, type DynastyPhase, type DynastyRole } from '@/lib/dynasty/types'
import { listAccessibleLeagues, type GovernanceActor, type LeagueHeader } from './data'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

export interface CoachProfile {
  offense_scheme: string | null
  defense_scheme: string | null
  notes: string | null
}

export interface CoachingCoach {
  id: string
  display_name: string | null
  role: DynastyRole
  team: { id: string; name: string; emoji: string | null } | null
  joined_at: string
  profile: CoachProfile | null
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
  viewer: {
    can_manage: boolean
    coach_id: string | null
  }
}

type Result<T> =
  | { ok: true; value: T }
  | { ok: false; status: number; error: string }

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
      error: 'Coaching is for team-sport leagues. Racing leagues use PitBoss.',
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

function cleanText(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null
  const text = raw.replace(/\s+/g, ' ').trim()
  if (text === '') return null
  return text.length > max ? text.slice(0, max) : text
}

export const SCHEME_MAX = 60
export const PROFILE_NOTES_MAX = 1000

export async function getLeagueCoaching(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<LeagueCoaching>> {
  const context = await teamLeagueContext(leagueId, actor)
  if (!context.ok) return context
  const { league, canManage } = context.value

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  const dynasty = dynastyResult.value
  if (!dynasty) {
    return {
      ok: true,
      value: {
        league,
        dynasty: null,
        coaches: [],
        teams: [],
        openTeamCount: 0,
        viewer: { can_manage: canManage, coach_id: null },
      },
    }
  }

  const [coachesResult, teamsResult, profilesRes] = await Promise.all([
    listCoaches(dynasty.id),
    listTeams(dynasty.id),
    db()
      .from('sportsboss_coach_profiles')
      .select('discord_id, offense_scheme, defense_scheme, notes')
      .eq('dynasty_id', dynasty.id),
  ])
  if (!coachesResult.ok) {
    return { ok: false, status: 500, error: coachesResult.error }
  }
  if (!teamsResult.ok) {
    return { ok: false, status: 500, error: teamsResult.error }
  }

  // A missing profile row is normal (a coach who has not filled one in yet).
  // A failed read is logged and treated as no profiles so the staff list still
  // loads.
  const profileByDiscord = new Map<string, CoachProfile>()
  if (profilesRes.error) {
    console.error('[sportsboss/coaching] profile read failed:', profilesRes.error.message)
  } else {
    for (const row of (profilesRes.data ?? []) as {
      discord_id: string
      offense_scheme: string | null
      defense_scheme: string | null
      notes: string | null
    }[]) {
      profileByDiscord.set(row.discord_id, {
        offense_scheme: row.offense_scheme,
        defense_scheme: row.defense_scheme,
        notes: row.notes,
      })
    }
  }

  const activeCoaches = coachesResult.value
  const coachByTeam = new Map(
    activeCoaches
      .filter((c) => typeof c.team_id === 'string' && c.team_id.length > 0)
      .map((c) => [c.team_id as string, c])
  )
  const viewerCoach = actor.discordId
    ? activeCoaches.find((c) => c.discord_id === actor.discordId)
    : undefined

  const coaches: CoachingCoach[] = activeCoaches.map((c) => ({
    id: c.id,
    display_name: c.display_name,
    role: c.role,
    team: c.team,
    joined_at: c.joined_at,
    profile: profileByDiscord.get(c.discord_id) ?? null,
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
      league,
      dynasty: {
        id: dynasty.id,
        name: dynasty.name,
        state_label: dynastyStateLabel(dynasty),
        phase: dynasty.phase,
      },
      coaches,
      teams,
      openTeamCount: teams.filter((t) => !t.coach).length,
      viewer: { can_manage: canManage, coach_id: viewerCoach?.id ?? null },
    },
  }
}

/**
 * Saves a coach profile. A governor can edit any coach; a coach can edit their
 * own profile. With no coach_id the caller edits their own profile (the bot's
 * /coach profile and the page's own-profile form both use that).
 */
export async function saveCoachProfile(
  leagueId: string,
  actor: GovernanceActor,
  input: {
    coach_id?: unknown
    offense_scheme?: unknown
    defense_scheme?: unknown
    notes?: unknown
  }
): Promise<Result<{ coach_id: string; profile: CoachProfile }>> {
  const context = await teamLeagueContext(leagueId, actor)
  if (!context.ok) return context

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  const dynasty = dynastyResult.value
  if (!dynasty) {
    return {
      ok: false,
      status: 409,
      error: 'This league has no dynasty yet. Create it in Discord with /dynasty create first.',
    }
  }

  let target: { id: string; discord_id: string } | null = null
  const requestedId =
    typeof input.coach_id === 'string' && input.coach_id.trim() !== ''
      ? input.coach_id.trim()
      : null

  if (requestedId) {
    const { data, error } = await db()
      .from('dynasty_coaches')
      .select('id, discord_id, status')
      .eq('id', requestedId)
      .eq('dynasty_id', dynasty.id)
      .maybeSingle()
    if (error) return { ok: false, status: 500, error: error.message }
    if (!data || data.status !== 'active') {
      return { ok: false, status: 404, error: 'That coach is not active in this dynasty.' }
    }
    if (data.discord_id !== actor.discordId && !context.value.canManage) {
      return {
        ok: false,
        status: 403,
        error: 'Only a governor can edit another coach’s profile.',
      }
    }
    target = { id: data.id, discord_id: data.discord_id }
  } else {
    if (!actor.discordId) {
      return {
        ok: false,
        status: 403,
        error: 'Your account needs a linked Discord id to save a coach profile.',
      }
    }
    const coach = await getCoach(dynasty.id, actor.discordId)
    if (!coach.ok) return { ok: false, status: 500, error: coach.error }
    if (!coach.value || coach.value.status !== 'active') {
      return {
        ok: false,
        status: 403,
        error: 'Only an active coach in this dynasty can save a coach profile.',
      }
    }
    target = { id: coach.value.id, discord_id: coach.value.discord_id }
  }

  const profile: CoachProfile = {
    offense_scheme: cleanText(input.offense_scheme, SCHEME_MAX),
    defense_scheme: cleanText(input.defense_scheme, SCHEME_MAX),
    notes: cleanText(input.notes, PROFILE_NOTES_MAX),
  }

  const { error } = await db()
    .from('sportsboss_coach_profiles')
    .upsert(
      {
        dynasty_id: dynasty.id,
        discord_id: target.discord_id,
        offense_scheme: profile.offense_scheme,
        defense_scheme: profile.defense_scheme,
        notes: profile.notes,
        updated_by_name: actor.name ?? null,
      },
      { onConflict: 'dynasty_id,discord_id' }
    )
  if (error) return { ok: false, status: 500, error: error.message }

  return { ok: true, value: { coach_id: target.id, profile } }
}

/**
 * Puts a coach on a team, moves them to another team, or releases them
 * (team_id null). Governor only.
 */
export async function assignCoachToTeam(
  leagueId: string,
  actor: GovernanceActor,
  input: { coach_id?: unknown; team_id?: unknown }
): Promise<
  Result<{
    coach_id: string
    team: { id: string; name: string } | null
    released: string | null
  }>
> {
  const context = await teamLeagueContext(leagueId, actor)
  if (!context.ok) return context
  if (!context.value.canManage) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can assign coaches to teams.',
    }
  }

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  const dynasty = dynastyResult.value
  if (!dynasty) {
    return {
      ok: false,
      status: 409,
      error: 'This league has no dynasty yet. Create it in Discord with /dynasty create first.',
    }
  }

  const coachId = typeof input.coach_id === 'string' ? input.coach_id.trim() : ''
  if (!coachId) {
    return { ok: false, status: 400, error: 'A coach_id is required.' }
  }
  const { data: coachRow, error: coachError } = await db()
    .from('dynasty_coaches')
    .select('id, discord_id, status')
    .eq('id', coachId)
    .eq('dynasty_id', dynasty.id)
    .maybeSingle()
  if (coachError) return { ok: false, status: 500, error: coachError.message }
  if (!coachRow || coachRow.status !== 'active') {
    return { ok: false, status: 404, error: 'That coach is not active in this dynasty.' }
  }

  const teamId =
    typeof input.team_id === 'string' && input.team_id.trim() !== ''
      ? input.team_id.trim()
      : null

  if (!teamId) {
    const { error } = await db()
      .from('dynasty_coaches')
      .update({ team_id: null })
      .eq('id', coachRow.id)
    if (error) return { ok: false, status: 500, error: error.message }
    return { ok: true, value: { coach_id: coachRow.id, team: null, released: null } }
  }

  const teamsResult = await listTeams(dynasty.id)
  if (!teamsResult.ok) return { ok: false, status: 500, error: teamsResult.error }
  const team = teamsResult.value.find((t) => t.id === teamId)
  if (!team) return { ok: false, status: 404, error: 'Team not found in this dynasty.' }

  const assigned = await assignTeam(dynasty.id, coachRow.discord_id, team)
  if (!assigned.ok) return { ok: false, status: 500, error: assigned.error }

  return {
    ok: true,
    value: {
      coach_id: coachRow.id,
      team: { id: team.id, name: team.name },
      released: assigned.value.released,
    },
  }
}
