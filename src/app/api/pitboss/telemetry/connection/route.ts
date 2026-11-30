// src/app/api/pitboss/telemetry/connection/route.ts
//
// The driver-facing half of telemetry port issuance.
//
//   GET                  -> the caller's own UDP host + assigned port(s)
//   GET ?league_id=      -> steward view: every member of that league and their port
//   POST {league_id, driver_id} -> steward assigns a port (idempotent per driver)
//   DELETE {id}          -> steward revokes a port
//
// The VM forwarder discovers ports from pitboss.telemetry_tokens (see
// GET /api/pitboss/telemetry/ingest), so an assignment here is live within a
// minute — no VM restart, no per-driver configuration.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { hasStewwardAccess } from '@/lib/pitboss/stewardAccess'
import {
  assignTelemetryPort,
  listAssignmentsForDriver,
  listLeagueMembers,
  revokeTelemetryPort,
} from '@/lib/pitboss/telemetryPorts'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const host = process.env.TELEMETRY_UDP_HOST?.trim() || null
  const leagueId = req.nextUrl.searchParams.get('league_id')

  try {
    if (leagueId) {
      const admin = createAdminClient()
      if (!(await hasStewwardAccess(admin, driver.id, leagueId))) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
      }
      return NextResponse.json(
        { role: 'steward', host, leagueId, members: await listLeagueMembers(leagueId) },
        { headers: noStore }
      )
    }

    return NextResponse.json(
      { role: 'driver', host, assignments: await listAssignmentsForDriver(driver.id) },
      { headers: noStore }
    )
  } catch (error: any) {
    console.error('[telemetry/connection] GET failed:', error?.message)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500, headers: noStore })
  }
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  const targetDriverId = typeof body?.driver_id === 'string' ? body.driver_id : ''
  if (!leagueId || !targetDriverId) {
    return NextResponse.json(
      { error: 'league_id and driver_id are required' },
      { status: 400, headers: noStore }
    )
  }

  const result = await assignTelemetryPort({
    actorDriverId: driver.id,
    leagueId,
    driverId: targetDriverId,
  })

  if (!result.ok) {
    const status =
      result.error === 'forbidden' ? 403 : result.error === 'no_ports' ? 409 : 400
    const message =
      result.error === 'forbidden'
        ? 'Steward access required for this league'
        : result.error === 'not_member'
          ? 'That driver is not a member of this league'
          : result.error === 'no_ports'
            ? 'No free UDP ports left in 30000-39999'
            : 'Could not assign a port'
    return NextResponse.json({ error: message }, { status, headers: noStore })
  }

  return NextResponse.json({ assignment: result.assignment, created: result.created }, { headers: noStore })
}

export async function DELETE(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const id = typeof body?.id === 'string' ? body.id : ''
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400, headers: noStore })
  }

  const result = await revokeTelemetryPort({ actorDriverId: driver.id, id })

  if (!result.ok) {
    const status = result.error === 'forbidden' ? 403 : result.error === 'not_found' ? 404 : 400
    const message =
      result.error === 'forbidden'
        ? 'Steward access required for this league'
        : result.error === 'not_found'
          ? 'Assignment not found'
          : 'Could not revoke the port'
    return NextResponse.json({ error: message }, { status, headers: noStore })
  }

  return NextResponse.json({ ok: true }, { headers: noStore })
}
