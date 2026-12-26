// src/lib/sportsboss/development-data.ts
//
// Data access for SportsBoss player development (CFB, Madden and other team
// sports). Server only: the bot's /development commands call these functions.
//
// Who may do what:
//   review          any signed-in member with access to the league
//   set             a governor (commissioner/admin) or the coach of that
//                   player's team
//   apply           a governor only, once per season per player

import { createAdminClient } from '@/lib/supabase/server'
import { getCoach, getDynasty, listTeams } from '@/lib/dynasty/store'
import {
  isGovernanceAdmin,
  listAccessibleLeagues,
  type GovernanceActor,
  type LeagueHeader,
} from './data'
import {
  growthFor,
  projectOverall,
  validateDevelopmentInput,
} from './development'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

interface FranchiseRow {
  id: string
  name: string
  abbreviation: string | null
}

interface PlayerRow {
  id: string
  name: string
  position: string | null
  ovr: number | null
  dev_trait: string | null
  class_year: string | null
  franchise_id: string | null
  status: string | null
}

interface DevelopmentRow {
  id: string
  league_id: string
  player_id: string
  potential: number
  focus: string | null
  applied_season: number | null
  updated_by: string | null
  updated_by_name: string | null
  created_at: string
  updated_at: string
}

export interface DevelopmentPlayer {
  player_id: string
  name: string
  position: string | null
  team_id: string | null
  team_name: string | null
  team_abbreviation: string | null
  overall: number | null
  potential: number
  focus: string | null
  dev_trait: string | null
  class_year: string | null
  applied_season: number | null
  applied_this_season: boolean
  growth: number
  projected: number | null
}

export interface LeagueDevelopment {
  league: LeagueHeader
  dynasty: { id: string; name: string; season_number: number } | null
  canManage: boolean
  isActiveCoach: boolean
  viewer_team: { id: string; name: string } | null
  season_number: number | null
  players: DevelopmentPlayer[]
  dev_total: number
  roster_total: number
}

export interface DevelopmentChange {
  player_id: string
  name: string
  position: string | null
  team_name: string | null
  from: number
  to: number
}

export interface DevelopmentApplyResult {
  season: number
  team: string | null
  changes: DevelopmentChange[]
  already_applied: number
  no_room: number
  failed: number
}

interface DevelopmentContext {
  league: LeagueHeader
  canManage: boolean
  isActiveCoach: boolean
  viewerTeam: { id: string; name: string } | null
  viewerFranchiseId: string | null
  dynasty: { id: string; name: string; season_number: number } | null
}

function key(value: string): string {
  return value.trim().toLowerCase()
}

function matchFranchises(rows: FranchiseRow[], query: string): FranchiseRow[] {
  const q = key(query)
  if (!q) return []
  const exact = rows.filter(
    (f) => key(f.name) === q || key(f.abbreviation ?? '') === q
  )
  if (exact.length > 0) return exact
  return rows.filter((f) => key(f.name).startsWith(q) || key(f.name).includes(q))
}

async function listLeagueFranchises(leagueId: string): Promise<Result<FranchiseRow[]>> {
  const { data, error } = await db()
    .from('franchises')
    .select('id, name, abbreviation')
    .eq('league_id', leagueId)
  if (error) return { ok: false, status: 500, error: error.message }
  return { ok: true, value: (data ?? []) as FranchiseRow[] }
}

