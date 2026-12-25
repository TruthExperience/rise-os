// SportsBoss drafts — delete.
//
// DELETE /api/sportsboss/draft/<id>
//   Deletes the draft and its picks. League commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { deleteDraft } from '@/lib/sportsboss/draft-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid draft id' }, { status: 400, headers: noStore })
  }

  try {
    const result = await deleteDraft(params.id, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ ok: true, id: result.value.id }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft/:id] DELETE failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not delete the draft' },
      { status: 500, headers: noStore }
    )
  }
}
