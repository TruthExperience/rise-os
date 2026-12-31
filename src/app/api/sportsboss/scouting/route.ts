// SportsBoss scouting (CFB 27 recruiting board).
//
// GET  /api/sportsboss/scouting?league_id=<uuid>
//   The league's scouting board, with status counts and what the viewer may do.
// POST /api/sportsboss/scouting { league_id, name, position, ... }
//   Adds a prospect. A governor or an active coach of the league can add one.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { createProspect, getLeagueScouting } from '@/lib/sportsboss/scouting-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(req: NextRequest) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  const leagueId = req.nextUrl.searchParams.get('league_id') ?? ''
  if (!UUID_RE.test(leagueId)) {
    return NextResponse.json(
      { error: 'A valid league_id is required' },
      { status: 400, headers: noStore }
    )
  }

  try {
    const result = await getLeagueScouting(leagueId, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/scouting] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the scouting board' },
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
    const result = await createProspect(leagueId, actor, {
      name: body?.name,
      position: body?.position,
      recruit_class: body?.recruit_class,
      stars: body?.stars,
      height: body?.height,
      weight: body?.weight,
      hometown: body?.hometown,
      state: body?.state,
      status: body?.status,
      priority: body?.priority,
      notes: body?.notes,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ prospect: result.value }, { status: 201, headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/scouting] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not add the prospect' },
      { status: 500, headers: noStore }
    )
  }
}
