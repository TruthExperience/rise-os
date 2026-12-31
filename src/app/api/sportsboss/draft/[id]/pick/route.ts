// SportsBoss draft picks.
//
// POST   /api/sportsboss/draft/<id>/pick { player_name, position? }
//   Records a pick for the team on the clock. A governor, or the active coach
//   whose team is on the clock, can record it.
// DELETE /api/sportsboss/draft/<id>/pick
//   Removes the last pick (and reopens a completed draft). Governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { recordPick, undoLastPick } from '@/lib/sportsboss/draft-data'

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
    return NextResponse.json({ error: 'Invalid draft id' }, { status: 400, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  try {
    const result = await recordPick(params.id, actor, {
      player_name: body?.player_name,
      position: body?.position,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ draft: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft/:id/pick] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not record the pick' },
      { status: 500, headers: noStore }
    )
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid draft id' }, { status: 400, headers: noStore })
  }

  try {
    const result = await undoLastPick(params.id, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ draft: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft/:id/pick] DELETE failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not undo the pick' },
      { status: 500, headers: noStore }
    )
  }
}
