// src/lib/sportsboss/dispute-data.ts
//
// Data access for SportsBoss league disputes (rise_os.sportsboss_disputes).
// Server only: the app APIs and the Rise Dynasty bot's /dispute commands call
// these functions.
//
// Who may do what:
//   read a dispute, list, history   any signed-in member with league access
//   open a dispute                  an active coach, or a governor
//   cases / assign / decide         a governor (commissioner, admin, owner)

import { createAdminClient } from '@/lib/supabase/server'
import {
  isGovernanceAdmin,
  listAccessibleLeagues,
  type GovernanceActor,
  type LeagueHeader,
} from './data'
import {
  DISPUTE_STATUSES,
  canDecideDispute,
  normalizeNotifyStatus,
  validateDisputeDecision,
  validateDisputeInput,
  type DisputeCategory,
  type DisputeStatus,
} from './disputes'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

export interface DisputeRow {
  id: string
  league_id: string
  dispute_number: number
  title: string
  body: string
  category: DisputeCategory
  status: DisputeStatus
  filed_by_discord_id: string | null
  filed_by_name: string | null
  assigned_to_discord_id: string | null
  assigned_to_name: string | null
  decision: string | null
  decided_by_discord_id: string | null
  decided_by_name: string | null
  decided_at: string | null
  evidence_path: string | null
  evidence_filename: string | null
  ruling_channel_id: string | null
  ruling_message_id: string | null
  ruling_posted_at: string | null
  notify_status: string | null
  notify_at: string | null
  notify_error: string | null
  created_at: string
  updated_at: string
}

export interface DisputePanelRow {
  league_id: string
  panel_kind: string
  channel_id: string
  message_id: string
}

export interface LeagueDisputes {
  league: LeagueHeader
  viewer: { canManage: boolean; eligible: boolean }
  disputes: DisputeRow[]
  counts: Record<DisputeStatus, number>
}

async function getDisputeRow(id: string): Promise<Result<DisputeRow>> {
  const { data, error } = await db()
    .from('sportsboss_disputes')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) return { ok: false, status: 500, error: error.message }
  if (!data) return { ok: false, status: 404, error: 'Dispute not found' }
  return { ok: true, value: data as DisputeRow }
}

export async function getLeagueDisputes(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<LeagueDisputes>> {
  const accessible = await listAccessibleLeagues(actor)
  const league = accessible.find((l) => l.id === leagueId)
  if (!league) {
    return {
      ok: false,
      status: 403,
      error: 'You do not have access to this league in SportsBoss.',
    }
  }

  const { data, error } = await db()
    .from('sportsboss_disputes')
    .select('*')
    .eq('league_id', leagueId)
    .order('dispute_number', { ascending: false })
  if (error) return { ok: false, status: 500, error: error.message }

  const disputes = (data ?? []) as DisputeRow[]
  const counts = Object.fromEntries(
    DISPUTE_STATUSES.map((status) => [
      status,
      disputes.filter((row) => row.status === status).length,
    ])
  ) as Record<DisputeStatus, number>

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
      viewer: { canManage: league.canManage, eligible: league.eligible },
      disputes,
      counts,
    },
  }
}

export async function openDispute(
  leagueId: string,
  actor: GovernanceActor,
  input: {
    title?: unknown
    body?: unknown
    category?: unknown
    evidencePath?: string | null
    evidenceFilename?: string | null
  }
): Promise<Result<DisputeRow>> {
  const accessible = await listAccessibleLeagues(actor)
  const league = accessible.find((l) => l.id === leagueId)
  if (!league) {
    return {
      ok: false,
      status: 403,
      error: 'You do not have access to this league in SportsBoss.',
    }
  }
  if (!league.canManage && !league.eligible) {
    return {
      ok: false,
      status: 403,
      error: 'Only an active coach or a league commissioner can open a dispute.',
    }
  }

  const validated = validateDisputeInput(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  // Next number per league, like motions: two people opening at once collide
  // on the unique index, so retry with the next number.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data: latest, error: latestError } = await db()
      .from('sportsboss_disputes')
      .select('dispute_number')
      .eq('league_id', leagueId)
      .order('dispute_number', { ascending: false })
      .limit(1)
    if (latestError) return { ok: false, status: 500, error: latestError.message }

    const nextNumber =
      ((latest ?? []) as { dispute_number: number }[]).reduce(
        (max, row) => Math.max(max, row.dispute_number ?? 0),
        0
      ) + 1

    const { data: created, error: insertError } = await db()
      .from('sportsboss_disputes')
      .insert({
        league_id: leagueId,
        dispute_number: nextNumber,
        title: validated.value.title,
        body: validated.value.body,
        category: validated.value.category,
        status: 'open',
        filed_by_discord_id: actor.discordId ?? null,
        filed_by_name: actor.name ?? null,
        evidence_path: input.evidencePath ?? null,
        evidence_filename: input.evidenceFilename ?? null,
      })
      .select('id')
      .single()

    if (!insertError && created) {
      return getDisputeRow(created.id)
    }
    if (insertError && (insertError as { code?: string }).code !== '23505') {
      return { ok: false, status: 500, error: insertError.message }
    }
  }

  return { ok: false, status: 409, error: 'Could not reserve a dispute number. Try again.' }
}

