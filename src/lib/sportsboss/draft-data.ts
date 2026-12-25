// src/lib/sportsboss/draft-data.ts
//
// Data access for the SportsBoss Draft module (rise_os.sportsboss_drafts and
// rise_os.sportsboss_draft_picks). Server-only: every function uses the
// service-role client and returns a plain result object instead of throwing so
// API routes can report the reason.
//
// Who may do what:
//   read a draft       any signed-in member with access to the league
//   create a draft     a governor (league commissioner / dynasty admin / racing
//                      owner — the same rule as motions)
//   make a pick        a governor, or the active coach whose team is on the clock
//   undo the last pick a governor

import { createAdminClient } from '@/lib/supabase/server'
import { getGameTitle, isSimRacing, sportEmoji, sportLabel } from '@/lib/games/titles'
import { getCoach, getDynasty, listTeams } from '@/lib/dynasty/store'
import type { Dynasty } from '@/lib/dynasty/types'
import { listAccessibleLeagues, type GovernanceActor, type LeagueHeader } from './data'
import {
  onClock,
  pickSlot,
  readTeamOrder,
  totalPicks,
  validateDraftInput,
  validatePickInput,
  type DraftTeamRef,
} from './draft'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

export interface DraftRow {
  id: string
  league_id: string
  name: string
  season_number: number
  rounds: number
  status: 'open' | 'complete'
  team_order: unknown
  created_by: string | null
  created_by_name: string | null
  created_at: string
  updated_at: string
}

export interface DraftPickRow {
  id: string
  draft_id: string
  pick_number: number
  round: number
  team_id: string | null
  team_name: string
  player_name: string
  position: string | null
  picked_by: string | null
  picked_by_name: string | null
  created_at: string
}

export interface DraftPickView {
  id: string
  pick_number: number
  round: number
  pick_in_round: number
  team_name: string
  player_name: string
  position: string | null
  picked_by_name: string | null
  created_at: string
}

export interface DraftView {
  id: string
  league_id: string
  name: string
  season_number: number
  rounds: number
  status: 'open' | 'complete'
  team_order: DraftTeamRef[]
  picks: DraftPickView[]
  total_picks: number
  next_pick_number: number | null
  on_clock: DraftTeamRef | null
  can_pick: boolean
  can_undo: boolean
  created_at: string
}

export interface LeagueDrafts {
  league: LeagueHeader
  canManage: boolean
  viewer_team: DraftTeamRef | null
  drafts: DraftView[]
}

function buildPickViews(order: DraftTeamRef[], picks: DraftPickRow[]): DraftPickView[] {
  return picks.map((pick) => {
    const slot = pickSlot(order.length, pick.pick_number)
    return {
      id: pick.id,
      pick_number: pick.pick_number,
      round: pick.round,
      pick_in_round: slot?.pickInRound ?? pick.pick_number,
      team_name: pick.team_name,
      player_name: pick.player_name,
      position: pick.position,
      picked_by_name: pick.picked_by_name,
      created_at: pick.created_at,
    }
  })
}

function buildView(
  row: DraftRow,
  picks: DraftPickRow[],
  options: { canManage: boolean; viewerTeamId: string | null }
): DraftView {
  const order = readTeamOrder(row.team_order)
  const total = totalPicks(order.length, row.rounds)
  const lastPick = picks.reduce((max, pick) => Math.max(max, pick.pick_number), 0)
  const nextPick = row.status === 'open' && lastPick < total ? lastPick + 1 : null
  const current = nextPick ? onClock(order, nextPick, row.rounds) : null
  const isMyPick = Boolean(
    current && options.viewerTeamId && current.id === options.viewerTeamId
  )

  return {
    id: row.id,
    league_id: row.league_id,
    name: row.name,
    season_number: row.season_number,
    rounds: row.rounds,
    status: row.status,
    team_order: order,
    picks: buildPickViews(order, picks),
    total_picks: total,
    next_pick_number: nextPick,
    on_clock: current,
    can_pick: row.status === 'open' && nextPick !== null && (options.canManage || isMyPick),
    can_undo: options.canManage && picks.length > 0,
    created_at: row.created_at,
  }
}

