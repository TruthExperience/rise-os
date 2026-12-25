// src/app/api/pitboss/qa/route.ts
//
// Phase QA tracker: six gates per phase (Functional, Secure, Synced,
// Performant, Commissioner-verified, Mobile) and the sign-off record.
// Platform admins only.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import {
  getQaOverview,
  isPlatformAdmin,
  QaBlockedError,
  saveQa,
} from '@/lib/pitboss/infra-data'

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
    const overview = await getQaOverview()
    return NextResponse.json(overview, { headers: noStore })
  } catch (error: any) {
    console.error('[qa] GET failed:', error?.message)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500, headers: noStore })
  }
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  const body = await req.json().catch(() => null)
  const phase = Number(body?.phase)
  if (!Number.isInteger(phase) || phase < 1 || phase > 15) {
    return NextResponse.json(
      { error: 'phase must be between 1 and 15' },
      { status: 400, headers: noStore }
    )
  }
  try {
    const saved = await saveQa({
      phase,
      gates: body?.gates,
      notes: body?.notes,
      signOff: body?.signOff === true,
      driverId: driver.id,
    })
    return NextResponse.json({ ok: true, phase: saved }, { headers: noStore })
  } catch (error: any) {
    if (error instanceof QaBlockedError) {
      return NextResponse.json(
        { error: error.message, blockers: error.blockers },
        { status: 409, headers: noStore }
      )
    }
    const message = String(error?.message ?? 'Save failed')
    const badInput = /must be|Invalid/.test(message)
    return NextResponse.json(
      { error: message },
      { status: badInput ? 400 : 500, headers: noStore }
    )
  }
}
