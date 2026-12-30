import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'

export const dynamic = 'force-dynamic'

// GET /api/pitboss/marketplace/purchases — the signed-in driver's purchases
// with their current status (pending, paid, refunded, disputed, failed,
// expired).
export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_purchases')
    .select('id, listing_id, status, amount_cents, currency, created_at, paid_at')
    .eq('buyer_driver_id', driver.id)
    .order('created_at', { ascending: false })
    .limit(30)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const rows = (data ?? []) as {
    id: string
    listing_id: string
    status: string
    amount_cents: number
    currency: string
    created_at: string
    paid_at: string | null
  }[]
  const listingIds = Array.from(new Set(rows.map((r) => r.listing_id)))
  const titles = new Map<string, string>()
  if (listingIds.length > 0) {
    const { data: listingRows } = await admin
      .schema('pitboss')
      .from('marketplace_listings')
      .select('id, title')
      .in('id', listingIds)
    for (const row of (listingRows ?? []) as { id: string; title: string }[]) {
      titles.set(row.id, row.title)
    }
  }

  return NextResponse.json({
    purchases: rows.map((r) => ({
      ...r,
      title: titles.get(r.listing_id) ?? 'Setup',
    })),
  })
}
