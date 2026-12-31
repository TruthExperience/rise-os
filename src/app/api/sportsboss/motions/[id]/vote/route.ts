// Cast or change a SportsBoss vote.
//
// POST /api/sportsboss/motions/<id>/vote { choice: "yes" | "no" | "abstain" }
//   Active coaches of the league's dynasty only (drivers for a racing league
//   with no dynasty). A voter may change their ballot while the motion is open.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { castVote } from '@/lib/sportsboss/data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid motion id' }, { status: 400, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  try {
    const result = await castVote(params.id, actor, body?.choice)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ motion: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/motions/:id/vote] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not record your vote' },
      { status: 500, headers: noStore }
    )
  }
}