async function leagueContext(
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
      error: 'Drafts are for team-sport leagues. Racing leagues use PitBoss.',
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
        label: sportLabel(league.sport),
        emoji: sportEmoji(league.sport),
      },
      canManage: league.canManage,
    },
  }
}

async function loadPicks(draftIds: string[]): Promise<Result<DraftPickRow[]>> {
  if (draftIds.length === 0) return { ok: true, value: [] }
  const { data, error } = await db()
    .from('sportsboss_draft_picks')
    .select('*')
    .in('draft_id', draftIds)
    .order('pick_number', { ascending: true })
  if (error) return { ok: false, status: 500, error: error.message }
  return { ok: true, value: (data ?? []) as DraftPickRow[] }
}

export async function getLeagueDrafts(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<LeagueDrafts>> {
  const context = await leagueContext(leagueId, actor)
  if (!context.ok) return context
  const { league, canManage } = context.value

  const { data: drafts, error } = await db()
    .from('sportsboss_drafts')
    .select('*')
    .eq('league_id', leagueId)
    .order('created_at', { ascending: false })
  if (error) return { ok: false, status: 500, error: error.message }

  const rows = (drafts ?? []) as DraftRow[]
  const picksResult = await loadPicks(rows.map((row) => row.id))
  if (!picksResult.ok) return picksResult

  const picksByDraft = new Map<string, DraftPickRow[]>()
  for (const pick of picksResult.value) {
    const list = picksByDraft.get(pick.draft_id) ?? []
    list.push(pick)
    picksByDraft.set(pick.draft_id, list)
  }

  // The viewer's team, so the page can say "You are on the clock".
  let viewerTeam: DraftTeamRef | null = null
  const dynastyResult = await getDynasty(leagueId)
  if (dynastyResult.ok && dynastyResult.value && actor.discordId) {
    const dynasty = dynastyResult.value
    const coach = await getCoach(dynasty.id, actor.discordId)
    if (coach.ok && coach.value?.status === 'active' && coach.value.team_id) {
      viewerTeam = {
        id: coach.value.team_id,
        name: coach.value.display_name ?? 'Your team',
      }
      const teams = await listTeams(dynasty.id)
      if (teams.ok) {
        const team = teams.value.find((t) => t.id === coach.value?.team_id)
        if (team) viewerTeam = { id: team.id, name: team.name }
      }
    }
  }

  const views = rows.map((row) =>
    buildView(row, picksByDraft.get(row.id) ?? [], {
      canManage,
      viewerTeamId: viewerTeam?.id ?? null,
    })
  )

  return {
    ok: true,
    value: { league, canManage, viewer_team: viewerTeam, drafts: views },
  }
}

export async function createDraft(
  leagueId: string,
  actor: GovernanceActor,
  input: { name?: unknown; rounds?: unknown }
): Promise<Result<DraftView>> {
  const context = await leagueContext(leagueId, actor)
  if (!context.ok) return context
  if (!context.value.canManage) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can create a draft.',
    }
  }

  // Default the round count to the game title's real draft length (Madden 7,
  // NBA 2K 2, MLB 20, NHL 7). Games without a draft fall back to 3 rounds.
  const title = getGameTitle(context.value.league.sport)
  const defaultRounds = title?.roster.draftRounds ?? null
  const validated = validateDraftInput({
    name: input.name,
    rounds:
      input.rounds === undefined || input.rounds === null || input.rounds === ''
        ? defaultRounds ?? undefined
        : input.rounds,
  })
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const dynastyResult = await getDynasty(leagueId)
  if (!dynastyResult.ok) return { ok: false, status: 500, error: dynastyResult.error }
  const dynasty: Dynasty | null = dynastyResult.value
  if (!dynasty) {
    return {
      ok: false,
      status: 409,
      error: 'This league has no dynasty yet. Create it in Discord with /dynasty create first.',
    }
  }

  const teamsResult = await listTeams(dynasty.id)
  if (!teamsResult.ok) return { ok: false, status: 500, error: teamsResult.error }
  const teams = teamsResult.value
  if (teams.length === 0) {
    return {
      ok: false,
      status: 409,
      error: 'This dynasty has no teams yet. A commissioner can add them with /teams sync.',
    }
  }

  const order: DraftTeamRef[] = teams.map((team) => ({ id: team.id, name: team.name }))

  const { data: created, error } = await db()
    .from('sportsboss_drafts')
    .insert({
      league_id: leagueId,
      name: validated.name,
      season_number: dynasty.season_number,
      rounds: validated.rounds,
      status: 'open',
      team_order: order,
      created_by: actor.discordId ?? actor.userId ?? null,
      created_by_name: actor.name ?? null,
    })
    .select('*')
    .single()
  if (error || !created) {
    return { ok: false, status: 500, error: error?.message ?? 'Could not create the draft.' }
  }

  return {
    ok: true,
    value: buildView(created as DraftRow, [], {
      canManage: true,
      viewerTeamId: null,
    }),
  }
}

