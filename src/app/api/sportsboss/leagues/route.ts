// SportsBoss — leagues the signed-in user can govern.
//
// GET /api/sportsboss/leagues
//   Leagues where the user is an active dynasty coach, a league commissioner or
//   a driver member, with whether they can open/close motions and whether they
//   are eligible to vote.
import { NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { listAccessibleLeagues } from '@/lib/sportsboss/data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  try {
    const leagues = await listAccessibleLeagues(actor)
    return NextResponse.json({ leagues }, { headers: noStore })
  } catch (error: any) {
    console.error('[sportsboss/leagues] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load your leagues' },
      { status: 500, headers: noStore }
    )
  }
}
