// src/lib/sportsboss/scouting-data.ts
//
// Data access for the SportsBoss Scouting board (CFB 27 recruiting). Server
// only: the same functions serve the app's /api/sportsboss/scouting routes and
// the Rise Dynasty bot's /scout commands, so both write the same
// rise_os.sportsboss_prospects rows and stay in sync with no extra step.
//
// Who may do what:
//   read the board     any signed-in member with access to the league
//   add/edit/remove    a governor (commissioner/admin) or an active coach of
//                      the league's dynasty

import { createAdminClient } from '@/lib/supabase/server'
import { sportEmoji, sportFamilyOf, sportLabel } from '@/lib/games/titles'
import { getCoach, getDynasty, listTeams } from '@/lib/dynasty/store'
import {
  isGovernanceAdmin,
  listAccessibleLeagues,
  type GovernanceActor,
  type LeagueHeader,
} from './data'
import {
  PROSPECT_NAME_MIN,
  PROSPECT_STATUSES,
  validateProspectInput,
  validateProspectPatch,
  type ProspectStatus,
} from './scouting'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

export interface ProspectRow {
  id: string
  league_id: string
  name: string
  position: string
  recruit_class: string | null
  stars: number | null
  height: string | null
  weight: number | null
  hometown: string | null
  state: string | null
  status: ProspectStatus
  priority: number | null
  notes: string | null
  team_id: string | null
  created_by: string | null
  created_by_name: string | null
  created_at: string
  updated_at: string
}

export interface ProspectView extends ProspectRow {
  team_name: string | null
}

export interface LeagueScouting {
  league: LeagueHeader
  dynasty: { id: string; name: string } | null
  canManage: boolean
  canEdit: boolean
  viewer_team: { id: string; name: string } | null
  prospects: ProspectView[]
  counts: Record<ProspectStatus, number>
}

interface ScoutingContext {
  league: LeagueHeader
  canManage: boolean
  canEdit: boolean
  dynasty: { id: string; name: string } | null
  viewerTeam: { id: string; name: string } | null
}

async function scoutingContext(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<ScoutingContext>> {
  const accessible = await listAccessibleLeagues(actor)
  const league = accessible.find((l) => l.id === leagueId)
  if (!league) {
    return {
      ok: false,
      status: 403,
      error: 'You do not have access to this league in SportsBoss.',
    }
  }
  if (sportFamilyOf(league.sport) !== 'cfb') {
    return {
      ok: false,
      status: 400,
      error: 'Scouting is for College Football (CFB 27) leagues.',
    }
  }

  const header: LeagueHeader = {
    id: league.id,
    name: league.name,
    slug: league.slug,
    sport: league.sport,
    label: sportLabel(league.sport),
    emoji: sportEmoji(league.sport),
  }

  let dynasty: { id: string; name: string } | null = null
  let viewerTeam: { id: string; name: string } | null = null
  // An active coach can edit the board even before a team is assigned to them,
  // the same rule the coaching module uses for a coach profile.
  let isActiveCoach = false
  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) {
    return { ok: false, status: 500, error: dynastyResult.error }
  }
  if (dynastyResult.value) {
    dynasty = { id: dynastyResult.value.id, name: dynastyResult.value.name }
    if (actor.discordId) {
      const coach = await getCoach(dynastyResult.value.id, actor.discordId)
      if (coach.ok && coach.value?.status === 'active') {
        isActiveCoach = true
        if (coach.value.team_id) {
          const teams = await listTeams(dynastyResult.value.id)
          if (teams.ok) {
            const team = teams.value.find((t) => t.id === coach.value?.team_id)
            if (team) viewerTeam = { id: team.id, name: team.name }
          }
        }
      }
    }
  }

  return {
    ok: true,
    value: {
      league: header,
      canManage: league.canManage,
      canEdit: league.canManage || isActiveCoach,
      dynasty,
      viewerTeam,
    },
  }
}

function emptyCounts(): Record<ProspectStatus, number> {
  return Object.fromEntries(PROSPECT_STATUSES.map((status) => [status, 0])) as Record<
    ProspectStatus,
    number
  >
}

function countProspects(rows: ProspectRow[]): Record<ProspectStatus, number> {
  const counts = emptyCounts()
  for (const row of rows) {
    if ((PROSPECT_STATUSES as readonly string[]).includes(row.status)) {
      counts[row.status] += 1
    }
  }
  return counts
}

