// One SportsBoss motion.
//
// GET   /api/sportsboss/motions/<id>
//   The motion, its votes and its live tally.
// PATCH /api/sportsboss/motions/<id> { action: "close" | "withdraw" }
//   Closes the motion (passed or failed from the votes, quorum and threshold)
//   or withdraws it. League commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { decideMotion, getMotionById } from '@/lib/sportsboss/data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid motion id' }, { status: 400, headers: noStore })
  }

  try {
    const result = await getMotionById(params.id)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ motion: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/motions/:id] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the motion' },
      { status: 500, headers: noStore }
    )
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid motion id' }, { status: 400, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  try {
    const result = await decideMotion(params.id, actor, body?.action)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ motion: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/motions/:id] PATCH failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not update the motion' },
      { status: 500, headers: noStore }
    )
  }
}