async function draftForActor(
  draftId: string,
  actor: GovernanceActor
): Promise<
  Result<{
    draft: DraftRow
    canManage: boolean
    viewerTeamId: string | null
  }>
> {
  const { data, error } = await db()
    .from('sportsboss_drafts')
    .select('*')
    .eq('id', draftId)
    .maybeSingle()
  if (error) return { ok: false, status: 500, error: error.message }
  if (!data) return { ok: false, status: 404, error: 'Draft not found' }
  const draft = data as DraftRow

  const context = await leagueContext(draft.league_id, actor)
  if (!context.ok) return context

  let viewerTeamId: string | null = null
  const dynastyResult = await getDynasty(draft.league_id)
  if (dynastyResult.ok && dynastyResult.value && actor.discordId) {
    const coach = await getCoach(dynastyResult.value.id, actor.discordId)
    if (coach.ok && coach.value?.status === 'active' && coach.value.team_id) {
      viewerTeamId = coach.value.team_id
    }
  }

  return {
    ok: true,
    value: { draft, canManage: context.value.canManage, viewerTeamId },
  }
}

export async function recordPick(
  draftId: string,
  actor: GovernanceActor,
  input: { player_name?: unknown; position?: unknown }
): Promise<Result<DraftView>> {
  const found = await draftForActor(draftId, actor)
  if (!found.ok) return found
  const { draft, canManage, viewerTeamId } = found.value

  if (draft.status !== 'open') {
    return { ok: false, status: 409, error: 'This draft is complete.' }
  }

  const order = readTeamOrder(draft.team_order)
  const total = totalPicks(order.length, draft.rounds)
  if (order.length === 0 || total === 0) {
    return { ok: false, status: 409, error: 'This draft has no teams in its order.' }
  }

  const validated = validatePickInput(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const existing = await db()
    .from('sportsboss_draft_picks')
    .select('pick_number')
    .eq('draft_id', draft.id)
    .order('pick_number', { ascending: false })
    .limit(1)
  if (existing.error) {
    return { ok: false, status: 500, error: existing.error.message }
  }
  const lastPick = ((existing.data ?? []) as { pick_number: number }[]).reduce(
    (max, row) => Math.max(max, row.pick_number ?? 0),
    0
  )
  const nextNumber = lastPick + 1
  if (nextNumber > total) {
    return { ok: false, status: 409, error: 'All picks in this draft are already made.' }
  }

  const slot = pickSlot(order.length, nextNumber)
  const team = slot ? order[slot.teamIndex] : null
  if (!slot || !team) {
    return { ok: false, status: 409, error: 'Could not tell which team is on the clock.' }
  }

  const isMyPick = Boolean(viewerTeamId && team.id === viewerTeamId)
  if (!canManage && !isMyPick) {
    return {
      ok: false,
      status: 403,
      error: `It is ${team.name}'s pick. Only that team's coach or a governor can record it.`,
    }
  }

  const { error: insertError } = await db()
    .from('sportsboss_draft_picks')
    .insert({
      draft_id: draft.id,
      pick_number: nextNumber,
      round: slot.round,
      team_id: team.id,
      team_name: team.name,
      player_name: validated.playerName,
      position: validated.position,
      picked_by: actor.discordId ?? actor.userId ?? null,
      picked_by_name: actor.name ?? null,
    })
  if (insertError) {
    const code = (insertError as { code?: string }).code
    if (code === '23505') {
      return {
        ok: false,
        status: 409,
        error: 'That pick was just taken, or the player is already drafted. Refresh and try again.',
      }
    }
    return { ok: false, status: 500, error: insertError.message }
  }

  if (nextNumber >= total) {
    const { error: completeError } = await db()
      .from('sportsboss_drafts')
      .update({ status: 'complete' })
      .eq('id', draft.id)
    if (completeError) {
      return { ok: false, status: 500, error: completeError.message }
    }
  }

  const picksResult = await loadPicks([draft.id])
  if (!picksResult.ok) return picksResult

  return {
    ok: true,
    value: buildView(
      nextNumber >= total ? { ...draft, status: 'complete' } : draft,
      picksResult.value,
      { canManage, viewerTeamId }
    ),
  }
}

export async function undoLastPick(
  draftId: string,
  actor: GovernanceActor
): Promise<Result<DraftView>> {
  const found = await draftForActor(draftId, actor)
  if (!found.ok) return found
  const { draft, canManage, viewerTeamId } = found.value
  if (!canManage) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can undo a pick.',
    }
  }

  const { data: latest, error: latestError } = await db()
    .from('sportsboss_draft_picks')
    .select('id')
    .eq('draft_id', draft.id)
    .order('pick_number', { ascending: false })
    .limit(1)
  if (latestError) return { ok: false, status: 500, error: latestError.message }
  const last = ((latest ?? []) as { id: string }[])[0]
  if (!last) {
    return { ok: false, status: 409, error: 'This draft has no picks to undo.' }
  }

  const { error: deleteError } = await db()
    .from('sportsboss_draft_picks')
    .delete()
    .eq('id', last.id)
  if (deleteError) return { ok: false, status: 500, error: deleteError.message }

  let nextStatus = draft.status
  if (draft.status === 'complete') {
    const { error: reopenError } = await db()
      .from('sportsboss_drafts')
      .update({ status: 'open' })
      .eq('id', draft.id)
    if (reopenError) return { ok: false, status: 500, error: reopenError.message }
    nextStatus = 'open'
  }

  const picksResult = await loadPicks([draft.id])
  if (!picksResult.ok) return picksResult

  return {
    ok: true,
    value: buildView(
      { ...draft, status: nextStatus },
      picksResult.value,
      { canManage, viewerTeamId }
    ),
  }
}

