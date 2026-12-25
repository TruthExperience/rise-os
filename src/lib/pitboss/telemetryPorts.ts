/**
 * Steward-assigned UDP ports for the telemetry forwarder.
 *
 * The VM-side forwarder (telemetry-forwarder/, see README there) opens one UDP
 * socket per non-revoked `pitboss.telemetry_tokens.udp_port` and identifies the
 * driver from the port the packet arrived on, so a port assignment is all a
 * driver needs to start landing laps: no token, no IP map, no per-driver config
 * on the VM.
 *
 * One port per driver, not per league — a driver can only point F1 at a single
 * UDP port, and `telemetry_tokens.udp_port` is UNIQUE. `league_id` records which
 * league the assigning steward acted for; it does not scope the assignment.
 *
 * NOTE: pitboss.telemetry_tokens has no foreign keys, so PostgREST can't embed
 * drivers/leagues from it. Names are resolved with separate lookups below.
 */
import { createAdminClient } from '@/lib/supabase/server'
import { hasStewwardAccess, STEWARD_ROLES } from '@/lib/pitboss/stewardAccess'

export const TELEMETRY_PORT_MIN = 30000
export const TELEMETRY_PORT_MAX = 39999

export interface TelemetryAssignment {
  id: string
  driverId: string
  driverName: string | null
  leagueId: string | null
  leagueName: string | null
  /** Who issued the port. Null for assignments made before the audit column existed. */
  assignedByName: string | null
  udpPort: number
  createdAt: string
}

export interface TelemetryLeagueMember {
  driverId: string
  driverName: string | null
  assignment: TelemetryAssignment | null
}

interface AssignmentRow {
  id: string
  driver_id: string
  league_id: string | null
  udp_port: number
  created_at: string
  assigned_by: string | null
}

const ASSIGNMENT_COLUMNS = 'id, driver_id, league_id, udp_port, created_at, assigned_by'

/** League names for the given ids, keyed by id. */
async function leagueNameMap(ids: Array<string | null>): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))]
  if (unique.length === 0) return new Map()

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('leagues')
    .select('id, name')
    .in('id', unique)

  if (error) throw error
  return new Map((data ?? []).map((l: any) => [l.id as string, (l.name as string) ?? '']))
}

/**
 * Names for the given driver ids, keyed by id. display_name first, then the
 * Discord username: plenty of drivers have no display_name, and a steward shown
 * as a raw UUID is no audit trail at all.
 */
async function driverNameMap(ids: Array<string | null>): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))]
  if (unique.length === 0) return new Map()

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('drivers')
    .select('id, display_name, discord_username')
    .in('id', unique)

  if (error) throw error
  return new Map(
    (data ?? []).map((d: any) => [d.id as string, (d.display_name || d.discord_username || '') as string])
  )
}

/** Resolve league and issuer names for a batch of assignment rows. */
async function decorateAssignments(rows: AssignmentRow[]): Promise<TelemetryAssignment[]> {
  const [leagueNames, driverNames] = await Promise.all([
    leagueNameMap(rows.map((r) => r.league_id)),
    driverNameMap(rows.map((r) => r.assigned_by)),
  ])

  return rows.map((row) => ({
    id: row.id,
    driverId: row.driver_id,
    driverName: null,
    leagueId: row.league_id ?? null,
    leagueName: row.league_id ? leagueNames.get(row.league_id) ?? null : null,
    assignedByName: (row.assigned_by && driverNames.get(row.assigned_by)) || null,
    udpPort: row.udp_port,
    createdAt: row.created_at,
  }))
}

/** Active (non-revoked) port assignments belonging to one driver. */
export async function listAssignmentsForDriver(driverId: string): Promise<TelemetryAssignment[]> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .select(ASSIGNMENT_COLUMNS)
    .eq('driver_id', driverId)
    .not('udp_port', 'is', null)
    .is('revoked_at', null)
    .order('created_at', { ascending: true })

  if (error) throw error

  return decorateAssignments((data ?? []) as AssignmentRow[])
}

