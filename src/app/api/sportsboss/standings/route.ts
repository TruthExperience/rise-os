// SportsBoss Standings — season standings for a team-sport league.
//
// GET /api/sportsboss/standings?league_id=<id>
//   Returns the league header, dynasty state, one standings row per franchise
//   (overall + conference record) and the conference names. Racing leagues are
//   refused: PitBoss owns driver and constructor standings at /pitboss/standings.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { getLeagueStandings } from '@/lib/sportsboss/standings'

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
    const result = await getLeagueStandings(leagueId, actor)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status, headers: noStore }
      )
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/standings] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the standings' },
      { status: 500, headers: noStore }
    )
  }
}
