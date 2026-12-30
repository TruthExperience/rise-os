import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'

export const dynamic = 'force-dynamic'

// GET /api/pitboss/marketplace/alerts — the signed-in driver's latest
// marketplace notices and the unread count.
export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const [rowsRes, countRes] = await Promise.all([
    admin
      .schema('pitboss')
      .from('marketplace_alerts')
      .select('id, kind, listing_id, title, body, read_at, created_at')
      .eq('driver_id', driver.id)
      .order('created_at', { ascending: false })
      .limit(30),
    admin
      .schema('pitboss')
      .from('marketplace_alerts')
      .select('id', { count: 'exact', head: true })
      .eq('driver_id', driver.id)
      .is('read_at', null),
  ])
  if (rowsRes.error) return NextResponse.json({ error: rowsRes.error.message }, { status: 500 })
  return NextResponse.json({
    alerts: rowsRes.data ?? [],
    unread: countRes.count ?? 0,
  })
}

// POST /api/pitboss/marketplace/alerts — marks all of the driver's alerts read.
export async function POST() {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { error } = await admin
    .schema('pitboss')
    .from('marketplace_alerts')
    .update({ read_at: new Date().toISOString() })
    .eq('driver_id', driver.id)
    .is('read_at', null)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
