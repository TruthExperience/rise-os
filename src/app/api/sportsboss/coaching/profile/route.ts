// SportsBoss coaching profile.
//
// POST /api/sportsboss/coaching/profile
//   { league_id, coach_id?, offense_scheme, defense_scheme, notes }
//   Saves a coach profile. With no coach_id the caller edits their own. A
//   governor can edit any coach's profile.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { saveCoachProfile } from '@/lib/sportsboss/coaching'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  if (!UUID_RE.test(leagueId)) {
    return NextResponse.json(
      { error: 'A valid league_id is required' },
      { status: 400, headers: noStore }
    )
  }

  try {
    const result = await saveCoachProfile(leagueId, actor, {
      coach_id: body?.coach_id,
      offense_scheme: body?.offense_scheme,
      defense_scheme: body?.defense_scheme,
      notes: body?.notes,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/coaching/profile] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not save the coach profile' },
      { status: 500, headers: noStore }
    )
  }
}