async function developmentContext(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<DevelopmentContext>> {
  const accessible = await listAccessibleLeagues(actor)
  const league = accessible.find((l) => l.id === leagueId)
  if (!league) {
    return {
      ok: false,
      status: 403,
      error: 'You do not have access to this league in SportsBoss.',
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

  let dynasty: { id: string; name: string; season_number: number } | null = null
  let viewerTeam: { id: string; name: string } | null = null
  let viewerFranchiseId: string | null = null
  let isActiveCoach = false

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) return { ok: false, status: 500, error: dynastyResult.error }
  if (dynastyResult.value) {
    dynasty = {
      id: dynastyResult.value.id,
      name: dynastyResult.value.name,
      season_number: dynastyResult.value.season_number,
    }
    if (actor.discordId) {
      const coach = await getCoach(dynastyResult.value.id, actor.discordId)
      if (coach.ok && coach.value?.status === 'active') {
        isActiveCoach = true
        if (coach.value.team_id) {
          const teams = await listTeams(dynastyResult.value.id)
          if (teams.ok) {
            const team = teams.value.find((t) => t.id === coach.value?.team_id)
            if (team) {
              viewerTeam = { id: team.id, name: team.name }
              const franchises = await listLeagueFranchises(leagueId)
              if (franchises.ok) {
                const wanted = [key(team.name), key(team.abbreviation ?? '')].filter(Boolean)
                const match = franchises.value.find(
                  (f) =>
                    wanted.includes(key(f.name)) ||
                    (f.abbreviation && wanted.includes(key(f.abbreviation)))
                )
                viewerFranchiseId = match?.id ?? null
              }
            }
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
      isActiveCoach,
      viewerTeam,
      viewerFranchiseId,
      dynasty,
    },
  }
}

async function loadDevelopmentPlayers(
  leagueId: string,
  seasonNumber: number | null,
  franchises: FranchiseRow[],
  scopeIds: Set<string> | null
): Promise<Result<{ players: DevelopmentPlayer[]; dev_total: number }>> {
  const { data: devRows, error: devError } = await db()
    .from('sportsboss_player_development')
    .select('*')
    .eq('league_id', leagueId)
  if (devError) return { ok: false, status: 500, error: devError.message }

  const rows = (devRows ?? []) as DevelopmentRow[]
  const playerIds = Array.from(new Set(rows.map((row) => row.player_id)))
  const playerMap = new Map<string, PlayerRow>()

  for (let i = 0; i < playerIds.length; i += 150) {
    const chunk = playerIds.slice(i, i + 150)
    const { data, error } = await db()
      .from('players')
      .select('id, name, position, ovr, dev_trait, class_year, franchise_id, status')
      .in('id', chunk)
    if (error) return { ok: false, status: 500, error: error.message }
    for (const player of (data ?? []) as PlayerRow[]) playerMap.set(player.id, player)
  }

  const franchiseMap = new Map(franchises.map((f) => [f.id, f]))
  const all: DevelopmentPlayer[] = []

  for (const row of rows) {
    const player = playerMap.get(row.player_id)
    if (!player) continue
    if (player.status && player.status !== 'active') continue

    const franchise = player.franchise_id ? franchiseMap.get(player.franchise_id) : null
    const growth = growthFor({ dev_trait: player.dev_trait, class_year: player.class_year })
    const applied =
      row.applied_season != null &&
      seasonNumber != null &&
      row.applied_season >= seasonNumber
    const projectedRaw = projectOverall({
      overall: player.ovr,
      potential: row.potential,
      dev_trait: player.dev_trait,
      class_year: player.class_year,
    })

    all.push({
      player_id: player.id,
      name: player.name,
      position: player.position ?? null,
      team_id: player.franchise_id ?? null,
      team_name: franchise?.name ?? null,
      team_abbreviation: franchise?.abbreviation ?? null,
      overall: player.ovr ?? null,
      potential: row.potential,
      focus: row.focus ?? null,
      dev_trait: player.dev_trait ?? null,
      class_year: player.class_year ?? null,
      applied_season: row.applied_season ?? null,
      applied_this_season: applied,
      growth,
      projected: applied ? player.ovr ?? null : projectedRaw,
    })
  }

  all.sort(
    (a, b) =>
      (b.projected ?? 0) - (b.overall ?? 0) - ((a.projected ?? 0) - (a.overall ?? 0)) ||
      (b.overall ?? 0) - (a.overall ?? 0) ||
      a.name.localeCompare(b.name)
  )

  const players = scopeIds
    ? all.filter((p) => p.team_id !== null && scopeIds.has(p.team_id))
    : all

  return { ok: true, value: { players, dev_total: all.length } }
}

export async function getLeagueDevelopment(
  leagueId: string,
  actor: GovernanceActor,
  options?: { team?: string }
): Promise<Result<LeagueDevelopment>> {
  const context = await developmentContext(leagueId, actor)
  if (!context.ok) return context
  const value = context.value
  const season = value.dynasty?.season_number ?? null

  const franchisesResult = await listLeagueFranchises(leagueId)
  if (!franchisesResult.ok) return franchisesResult

  let scopeIds: Set<string> | null = null
  const teamQuery = options?.team?.trim() ?? ''
  if (teamQuery) {
    const matches = matchFranchises(franchisesResult.value, teamQuery)
    if (matches.length === 0) {
      return { ok: false, status: 404, error: `No team called "${teamQuery}" in this league.` }
    }
    if (matches.length > 1) {
      return {
        ok: false,
        status: 409,
        error: `"${teamQuery}" matches ${matches.map((f) => f.name).join(', ')}. Use the full name.`,
      }
    }
    scopeIds = new Set([matches[0].id])
  }

  const built = await loadDevelopmentPlayers(
    leagueId,
    season,
    franchisesResult.value,
    scopeIds
  )
  if (!built.ok) return built

  const { count, error: countError } = await db()
    .from('players')
    .select('id', { count: 'exact', head: true })
    .eq('league_id', leagueId)
    .eq('status', 'active')
  if (countError) return { ok: false, status: 500, error: countError.message }

  return {
    ok: true,
    value: {
      league: value.league,
      dynasty: value.dynasty,
      canManage: value.canManage,
      isActiveCoach: value.isActiveCoach,
      viewer_team: value.viewerTeam,
      season_number: season,
      players: built.value.players,
      dev_total: built.value.dev_total,
      roster_total: count ?? 0,
    },
  }
}

export async function setPlayerDevelopment(
  leagueId: string,
  actor: GovernanceActor,
  input: Record<string, unknown>
): Promise<Result<DevelopmentPlayer>> {
  const validated = validateDevelopmentInput(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const context = await developmentContext(leagueId, actor)
  if (!context.ok) return context
  const value = context.value

  const playerQuery =
    typeof input.player === 'string'
      ? input.player.replace(/\s+/g, ' ').trim()
      : ''
  if (playerQuery.length < 2) {
    return { ok: false, status: 400, error: 'Give the player name.' }
  }
  const teamQuery = typeof input.team === 'string' ? input.team.trim() : ''

  const franchisesResult = await listLeagueFranchises(leagueId)
  if (!franchisesResult.ok) return franchisesResult
  const franchises = franchisesResult.value
  const franchiseMap = new Map(franchises.map((f) => [f.id, f]))

  let teamScope: FranchiseRow | null = null
  if (teamQuery) {
    const matches = matchFranchises(franchises, teamQuery)
    if (matches.length === 0) {
      return { ok: false, status: 404, error: `No team called "${teamQuery}" in this league.` }
    }
    if (matches.length > 1) {
      return {
        ok: false,
        status: 409,
        error: `"${teamQuery}" matches ${matches.map((f) => f.name).join(', ')}. Use the full name.`,
      }
    }
    teamScope = matches[0]
  }

  let query = db()
    .from('players')
    .select('id, name, position, ovr, dev_trait, class_year, franchise_id, status')
    .eq('league_id', leagueId)
    .ilike('name', playerQuery)
  if (teamScope) query = query.eq('franchise_id', teamScope.id)

  const { data: playerRows, error: playerError } = await query
  if (playerError) return { ok: false, status: 500, error: playerError.message }

  const wanted = key(playerQuery)
  const matches = ((playerRows ?? []) as PlayerRow[]).filter(
    (p) =>
      (p.status ?? 'active') === 'active' &&
      p.name.replace(/\s+/g, ' ').trim().toLowerCase() === wanted
  )
  if (matches.length === 0) {
    return {
      ok: false,
      status: 404,
      error: `No active player called "${playerQuery}"${teamScope ? ` on ${teamScope.name}` : ''}.`,
    }
  }
  if (matches.length > 1) {
    const options = matches
      .slice(0, 6)
      .map((p) => {
        const franchise = p.franchise_id ? franchiseMap.get(p.franchise_id) : null
        return `${p.name} (${p.position ?? '—'}, ${franchise?.name ?? 'no team'})`
      })
      .join(', ')
    return {
      ok: false,
      status: 409,
      error: `More than one player matches: ${options}. Add team:… to pick one.`,
    }
  }
  const player = matches[0]

  const staff = await isGovernanceAdmin(leagueId, actor)
  const isTeamCoach = Boolean(
    value.viewerFranchiseId &&
      player.franchise_id &&
      value.viewerFranchiseId === player.franchise_id
  )
  if (!staff && !isTeamCoach) {
    return {
      ok: false,
      status: 403,
      error: "Only a league commissioner, admin or the coach of that player's team can set development.",
    }
  }

  const { data: existingData, error: existingError } = await db()
    .from('sportsboss_player_development')
    .select('*')
    .eq('league_id', leagueId)
    .eq('player_id', player.id)
    .maybeSingle()
  if (existingError) return { ok: false, status: 500, error: existingError.message }
  const existing = (existingData as DevelopmentRow | null) ?? null

  if (!existing && validated.value.potential == null) {
    return {
      ok: false,
      status: 400,
      error: 'Give potential (40–99) the first time, e.g. potential:85.',
    }
  }

  const now = new Date().toISOString()
  if (validated.value.overall != null) {
    const { error: overallError } = await db()
      .from('players')
      .update({ ovr: validated.value.overall, updated_at: now })
      .eq('id', player.id)
      .eq('league_id', leagueId)
    if (overallError) return { ok: false, status: 500, error: overallError.message }
  }

  const potential = validated.value.potential ?? existing!.potential
  const focus =
    validated.value.focus !== undefined ? validated.value.focus : existing?.focus ?? null
  const byId = actor.discordId ?? actor.userId ?? null
  const byName = actor.name ?? null

  if (existing) {
    const { error } = await db()
      .from('sportsboss_player_development')
      .update({
        potential,
        focus,
        updated_by: byId,
        updated_by_name: byName,
        updated_at: now,
      })
      .eq('id', existing.id)
    if (error) return { ok: false, status: 500, error: error.message }
  } else {
    const { error } = await db().from('sportsboss_player_development').insert({
      league_id: leagueId,
      player_id: player.id,
      potential,
      focus,
      updated_by: byId,
      updated_by_name: byName,
      created_at: now,
      updated_at: now,
    })
    if (error) return { ok: false, status: 500, error: error.message }
  }

  const overall = validated.value.overall ?? player.ovr ?? null
  const growth = growthFor({ dev_trait: player.dev_trait, class_year: player.class_year })
  const applied =
    existing?.applied_season != null &&
    value.dynasty != null &&
    existing.applied_season >= value.dynasty.season_number
  const projectedRaw = projectOverall({
    overall,
    potential,
    dev_trait: player.dev_trait,
    class_year: player.class_year,
  })
  const franchise = player.franchise_id ? franchiseMap.get(player.franchise_id) : null

  return {
    ok: true,
    value: {
      player_id: player.id,
      name: player.name,
      position: player.position ?? null,
      team_id: player.franchise_id ?? null,
      team_name: franchise?.name ?? null,
      team_abbreviation: franchise?.abbreviation ?? null,
      overall,
      potential,
      focus,
      dev_trait: player.dev_trait ?? null,
      class_year: player.class_year ?? null,
      applied_season: existing?.applied_season ?? null,
      applied_this_season: applied,
      growth,
      projected: applied ? overall : projectedRaw,
    },
  }
}

export async function applyDevelopment(
  leagueId: string,
  actor: GovernanceActor,
  input: { team?: unknown } = {}
): Promise<Result<DevelopmentApplyResult>> {
  const staff = await isGovernanceAdmin(leagueId, actor)
  if (!staff) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can apply development.',
    }
  }

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) return { ok: false, status: 500, error: dynastyResult.error }
  const dynasty = dynastyResult.value
  if (!dynasty) {
    return {
      ok: false,
      status: 409,
      error: "This league doesn't have a dynasty yet. `/dynasty create` starts one.",
    }
  }
  const season = dynasty.season_number

  const franchisesResult = await listLeagueFranchises(leagueId)
  if (!franchisesResult.ok) return franchisesResult
  const franchises = franchisesResult.value

  let scopeIds: Set<string> | null = null
  let teamName: string | null = null
  const teamQuery = typeof input.team === 'string' ? input.team.trim() : ''
  if (teamQuery) {
    const matches = matchFranchises(franchises, teamQuery)
    if (matches.length === 0) {
      return { ok: false, status: 404, error: `No team called "${teamQuery}" in this league.` }
    }
    if (matches.length > 1) {
      return {
        ok: false,
        status: 409,
        error: `"${teamQuery}" matches ${matches.map((f) => f.name).join(', ')}. Use the full name.`,
      }
    }
    scopeIds = new Set([matches[0].id])
    teamName = matches[0].name
  }

  const built = await loadDevelopmentPlayers(leagueId, season, franchises, scopeIds)
  if (!built.ok) return built
  const players = built.value.players

  const alreadyApplied = players.filter((p) => p.applied_this_season).length
  const eligible = players.filter(
    (p) =>
      !p.applied_this_season &&
      p.overall != null &&
      p.projected != null &&
      p.projected > p.overall
  )
  const noRoom = players.length - alreadyApplied - eligible.length

  const now = new Date().toISOString()
  const changes: DevelopmentChange[] = []
  let failed = 0

  // Small concurrent batches: a league can have hundreds of players, and one
  // request per player in a single queue would outrun the interaction timeout.
  const BATCH = 15
  for (let i = 0; i < eligible.length; i += BATCH) {
    const batch = eligible.slice(i, i + BATCH)
    const results = await Promise.all(
      batch.map(async (p) => {
        const { error: playerError } = await db()
          .from('players')
          .update({ ovr: p.projected, updated_at: now })
          .eq('id', p.player_id)
          .eq('league_id', leagueId)
        if (playerError) return { player: p, ok: false as const }

        const { error: devError } = await db()
          .from('sportsboss_player_development')
          .update({ applied_season: season, updated_at: now })
          .eq('league_id', leagueId)
          .eq('player_id', p.player_id)
        if (devError) {
          // Put the overall back so a retry cannot grow the player twice.
          await db()
            .from('players')
            .update({ ovr: p.overall, updated_at: now })
            .eq('id', p.player_id)
            .eq('league_id', leagueId)
          return { player: p, ok: false as const }
        }
        return { player: p, ok: true as const }
      })
    )
    for (const result of results) {
      if (result.ok) {
        changes.push({
          player_id: result.player.player_id,
          name: result.player.name,
          position: result.player.position,
          team_name: result.player.team_name,
          from: result.player.overall!,
          to: result.player.projected!,
        })
      } else {
        failed += 1
      }
    }
  }

  changes.sort(
    (a, b) => b.to - b.from - (a.to - a.from) || a.name.localeCompare(b.name)
  )

  return {
    ok: true,
    value: {
      season,
      team: teamName,
      changes,
      already_applied: alreadyApplied,
      no_room: noRoom,
      failed,
    },
  }
}