/** Clears every pick and reopens a completed draft. Governor only. */
export async function resetDraft(
  draftId: string,
  actor: GovernanceActor
): Promise<Result<DraftView>> {
  const found = await draftForActor(draftId, actor)
  if (!found.ok) return found
  const { draft, canManage, viewerTeamId } = found.value
  if (!canManage) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can reset a draft.',
    }
  }

  const { error: pickError } = await db()
    .from('sportsboss_draft_picks')
    .delete()
    .eq('draft_id', draft.id)
  if (pickError) return { ok: false, status: 500, error: pickError.message }

  const { error: draftError } = await db()
    .from('sportsboss_drafts')
    .update({ status: 'open' })
    .eq('id', draft.id)
  if (draftError) return { ok: false, status: 500, error: draftError.message }

  return {
    ok: true,
    value: buildView({ ...draft, status: 'open' }, [], {
      canManage,
      viewerTeamId,
    }),
  }
}

/** Deletes a draft and its picks. Governor only. */
export async function deleteDraft(
  draftId: string,
  actor: GovernanceActor
): Promise<Result<{ id: string }>> {
  const found = await draftForActor(draftId, actor)
  if (!found.ok) return found
  const { draft, canManage } = found.value
  if (!canManage) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can delete a draft.',
    }
  }

  const { error } = await db().from('sportsboss_drafts').delete().eq('id', draft.id)
  if (error) return { ok: false, status: 500, error: error.message }
  return { ok: true, value: { id: draft.id } }
}
