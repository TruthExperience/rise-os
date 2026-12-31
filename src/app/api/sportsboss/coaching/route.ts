// SportsBoss Coaching — coaches and teams of a team-sport league's dynasty.
//
// GET  /api/sportsboss/coaching?league_id=<id>
//   Returns the league header, the dynasty state, the active coaches with their
//   team and profile, and every team with its coach (or null when it is open).
// POST /api/sportsboss/coaching { league_id, coach_id, team_id }
//   Assigns a coach to a team, moves them, or releases them (team_id null).
//   League commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { assignCoachToTeam, getLeagueCoaching } from '@/lib/sportsboss/coaching'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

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
    const result = await assignCoachToTeam(leagueId, actor, {
      coach_id: body?.coach_id,
      team_id: body?.team_id,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/coaching] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not move the coach' },
      { status: 500, headers: noStore }
    )
  }
}
