// Phase 3 league system diagnostics and controls. Platform owner only.
//
// GET   /api/pitboss/admin/leagues -> overview: QA checks, leagues, pending
//                                      applications and organizations.
// PATCH /api/pitboss/admin/leagues { league_id, tier?, verified?,
//                                      applications_open? } -> update a league.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver, createAdminClient } from '@/lib/supabase/server'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { normalizeLeagueTier } from '@/lib/league-system'
import { getLeagueSystemOverview } from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  try {
    const overview = await getLeagueSystemOverview()
    return NextResponse.json(overview, { headers: noStore })
  } catch (error: any) {
    console.error('[admin/leagues] GET failed:', error?.message ?? error)
    return NextResponse.json({ error: 'Could not load league system status' }, { status: 500, headers: noStore })
  }
}

export async function PATCH(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  if (!UUID_RE.test(leagueId)) {
    return NextResponse.json({ error: 'A valid league_id is required' }, { status: 400, headers: noStore })
  }

  const update: Record<string, any> = {}
  if ('tier' in (body ?? {})) {
    const tier = normalizeLeagueTier(body.tier)
    if (!tier) {
      return NextResponse.json(
        { error: 'tier must be free, pro, enterprise or white_label' },
        { status: 400, headers: noStore }
      )
    }
    update.tier = tier
  }
  if ('verified' in (body ?? {})) {
    if (typeof body.verified !== 'boolean') {
      return NextResponse.json({ error: 'verified must be a boolean' }, { status: 400, headers: noStore })
    }
    update.verified = body.verified
    update.verified_at = body.verified ? new Date().toISOString() : null
    update.verified_by = body.verified ? driver.id : null
  }
  if ('applications_open' in (body ?? {})) {
    if (typeof body.applications_open !== 'boolean') {
      return NextResponse.json({ error: 'applications_open must be a boolean' }, { status: 400, headers: noStore })
    }
    update.applications_open = body.applications_open
  }
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: 'No editable fields supplied' }, { status: 400, headers: noStore })
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('leagues')
    .update({ ...update, updated_at: new Date().toISOString() })
    .eq('id', leagueId)
    .select('id, name, slug, tier, verified, applications_open')
    .single()
  if (error) {
    console.error('[admin/leagues] PATCH failed:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500, headers: noStore })
  }
  return NextResponse.json({ league: data }, { headers: noStore })
}
