// Public league registry. Lists public, active leagues with verified badge,
// tier and organization. No sign-in needed.
import { NextResponse } from 'next/server'
import { getRegistryLeagues } from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  try {
    const leagues = await getRegistryLeagues()
    return NextResponse.json({ leagues }, { headers: noStore })
  } catch (error: any) {
    console.error('[leagues/registry] failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the league registry' },
      { status: 500, headers: noStore }
    )
  }
}
