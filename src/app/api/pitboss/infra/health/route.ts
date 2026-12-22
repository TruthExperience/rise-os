// src/app/api/pitboss/infra/health/route.ts
//
// Public health check for the Phase 1 QA gate ("4 nodes live, DB responding").
// Returns no node IP addresses or private metadata.
import { NextResponse } from 'next/server'
import { getPublicHealth } from '@/lib/pitboss/infra-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  try {
    const health = await getPublicHealth()
    return NextResponse.json(health, { headers: noStore })
  } catch (error: any) {
    console.error('[infra/health] GET failed:', error?.message)
    return NextResponse.json(
      { ok: false, error: 'Health check failed' },
      { status: 500, headers: noStore }
    )
  }
}