async function teamNamesFor(dynastyId: string | null): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!dynastyId) return map
  const teams = await listTeams(dynastyId)
  if (teams.ok) {
    for (const team of teams.value) map.set(team.id, team.name)
  }
  return map
}

function toView(row: ProspectRow, teamNames: Map<string, string>): ProspectView {
  return {
    ...row,
    team_name: row.team_id ? teamNames.get(row.team_id) ?? null : null,
  }
}

export async function getLeagueScouting(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<LeagueScouting>> {
  const context = await scoutingContext(leagueId, actor)
  if (!context.ok) return context
  const { league, canManage, canEdit, dynasty, viewerTeam } = context.value

  const { data, error } = await db()
    .from('sportsboss_prospects')
    .select('*')
    .eq('league_id', leagueId)
    .order('stars', { ascending: false, nullsFirst: false })
    .order('name', { ascending: true })
  if (error) return { ok: false, status: 500, error: error.message }

  const rows = (data ?? []) as ProspectRow[]
  const teamNames = await teamNamesFor(dynasty?.id ?? null)

  return {
    ok: true,
    value: {
      league,
      dynasty,
      canManage,
      canEdit,
      viewer_team: viewerTeam,
      prospects: rows.map((row) => toView(row, teamNames)),
      counts: countProspects(rows),
    },
  }
}

async function prospectRow(id: string): Promise<Result<ProspectRow>> {
  const { data, error } = await db()
    .from('sportsboss_prospects')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) return { ok: false, status: 500, error: error.message }
  if (!data) return { ok: false, status: 404, error: 'Prospect not found' }
  return { ok: true, value: data as ProspectRow }
}

export async function createProspect(
  leagueId: string,
  actor: GovernanceActor,
  input: Record<string, unknown>
): Promise<Result<ProspectView>> {
  const context = await scoutingContext(leagueId, actor)
  if (!context.ok) return context
  if (!context.value.canEdit) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league governor or an active coach can add prospects to the scouting board.',
    }
  }

  const validated = validateProspectInput(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const fields = validated.value
  const { data, error } = await db()
    .from('sportsboss_prospects')
    .insert({
      league_id: leagueId,
      name: fields.name,
      position: fields.position,
      recruit_class: fields.recruit_class,
      stars: fields.stars,
      height: fields.height,
      weight: fields.weight,
      hometown: fields.hometown,
      state: fields.state,
      status: fields.status,
      priority: fields.priority,
      notes: fields.notes,
      team_id: context.value.viewerTeam?.id ?? null,
      created_by: actor.discordId ?? actor.userId ?? null,
      created_by_name: actor.name ?? null,
    })
    .select('*')
    .single()

  if (error || !data) {
    if ((error as { code?: string } | null)?.code === '23505') {
      return {
        ok: false,
        status: 409,
        error: `${fields.name} (${fields.position}) is already on the scouting board.`,
      }
    }
    return { ok: false, status: 500, error: error?.message ?? 'Could not add the prospect.' }
  }

  const row = data as ProspectRow
  const teamNames = await teamNamesFor(context.value.dynasty?.id ?? null)
  return { ok: true, value: toView(row, teamNames) }
}

export async function updateProspect(
  prospectId: string,
  actor: GovernanceActor,
  input: Record<string, unknown>
): Promise<Result<ProspectView>> {
  const found = await prospectRow(prospectId)
  if (!found.ok) return found

  const context = await scoutingContext(found.value.league_id, actor)
  if (!context.ok) return context
  if (!context.value.canEdit) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league governor or an active coach can change a prospect.',
    }
  }

  const validated = validateProspectPatch(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const { data, error } = await db()
    .from('sportsboss_prospects')
    .update(validated.value)
    .eq('id', prospectId)
    .select('*')
    .single()
  if (error || !data) {
    if ((error as { code?: string } | null)?.code === '23505') {
      return {
        ok: false,
        status: 409,
        error: 'Another prospect with that name and position is already on the board.',
      }
    }
    return { ok: false, status: 500, error: error?.message ?? 'Could not update the prospect.' }
  }

  const teamNames = await teamNamesFor(context.value.dynasty?.id ?? null)
  return { ok: true, value: toView(data as ProspectRow, teamNames) }
}

