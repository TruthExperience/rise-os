// Link a league to an esports organization.
//
// POST /api/leagues/orgs/link  { org_id, league_id }
// You must own the organization and be an admin of the league (or be a
// platform admin).
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/supabase/server'
import { getSupabaseUserId } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { isPitbossLeagueAdmin } from '@/lib/pitboss/leagueAdminAccess'
import { linkLeagueToOrganization, listOrganizations } from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const orgId = typeof body?.org_id === 'string' ? body.org_id : ''
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  if (!UUID_RE.test(orgId) || !UUID_RE.test(leagueId)) {
    return NextResponse.json(
      { error: 'A valid org_id and league_id are required' },
      { status: 400, headers: noStore }
    )
  }

  try {
    const admin = await isPlatformAdmin(driver)
    const leagueAllowed = admin || (await isPitbossLeagueAdmin(driver.id, leagueId))
    if (!leagueAllowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
    }
    const orgs = await listOrganizations()
    const org = orgs.find((o: any) => o.id === orgId)
    if (!org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404, headers: noStore })
    }
    if (!admin && org.owner_user_id !== userId) {
      return NextResponse.json({ error: 'Only the organization owner can link leagues' }, { status: 403, headers: noStore })
    }
    const result = await linkLeagueToOrganization({ orgId, leagueId })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ ok: true, leagueId: result.leagueId, orgId: result.organizationId }, { headers: noStore })
  } catch (error: any) {
    console.error('[leagues/orgs/link] failed:', error?.message ?? error)
    return NextResponse.json({ error: 'Could not link league' }, { status: 500, headers: noStore })
  }
}
