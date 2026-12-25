// Esports organizations: one org, multiple teams, multiple leagues.
//
// GET  /api/leagues/orgs  -> organizations you own (platform admin sees all)
// POST /api/leagues/orgs  { name } -> create an organization
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/supabase/server'
import { getSupabaseUserId } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { createOrganization, listOrganizations } from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  try {
    const all = await listOrganizations()
    const admin = await isPlatformAdmin(driver)
    const organizations = admin ? all : all.filter((o: any) => o.owner_user_id === userId)
    return NextResponse.json({ organizations }, { headers: noStore })
  } catch (error: any) {
    console.error('[leagues/orgs] GET failed:', error?.message ?? error)
    return NextResponse.json({ error: 'Could not load organizations' }, { status: 500, headers: noStore })
  }
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  const body = await req.json().catch(() => null)
  try {
    const result = await createOrganization(userId, body?.name)
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ organization: result.organization }, { status: 201, headers: noStore })
  } catch (error: any) {
    console.error('[leagues/orgs] POST failed:', error?.message ?? error)
    return NextResponse.json({ error: 'Could not create organization' }, { status: 500, headers: noStore })
  }
}
