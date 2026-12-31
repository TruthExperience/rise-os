// Phase 5 — Discord bot status for the platform admin panel.
// Platform owner only. Returns 404 to other signed-in users.
import { NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { getDiscordBotOverview } from '@/lib/pitboss/discord-bot-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: noStore })
  }
  try {
    const overview = await getDiscordBotOverview()
    return NextResponse.json(overview, { headers: noStore })
  } catch (err) {
    console.error('[admin/discord] overview failed:', err)
    return NextResponse.json({ error: 'Failed to load Discord bot status' }, { status: 500, headers: noStore })
  }
}
