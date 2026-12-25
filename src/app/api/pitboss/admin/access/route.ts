// Tells the admin page whether the signed-in user can see platform tools
// (QA sign-off, infrastructure, authentication). Platform owner only.
import { NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  const admin = await isPlatformAdmin(driver)
  return NextResponse.json({ admin }, { headers: noStore })
}