/**
 * Staff add or update of one prospect for a chosen dynasty team
 * (`/league recruit-prospect`). One prospect per league, name and position:
 * running it again for the same name and position updates that row (fields
 * not given keep their saved values) and puts it on the chosen team.
 */
export async function saveRecruitProspect(
  leagueId: string,
  actor: GovernanceActor,
  input: { teamId: string; fields: Record<string, unknown> }
): Promise<Result<{ prospect: ProspectView; created: boolean }>> {
  const context = await scoutingContext(leagueId, actor)
  if (!context.ok) return context
  if (!context.value.canManage && !(await isGovernanceAdmin(leagueId, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league governor can add or update a recruiting prospect for a team.',
    }
  }

  const cleanName =
    typeof input.fields.name === 'string'
      ? input.fields.name.replace(/\s+/g, ' ').trim()
      : ''
  const cleanPosition =
    typeof input.fields.position === 'string'
      ? input.fields.position.replace(/\s+/g, ' ').trim().toUpperCase()
      : ''
  if (cleanName.length < PROSPECT_NAME_MIN) {
    return { ok: false, status: 400, error: 'Enter the prospect name (at least 2 characters).' }
  }
  if (cleanPosition === '') {
    return { ok: false, status: 400, error: 'Enter the prospect position, e.g. QB or EDGE.' }
  }

  const { data: candidates, error: findError } = await db()
    .from('sportsboss_prospects')
    .select('*')
    .eq('league_id', leagueId)
    .ilike('name', cleanName)
  if (findError) return { ok: false, status: 500, error: findError.message }

  const wantedName = cleanName.toLowerCase()
  const existing = ((candidates ?? []) as ProspectRow[]).find(
    (row) =>
      row.name.replace(/\s+/g, ' ').trim().toLowerCase() === wantedName &&
      row.position.trim().toUpperCase() === cleanPosition
  )

  if (existing) {
    const patchInput: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(input.fields)) {
      if (value !== undefined) patchInput[key] = value
    }
    const validated = validateProspectPatch(patchInput)
    if (!validated.ok) return { ok: false, status: 400, error: validated.error }

    const { data, error } = await db()
      .from('sportsboss_prospects')
      .update({ ...validated.value, team_id: input.teamId })
      .eq('id', existing.id)
      .select('*')
      .single()
    if (error || !data) {
      return { ok: false, status: 500, error: error?.message ?? 'Could not update the prospect.' }
    }
    const teamNames = await teamNamesFor(context.value.dynasty?.id ?? null)
    return { ok: true, value: { prospect: toView(data as ProspectRow, teamNames), created: false } }
  }

  const validated = validateProspectInput(input.fields)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }
  const fields = validated.value

  const { data, error } = await db()
    .from('sportsboss_prospects')
    .insert({
      league_id: leagueId,
      name: fields.name,
      position: fields.position,
      recruit_class: fields.recruit_class,
      stars: fields.stars,
      height: fields.height,
      weight: fields.weight,
      hometown: fields.hometown,
      state: fields.state,
      status: fields.status,
      priority: fields.priority,
      notes: fields.notes,
      team_id: input.teamId,
      created_by: actor.discordId ?? actor.userId ?? null,
      created_by_name: actor.name ?? null,
    })
    .select('*')
    .single()
  if (error || !data) {
    if ((error as { code?: string } | null)?.code === '23505') {
      return {
        ok: false,
        status: 409,
        error: `${fields.name} (${fields.position}) is already on the scouting board.`,
      }
    }
    return { ok: false, status: 500, error: error?.message ?? 'Could not add the prospect.' }
  }

  const teamNames = await teamNamesFor(context.value.dynasty?.id ?? null)
  return { ok: true, value: { prospect: toView(data as ProspectRow, teamNames), created: true } }
}

export async function deleteProspect(
  prospectId: string,
  actor: GovernanceActor
): Promise<Result<{ id: string }>> {
  const found = await prospectRow(prospectId)
  if (!found.ok) return found

  const context = await scoutingContext(found.value.league_id, actor)
  if (!context.ok) return context
  if (!context.value.canEdit) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league governor or an active coach can remove a prospect.',
    }
  }

  const { error } = await db().from('sportsboss_prospects').delete().eq('id', prospectId)
  if (error) return { ok: false, status: 500, error: error.message }
  return { ok: true, value: { id: prospectId } }
}
