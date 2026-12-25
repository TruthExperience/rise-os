// SportsBoss drafts.
//
// GET  /api/sportsboss/draft?league_id=<uuid>
//   The league's drafts with picks, the team on the clock and what the viewer
//   may do.
// POST /api/sportsboss/draft { league_id, name, rounds? }
//   Creates a draft from the dynasty's teams in their current order. League
//   commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { createDraft, getLeagueDrafts } from '@/lib/sportsboss/draft-data'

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
    const result = await getLeagueDrafts(leagueId, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json(result.value, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load drafts' },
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
    const result = await createDraft(leagueId, actor, {
      name: body?.name,
      rounds: body?.rounds,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ draft: result.value }, { status: 201, headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not create the draft' },
      { status: 500, headers: noStore }
    )
  }
}
