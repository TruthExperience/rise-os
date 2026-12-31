// SportsBoss drafts — reset.
//
// POST /api/sportsboss/draft/<id>/reset
//   Clears every pick and reopens the draft. League commissioner or governor only.
import { NextRequest, NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { resetDraft } from '@/lib/sportsboss/draft-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid draft id' }, { status: 400, headers: noStore })
  }

  try {
    const result = await resetDraft(params.id, actor)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ draft: result.value }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/draft/:id/reset] POST failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not reset the draft' },
      { status: 500, headers: noStore }
    )
  }
}