/**
 * Leagues where this driver may assign telemetry ports, i.e. the ones they have
 * steward access in. Reuses hasStewwardAccess so this can't drift from the rest
 * of the steward tooling.
 */
export async function getStewardLeagues(
  driverId: string
): Promise<Array<{ id: string; name: string }>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('driver_leagues')
    .select('league_id, league:league_id(id, name)')
    .eq('driver_id', driverId)

  if (error) throw error

  const leagues = new Map<string, string>()
  for (const row of (data ?? []) as any[]) {
    if (row.league?.id) leagues.set(row.league.id, row.league.name ?? '')
  }

  // A steward licence grants access even without a driver_leagues row, so
  // include those leagues too (hasStewwardAccess checks the same role codes).
  const { data: licences, error: licenceError } = await admin
    .schema('pitboss')
    .from('licences')
    .select('league_id')
    .eq('driver_id', driverId)
    .eq('status', 'active')
    .in('role_code', STEWARD_ROLES)
  if (licenceError) throw licenceError
  const licenceLeagueIds = [
    ...new Set(
      ((licences ?? []) as any[])
        .map((row) => row.league_id as string | null)
        .filter((id): id is string => !!id && !leagues.has(id))
    ),
  ]
  if (licenceLeagueIds.length > 0) {
    const { data: licenceLeagues, error: leagueError } = await admin
      .schema('pitboss')
      .from('leagues')
      .select('id, name')
      .in('id', licenceLeagueIds)
    if (leagueError) throw leagueError
    for (const league of (licenceLeagues ?? []) as any[]) {
      leagues.set(league.id, league.name ?? '')
    }
  }

  const checks = await Promise.all(
    [...leagues].map(async ([id, name]) => ({
      id,
      name,
      allowed: await hasStewwardAccess(admin, driverId, id),
    }))
  )

  return checks
    .filter((l) => l.allowed)
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Every member of a league, with their existing assignment when they have one. */
export async function listLeagueMembers(leagueId: string): Promise<TelemetryLeagueMember[]> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('driver_leagues')
    // 103 of 1112 drivers have no display_name, so fall back to the Discord
    // username rather than surfacing a raw UUID in the steward list.
    .select('driver_id, driver:driver_id(display_name, discord_username)')
    .eq('league_id', leagueId)

  if (error) throw error

  const { data: assignmentRows, error: assignmentError } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .select(ASSIGNMENT_COLUMNS)
    .eq('league_id', leagueId)
    .not('udp_port', 'is', null)
    .is('revoked_at', null)

  if (assignmentError) throw assignmentError

  const { data: league } = await admin
    .schema('pitboss')
    .from('leagues')
    .select('name')
    .eq('id', leagueId)
    .maybeSingle()

  const byDriver = new Map<string, TelemetryAssignment>()
  // decorateAssignments resolves the issuer's name too, so the steward list can
  // show who handed out each port.
  for (const assignment of await decorateAssignments((assignmentRows ?? []) as AssignmentRow[])) {
    byDriver.set(assignment.driverId, assignment)
  }

  const seen = new Set<string>()
  const members: TelemetryLeagueMember[] = []
  for (const row of (data ?? []) as any[]) {
    if (!row.driver_id || seen.has(row.driver_id)) continue
    seen.add(row.driver_id)
    const assignment = byDriver.get(row.driver_id) ?? null
    const name = row.driver?.display_name || row.driver?.discord_username || null
    members.push({
      driverId: row.driver_id,
      driverName: name,
      assignment: assignment ? { ...assignment, driverName: name } : null,
    })
  }

  return members.sort((a, b) => (a.driverName ?? '').localeCompare(b.driverName ?? ''))
}

/** Lowest free port in the forwarder's range, or null when the range is full. */
async function nextFreePort(): Promise<number | null> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .select('udp_port')
    .not('udp_port', 'is', null)
    .is('revoked_at', null)

  if (error) throw error

  const used = new Set<number>((data ?? []).map((r: any) => r.udp_port as number))
  for (let port = TELEMETRY_PORT_MIN; port <= TELEMETRY_PORT_MAX; port++) {
    if (!used.has(port)) return port
  }
  return null
}

