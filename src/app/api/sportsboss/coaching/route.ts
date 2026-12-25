// SportsBoss Coaching — coaches and teams of a team-sport league's dynasty.
//
// GET /api/sportsboss/coaching?league_id=<id>
//   Returns the league header, the dynasty state, the active coaches with their
//   team, and every team with its coach (or null when the team is open).
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { getLeagueCoaching } from '@/lib/sportsboss/coaching'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET(req: NextRequest) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const leagueId = req.nextUrl.searchParams.get('league_id')
  if (!leagueId) {
    return NextResponse.json({ error: 'league_id required' }, { status: 400, headers: noStore })
  }

  try {
    const result = await getLeagueCoaching(leagueId, actor)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status, headers: noStore }
      )
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/coaching] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the coaching staff' },
      { status: 500, headers: noStore }
    )
  }
}
