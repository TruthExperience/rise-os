// Phase 2 authentication diagnostics. Platform admins only.
import { NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { getAuthStatus } from '@/lib/pitboss/auth-status'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  try {
    const status = await getAuthStatus()
    return NextResponse.json(status, { headers: noStore })
  } catch (error: any) {
    console.error('[auth/status] failed:', error?.message)
    return NextResponse.json(
      { error: 'Could not load authentication status' },
      { status: 500, headers: noStore }
    )
  }
}
