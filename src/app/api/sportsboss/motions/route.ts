// SportsBoss motions.
//
// GET  /api/sportsboss/motions?league_id=<uuid>
//   The league's motions with their live tally, plus what the viewer may do.
// POST /api/sportsboss/motions { league_id, title, body, category?, threshold? }
//   Opens a motion. League commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { createMotion, getLeagueGovernance } from '@/lib/sportsboss/data'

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
    const result = await getLeagueGovernance(leagueId, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/motions] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load motions' },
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
    const result = await createMotion(leagueId, actor, {
      title: body?.title,
      body: body?.body,
      category: body?.category,
      threshold: body?.threshold,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ motion: result.value }, { status: 201, headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/motions] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not open the motion' },
      { status: 500, headers: noStore }
    )
  }
}