export async function assignDispute(
  disputeId: string,
  actor: GovernanceActor,
  input: { assigneeDiscordId?: unknown; assigneeName?: unknown }
): Promise<Result<DisputeRow>> {
  const found = await getDisputeRow(disputeId)
  if (!found.ok) return found
  const dispute = found.value

  if (!(await isGovernanceAdmin(dispute.league_id, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can assign disputes.',
    }
  }
  if (!canDecideDispute(dispute.status)) {
    return { ok: false, status: 409, error: `This dispute is already ${dispute.status}.` }
  }

  const assigneeId =
    typeof input.assigneeDiscordId === 'string' ? input.assigneeDiscordId.trim() : ''
  if (!assigneeId) {
    return { ok: false, status: 400, error: 'Pick the staff member to assign the dispute to.' }
  }

  const assigneeIsStaff = await isGovernanceAdmin(dispute.league_id, { discordId: assigneeId })
  if (!assigneeIsStaff) {
    return {
      ok: false,
      status: 400,
      error: 'Pick a commissioner, admin or league owner to assign the dispute to.',
    }
  }

  const assigneeName =
    typeof input.assigneeName === 'string' && input.assigneeName.trim()
      ? input.assigneeName.trim()
      : null
  const now = new Date().toISOString()

  const { error } = await db()
    .from('sportsboss_disputes')
    .update({
      status: 'assigned',
      assigned_to_discord_id: assigneeId,
      assigned_to_name: assigneeName,
      updated_at: now,
    })
    .eq('id', dispute.id)
  if (error) return { ok: false, status: 500, error: error.message }

  return getDisputeRow(dispute.id)
}

export async function decideDispute(
  disputeId: string,
  actor: GovernanceActor,
  input: { decision?: unknown; outcome?: unknown }
): Promise<Result<DisputeRow>> {
  const found = await getDisputeRow(disputeId)
  if (!found.ok) return found
  const dispute = found.value

  if (!(await isGovernanceAdmin(dispute.league_id, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can decide a dispute.',
    }
  }
  if (!canDecideDispute(dispute.status)) {
    return { ok: false, status: 409, error: `This dispute is already ${dispute.status}.` }
  }

  const validated = validateDisputeDecision(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const now = new Date().toISOString()
  const { error } = await db()
    .from('sportsboss_disputes')
    .update({
      status: validated.value.outcome,
      decision: validated.value.decision,
      decided_by_discord_id: actor.discordId ?? null,
      decided_by_name: actor.name ?? null,
      decided_at: now,
      updated_at: now,
    })
    .eq('id', dispute.id)
  if (error) return { ok: false, status: 500, error: error.message }

  return getDisputeRow(dispute.id)
}

/** Save where the public ruling message was posted, for /dispute reconcile. */
export async function recordDisputeRuling(
  disputeId: string,
  actor: GovernanceActor,
  input: { channelId: string; messageId: string }
): Promise<Result<DisputeRow>> {
  const found = await getDisputeRow(disputeId)
  if (!found.ok) return found
  const dispute = found.value
  if (!(await isGovernanceAdmin(dispute.league_id, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can update a dispute ruling.',
    }
  }
  if (!input.channelId || !input.messageId) {
    return { ok: false, status: 400, error: 'Missing the channel or message id.' }
  }

  const now = new Date().toISOString()
  const { error } = await db()
    .from('sportsboss_disputes')
    .update({
      ruling_channel_id: input.channelId,
      ruling_message_id: input.messageId,
      ruling_posted_at: now,
      updated_at: now,
    })
    .eq('id', dispute.id)
  if (error) return { ok: false, status: 500, error: error.message }
  return getDisputeRow(dispute.id)
}

/** Save the outcome of the ruling DM so a failure can be retried. */
export async function recordDisputeNotification(
  disputeId: string,
  actor: GovernanceActor,
  input: { status: unknown; error?: string | null }
): Promise<Result<DisputeRow>> {
  const found = await getDisputeRow(disputeId)
  if (!found.ok) return found
  const dispute = found.value
  if (!(await isGovernanceAdmin(dispute.league_id, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can update dispute notifications.',
    }
  }
  const status = normalizeNotifyStatus(input.status)
  if (!status) {
    return { ok: false, status: 400, error: 'Unknown notification status.' }
  }

  const now = new Date().toISOString()
  const { error } = await db()
    .from('sportsboss_disputes')
    .update({
      notify_status: status,
      notify_at: now,
      notify_error: input.error ? String(input.error).slice(0, 300) : null,
      updated_at: now,
    })
    .eq('id', dispute.id)
  if (error) return { ok: false, status: 500, error: error.message }
  return getDisputeRow(dispute.id)
}

// ─── Saved Discord panel ────────────────────────────────────────────────

export async function getDisputePanel(
  leagueId: string
): Promise<Result<DisputePanelRow | null>> {
  const { data, error } = await db()
    .from('sportsboss_discord_panels')
    .select('league_id, panel_kind, channel_id, message_id')
    .eq('league_id', leagueId)
    .eq('panel_kind', 'dispute_support')
    .maybeSingle()
  if (error) return { ok: false, status: 500, error: error.message }
  return { ok: true, value: (data as DisputePanelRow | null) ?? null }
}

export async function saveDisputePanel(
  leagueId: string,
  actor: GovernanceActor,
  input: { channelId: string; messageId: string }
): Promise<Result<DisputePanelRow>> {
  if (!(await isGovernanceAdmin(leagueId, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or admin can save the support panel.',
    }
  }
  if (!input.channelId || !input.messageId) {
    return { ok: false, status: 400, error: 'Missing the channel or message id.' }
  }

  const { data, error } = await db()
    .from('sportsboss_discord_panels')
    .upsert(
      {
        league_id: leagueId,
        panel_kind: 'dispute_support',
        channel_id: input.channelId,
        message_id: input.messageId,
        updated_by: actor.discordId ?? null,
        updated_by_name: actor.name ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'league_id,panel_kind' }
    )
    .select('league_id, panel_kind, channel_id, message_id')
    .single()
  if (error || !data) {
    return { ok: false, status: 500, error: error?.message ?? 'Could not save the panel.' }
  }
  return { ok: true, value: data as DisputePanelRow }
}