export type AssignResult =
  | { ok: true; assignment: TelemetryAssignment; created: boolean }
  | { ok: false; error: 'forbidden' | 'not_member' | 'no_ports' | 'failed' }

/**
 * Assign a telemetry port to a league member. Idempotent: a driver who already
 * holds an active port gets that port back instead of a second one.
 */
export async function assignTelemetryPort(params: {
  actorDriverId: string
  leagueId: string
  driverId: string
}): Promise<AssignResult> {
  const { actorDriverId, leagueId, driverId } = params
  const admin = createAdminClient()

  if (!(await hasStewwardAccess(admin, actorDriverId, leagueId))) {
    return { ok: false, error: 'forbidden' }
  }

  const { data: membership, error: membershipError } = await admin
    .schema('pitboss')
    .from('driver_leagues')
    .select('driver_id')
    .eq('driver_id', driverId)
    .eq('league_id', leagueId)
    .maybeSingle()

  if (membershipError) return { ok: false, error: 'failed' }
  if (!membership) return { ok: false, error: 'not_member' }

  const { data: existing, error: existingError } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .select(ASSIGNMENT_COLUMNS)
    .eq('driver_id', driverId)
    .not('udp_port', 'is', null)
    .is('revoked_at', null)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (existingError) return { ok: false, error: 'failed' }

  if (existing) {
    // Hand back the existing port and leave assigned_by alone: the audit trail
    // records who originally issued it, not who pressed the button today.
    const [assignment] = await decorateAssignments([existing as AssignmentRow])
    return { ok: true, assignment, created: false }
  }

  // Retry on a lost race: another steward can claim the same lowest free port
  // between nextFreePort() and the insert, and udp_port is UNIQUE.
  for (let attempt = 0; attempt < 5; attempt++) {
    const port = await nextFreePort()
    if (port === null) return { ok: false, error: 'no_ports' }

    const { data, error } = await admin
      .schema('pitboss')
      .from('telemetry_tokens')
      .insert({
        driver_id: driverId,
        league_id: leagueId,
        udp_port: port,
        label: 'web',
        assigned_by: actorDriverId,
      })
      .select(ASSIGNMENT_COLUMNS)
      .maybeSingle()

    if (!error && data) {
      const [assignment] = await decorateAssignments([data as AssignmentRow])
      return { ok: true, assignment, created: true }
    }

    // 23505 = unique_violation on udp_port; anything else is a real failure.
    if (error && error.code !== '23505') {
      console.error('[telemetry-ports] assign failed:', error.message)
      return { ok: false, error: 'failed' }
    }
  }

  return { ok: false, error: 'no_ports' }
}

/** Revoke an assignment. Only a steward of the league it was issued for may do so. */
export async function revokeTelemetryPort(params: {
  actorDriverId: string
  id: string
}): Promise<{ ok: true } | { ok: false; error: 'not_found' | 'forbidden' | 'failed' }> {
  const { actorDriverId, id } = params
  const admin = createAdminClient()

  const { data: row, error } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .select('id, league_id, revoked_at')
    .eq('id', id)
    .maybeSingle()

  if (error) return { ok: false, error: 'failed' }
  if (!row) return { ok: false, error: 'not_found' }
  if (row.revoked_at) return { ok: true }
  if (!row.league_id) return { ok: false, error: 'forbidden' }

  if (!(await hasStewwardAccess(admin, actorDriverId, row.league_id))) {
    return { ok: false, error: 'forbidden' }
  }

  const { error: updateError } = await admin
    .schema('pitboss')
    .from('telemetry_tokens')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', id)

  if (updateError) {
    console.error('[telemetry-ports] revoke failed:', updateError.message)
    return { ok: false, error: 'failed' }
  }
  return { ok: true }
}
