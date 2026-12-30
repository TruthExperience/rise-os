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
//   roster player   a governor for any team, or an active coach for their own
//                   team (adds a new player or updates an existing one)

import { createAdminClient } from '@/lib/supabase/server'
import { getCoach, getDynasty, listTeams } from '@/lib/dynasty/store'
import {
  isGovernanceAdmin,
  listAccessibleLeagues,
  type GovernanceActor,
  type LeagueHeader,
} from './data'
import {
  CLASS_YEAR_LABELS,
  growthFor,
  normalizeClassYear,
  normalizeDevTrait,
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

// ─── Roster players (batch 8) ────────────────────────────────────────────

export interface RosterPlayerRow {
  id: string
  name: string
  position: string | null
  class_year: string | null
  ovr: number | null
  jersey_number: number | null
  height: string | null
  weight: number | null
  hometown: string | null
  dev_trait: string | null
  franchise_id: string | null
  status: string | null
}

export interface SavedRosterPlayer {
  created: boolean
  team: { id: string; name: string; abbreviation: string | null }
  player: {
    id: string
    name: string
    position: string | null
    class_year: string | null
    ovr: number | null
    jersey_number: number | null
    height: string | null
    weight: number | null
    hometown: string | null
    dev_trait: string | null
  }
}

/**
 * Adds or updates a roster player in rise_os.players — the same rows the app's
 * Franchise page reads. A governor may edit any team; an active coach may edit
 * only their own team. A player with the same name (case-insensitive) on the
 * team is updated; otherwise a new active player is inserted.
 */
export async function saveRosterPlayer(
  leagueId: string,
  actor: GovernanceActor,
  input: {
    name?: unknown
    team?: unknown
    position?: unknown
    class_year?: unknown
    ovr?: unknown
    jersey?: unknown
    height?: unknown
    weight?: unknown
    hometown?: unknown
    dev_trait?: unknown
  }
): Promise<Result<SavedRosterPlayer>> {
  const context = await developmentContext(leagueId, actor)
  if (!context.ok) return context
  const value = context.value

  const staff = value.canManage || (await isGovernanceAdmin(leagueId, actor))
  if (!staff && !value.isActiveCoach) {
    return {
      ok: false,
      status: 403,
      error: 'Only active coaches and league staff can add or update roster players.',
    }
  }
  if (!value.dynasty) {
    return {
      ok: false,
      status: 409,
      error: "This league doesn't have a dynasty yet. `/dynasty create` starts one.",
    }
  }

  const franchisesResult = await listLeagueFranchises(leagueId)
  if (!franchisesResult.ok) return franchisesResult
  const franchises = franchisesResult.value
  if (franchises.length === 0) {
    return {
      ok: false,
      status: 404,
      error: 'This league has no teams in Rise OS yet. Add them in the app first.',
    }
  }

  const teamQuery = typeof input.team === 'string' ? input.team.trim() : ''
  let team: FranchiseRow | null = null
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
    team = matches[0]
  } else if (value.viewerFranchiseId) {
    team = franchises.find((f) => f.id === value.viewerFranchiseId) ?? null
  }
  if (!team) {
    return {
      ok: false,
      status: 400,
      error: staff
        ? 'Give the team, e.g. team:Alabama.'
        : "You don't hold a team in this dynasty yet. Staff can assign one with `/teams assign`.",
    }
  }
  if (!staff && value.viewerFranchiseId !== team.id) {
    return {
      ok: false,
      status: 403,
      error: 'You can only add or update players on your own team.',
    }
  }

  const name = typeof input.name === 'string' ? input.name.replace(/\s+/g, ' ').trim() : ''
  if (name.length < 2 || name.length > 60) {
    return { ok: false, status: 400, error: 'Give a player name of 2–60 characters.' }
  }

  const patch: Record<string, unknown> = {}
  if (typeof input.position === 'string' && input.position.trim()) {
    const position = input.position.trim().toUpperCase()
    if (position.length > 8) {
      return { ok: false, status: 400, error: 'Position must be 8 characters or fewer, e.g. QB.' }
    }
    patch.position = position
  }
  if (typeof input.class_year === 'string' && input.class_year.trim()) {
    const normalized = normalizeClassYear(input.class_year)
    if (!normalized) {
      return {
        ok: false,
        status: 400,
        error: 'Class year must be Freshman, Sophomore, Junior, Senior or Graduate.',
      }
    }
    patch.class_year = CLASS_YEAR_LABELS[normalized]
  }
  if (typeof input.dev_trait === 'string' && input.dev_trait.trim()) {
    const normalized = normalizeDevTrait(input.dev_trait)
    if (!normalized) {
      return {
        ok: false,
        status: 400,
        error: 'Dev trait must be Elite, Star, Impact, Normal or X-Factor.',
      }
    }
    patch.dev_trait = normalized
  }

  const optionalInt = (
    raw: unknown,
    min: number,
    max: number
  ): { ok: true; value: number | null } | { ok: false } => {
    if (raw === undefined || raw === null || raw === '') return { ok: true, value: null }
    const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim())
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) return { ok: false }
    return { ok: true, value: parsed }
  }

  const ovr = optionalInt(input.ovr, 40, 99)
  if (!ovr.ok) return { ok: false, status: 400, error: 'Overall must be a whole number from 40 to 99.' }
  if (ovr.value !== null) patch.ovr = ovr.value

  const jersey = optionalInt(input.jersey, 0, 99)
  if (!jersey.ok) {
    return { ok: false, status: 400, error: 'Jersey number must be a whole number from 0 to 99.' }
  }
  if (jersey.value !== null) patch.jersey_number = jersey.value

  const weight = optionalInt(input.weight, 100, 500)
  if (!weight.ok) {
    return { ok: false, status: 400, error: 'Weight must be a whole number from 100 to 500 pounds.' }
  }
  if (weight.value !== null) patch.weight = weight.value

  if (typeof input.height === 'string' && input.height.trim()) {
    const height = input.height.replace(/\s+/g, ' ').trim()
    if (height.length > 12) {
      return { ok: false, status: 400, error: 'Height must be 12 characters or fewer, e.g. 6\'2".' }
    }
    patch.height = height
  }
  if (typeof input.hometown === 'string' && input.hometown.trim()) {
    const hometown = input.hometown.replace(/\s+/g, ' ').trim()
    if (hometown.length > 60) {
      return { ok: false, status: 400, error: 'Hometown must be 60 characters or fewer.' }
    }
    patch.hometown = hometown
  }

  const columns =
    'id, name, position, class_year, ovr, jersey_number, height, weight, hometown, dev_trait, franchise_id, status'
  const now = new Date().toISOString()

  const { data: rosterData, error: rosterError } = await db()
    .from('players')
    .select(columns)
    .eq('league_id', leagueId)
    .eq('franchise_id', team.id)
  if (rosterError) return { ok: false, status: 500, error: rosterError.message }

  const existing = ((rosterData ?? []) as RosterPlayerRow[]).find(
    (player) => key(player.name) === key(name) && (!player.status || player.status === 'active')
  )

  const teamInfo = { id: team.id, name: team.name, abbreviation: team.abbreviation }

  if (existing) {
    if (Object.keys(patch).length === 0) {
      return {
        ok: false,
        status: 400,
        error:
          'Give at least one field to change: position, class_year, ovr, jersey, height, weight, hometown or dev_trait.',
      }
    }
    const { data: updated, error } = await db()
      .from('players')
      .update({ ...patch, updated_at: now })
      .eq('id', existing.id)
      .eq('league_id', leagueId)
      .select(columns)
      .single()
    if (error || !updated) {
      return { ok: false, status: 500, error: error?.message ?? 'Could not update the player.' }
    }
    const row = updated as RosterPlayerRow
    return {
      ok: true,
      value: {
        created: false,
        team: teamInfo,
        player: {
          id: row.id,
          name: row.name,
          position: row.position ?? null,
          class_year: row.class_year ?? null,
          ovr: row.ovr ?? null,
          jersey_number: row.jersey_number ?? null,
          height: row.height ?? null,
          weight: row.weight ?? null,
          hometown: row.hometown ?? null,
          dev_trait: row.dev_trait ?? null,
        },
      },
    }
  }

  const { data: inserted, error } = await db()
    .from('players')
    .insert({
      league_id: leagueId,
      franchise_id: team.id,
      name,
      status: 'active',
      ...patch,
      created_at: now,
      updated_at: now,
    })
    .select(columns)
    .single()
  if (error || !inserted) {
    return { ok: false, status: 500, error: error?.message ?? 'Could not add the player.' }
  }
  const row = inserted as RosterPlayerRow
  return {
    ok: true,
    value: {
      created: true,
      team: teamInfo,
      player: {
        id: row.id,
        name: row.name,
        position: row.position ?? null,
        class_year: row.class_year ?? null,
        ovr: row.ovr ?? null,
        jersey_number: row.jersey_number ?? null,
        height: row.height ?? null,
        weight: row.weight ?? null,
        hometown: row.hometown ?? null,
        dev_trait: row.dev_trait ?? null,
      },
    },
  }
}
