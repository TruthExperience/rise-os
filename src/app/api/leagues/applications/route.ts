// League application system.
//
// GET  /api/leagues/applications                 -> your own applications
// GET  /api/leagues/applications?league_id=<id>  -> all applications for a league
//                                                    (league admin or platform admin)
// POST /api/leagues/applications { league_id, message? } -> apply to a league
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/supabase/server'
import { getSupabaseUserId } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { isPitbossLeagueAdmin } from '@/lib/pitboss/leagueAdminAccess'
import {
  applyToLeague,
  listLeagueApplications,
  listOwnApplications,
} from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const leagueId = req.nextUrl.searchParams.get('league_id')
  try {
    if (leagueId) {
      if (!UUID_RE.test(leagueId)) {
        return NextResponse.json({ error: 'A valid league_id is required' }, { status: 400, headers: noStore })
      }
      const allowed =
        (await isPlatformAdmin(driver)) || (await isPitbossLeagueAdmin(driver.id, leagueId))
      if (!allowed) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
      }
      const applications = await listLeagueApplications(leagueId)
      return NextResponse.json({ applications }, { headers: noStore })
    }

    const applications = await listOwnApplications(userId)
    return NextResponse.json({ applications }, { headers: noStore })
  } catch (error: any) {
    console.error('[leagues/applications] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load applications' },
      { status: 500, headers: noStore }
    )
  }
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  if (!UUID_RE.test(leagueId)) {
    return NextResponse.json({ error: 'A valid league_id is required' }, { status: 400, headers: noStore })
  }

  try {
    const result = await applyToLeague(userId, leagueId, body?.message)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ application: result.application }, { status: 201, headers: noStore })
  } catch (error: any) {
    console.error('[leagues/applications] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not submit application' },
      { status: 500, headers: noStore }
    )
  }
}
