// SportsBoss scouting prospect edits.
//
// PATCH  /api/sportsboss/scouting/<id> { status?, stars?, notes?, ... }
// DELETE /api/sportsboss/scouting/<id>
//   A governor or an active coach of the league can change or remove a prospect.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { deleteProspect, updateProspect } from '@/lib/sportsboss/scouting-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid prospect id' }, { status: 400, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  try {
    const result = await updateProspect(params.id, actor, {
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
    return NextResponse.json({ prospect: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/scouting/:id] PATCH failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not update the prospect' },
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
    return NextResponse.json({ error: 'Invalid prospect id' }, { status: 400, headers: noStore })
  }

  try {
    const result = await deleteProspect(params.id, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ ok: true, id: result.value.id }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/scouting/:id] DELETE failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not remove the prospect' },
      { status: 500, headers: noStore }
    )
  }
}
