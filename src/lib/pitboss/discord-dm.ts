// Phase 5 — logged Discord DMs for cert pass results and event attendance.
// Server-only. Each DM is sent and written to pitboss.discord_dm_log once per
// event and recipient, so a retry or a duplicate hook never logs it twice.
import { waitUntil } from '@vercel/functions'
import { sendDirectMessage } from '@/lib/discord/tickets'
import {
  buildDmDedupeKey,
  formatCertPassDm,
  formatCheckinChangeDm,
} from './discord-bot'

const MAX_CONTENT = 1800

interface DmLogRow {
  league_id: string | null
  kind: string
  recipient_discord_id: string
  ok: boolean
  error: string | null
  context: Record<string, unknown>
  dedupe_key: string | null
}

interface SendLoggedDmInput {
  leagueId: string | null
  kind: string
  discordUserId: string
  content: string
  context?: Record<string, unknown>
  /** Stable id for this notification event (Discord interaction id or certification id). */
  eventId?: string | null
}

export async function sendLoggedDm(
  supabase: any,
  input: SendLoggedDmInput
): Promise<boolean> {
  const dedupeKey = buildDmDedupeKey(input.kind, input.eventId, input.discordUserId)
  const row: DmLogRow = {
    league_id: input.leagueId,
    kind: input.kind,
    recipient_discord_id: input.discordUserId,
    ok: false,
    error: null,
    context: input.context ?? {},
    dedupe_key: dedupeKey,
  }

  // Claim the event before sending. A duplicate trigger (for example a Discord
  // interaction retry) hits the dedupe_key index and stops here, so the DM is
  // sent and logged only once.
  let logId: string | null = null
  let claimFailed = false
  if (dedupeKey) {
    const { data, error } = await supabase
      .schema('pitboss')
      .from('discord_dm_log')
      .insert(row)
      .select('id')
      .single()
    if (error) {
      if (error.code === '23505') return false
      claimFailed = true
      console.error('[discord-dm] log claim failed:', error.message)
    } else {
      logId = data?.id ?? null
    }
  }

  const tokenSet = Boolean(process.env.PITBOSS_DISCORD_BOT_TOKEN)
  let ok = false
  let error: string | null = tokenSet ? null : 'PITBOSS_DISCORD_BOT_TOKEN not set'

  if (tokenSet) {
    try {
      ok = await sendDirectMessage(input.discordUserId, input.content.slice(0, MAX_CONTENT))
      if (!ok) error = 'Discord rejected the DM (DMs may be disabled)'
    } catch (err) {
      error = err instanceof Error ? err.message : String(err)
    }
  }

  if (logId) {
    const { error: updateError } = await supabase
      .schema('pitboss')
      .from('discord_dm_log')
      .update({ ok, error })
      .eq('id', logId)
    if (updateError) console.error('[discord-dm] log update failed:', updateError.message)
    return ok
  }

  // No dedupe key, or the claim insert failed before sending: write the single
  // result row now. A duplicate key means another request already logged it.
  const { error: insertError } = await supabase
    .schema('pitboss')
    .from('discord_dm_log')
    .insert({ ...row, dedupe_key: claimFailed ? null : dedupeKey, ok, error })
  if (insertError && insertError.code !== '23505') {
    console.error('[discord-dm] log insert failed:', insertError.message)
  }
  return ok
}

export async function getLeagueAdminDiscordIds(
  supabase: any,
  leagueId: string
): Promise<string[]> {
  const ids = new Set<string>()
  const { data: rows, error } = await supabase
    .schema('pitboss')
    .from('driver_leagues')
    .select('is_owner, is_co_owner, is_commissioner, drivers(discord_id)')
    .eq('league_id', leagueId)

  if (!error) {
    for (const row of (rows ?? []) as any[]) {
      if (row.is_owner || row.is_co_owner || row.is_commissioner) {
        const discordId = row.drivers?.discord_id
        if (discordId) ids.add(String(discordId))
      }
    }
  } else {
    console.error('[discord-dm] admin lookup failed:', error.message)
  }

  if (ids.size === 0) {
    const { data: league } = await supabase
      .schema('rise_os')
      .from('leagues')
      .select('commissioner_id')
      .eq('id', leagueId)
      .maybeSingle()
    if (league?.commissioner_id) {
      const { data: comm } = await supabase
        .schema('pitboss')
        .from('drivers')
        .select('discord_id')
        .eq('id', league.commissioner_id)
        .maybeSingle()
      if (comm?.discord_id) ids.add(String(comm.discord_id))
    }
  }

  return [...ids]
}

interface CertificationPassDmInput {
  supabase: any
  leagueId: string
  driverId: string
  roleCode: string
  licenceNumber: string | null
  score: number
  certificationId?: string | null
}

export async function notifyCertificationPass(
  input: CertificationPassDmInput
): Promise<number> {
  const { supabase, leagueId, driverId, roleCode } = input
  const [{ data: league }, { data: driver }, { data: roleReq }] = await Promise.all([
    supabase.schema('rise_os').from('leagues').select('name').eq('id', leagueId).maybeSingle(),
    supabase
      .schema('pitboss')
      .from('drivers')
      .select('display_name, discord_username')
      .eq('id', driverId)
      .maybeSingle(),
    supabase
      .schema('pitboss')
      .from('role_requirements')
      .select('role_name')
      .eq('league_id', leagueId)
      .eq('role_code', roleCode)
      .maybeSingle(),
  ])

  const admins = await getLeagueAdminDiscordIds(supabase, leagueId)
  if (admins.length === 0) return 0

  const content = formatCertPassDm({
    leagueName: league?.name ?? 'League',
    driverName: driver?.display_name ?? driver?.discord_username ?? 'Driver',
    roleCode,
    roleName: roleReq?.role_name ?? roleCode,
    score: input.score,
    licenceNumber: input.licenceNumber,
  })

  const results = await Promise.all(
    admins.map((id) =>
      sendLoggedDm(supabase, {
        leagueId,
        kind: 'cert_pass',
        discordUserId: id,
        content,
        eventId: input.certificationId ?? null,
        context: {
          driver_id: driverId,
          role_code: roleCode,
          licence_number: input.licenceNumber,
          certification_id: input.certificationId ?? null,
        },
      })
    )
  )
  return results.filter(Boolean).length
}

/**
 * Fires the cert pass DM after the exam response. waitUntil keeps the work
 * alive on Vercel, so a slow Discord call never delays the result returned to
 * the driver.
 */
export function queueCertificationPassDm(input: CertificationPassDmInput): void {
  const work = notifyCertificationPass(input).catch((err) =>
    console.error('[discord-dm] cert pass DM failed:', err)
  )
  try {
    waitUntil(work)
  } catch {
    // Not inside a Vercel request context (for example a local script):
    // the promise still runs on its own.
    void work
  }
}

export async function notifyCheckinStatusChange(input: {
  supabase: any
  leagueId: string
  roundId: string
  driverId: string
  status: string
  eventId?: string | null
}): Promise<number> {
  const { supabase, leagueId, roundId, driverId } = input
  const [{ data: league }, { data: round }, { data: driver }] = await Promise.all([
    supabase.schema('rise_os').from('leagues').select('name').eq('id', leagueId).maybeSingle(),
    supabase
      .schema('rise_os')
      .from('calendar_rounds')
      .select('name, round_number')
      .eq('id', roundId)
      .maybeSingle(),
    supabase
      .schema('pitboss')
      .from('drivers')
      .select('display_name, discord_username')
      .eq('id', driverId)
      .maybeSingle(),
  ])

  const admins = await getLeagueAdminDiscordIds(supabase, leagueId)
  if (admins.length === 0) return 0

  const roundName = round?.name
    ? `Round ${round.round_number ?? ''} — ${round.name}`.replace('Round  —', 'Round —')
    : 'the round'

  const content = formatCheckinChangeDm({
    leagueName: league?.name ?? 'League',
    roundName,
    driverName: driver?.display_name ?? driver?.discord_username ?? 'Driver',
    status: input.status,
  })

  const results = await Promise.all(
    admins.map((id) =>
      sendLoggedDm(supabase, {
        leagueId,
        kind: 'checkin_status',
        discordUserId: id,
        content,
        eventId: input.eventId ?? null,
        context: { round_id: roundId, driver_id: driverId, status: input.status },
      })
    )
  )
  return results.filter(Boolean).length
}
