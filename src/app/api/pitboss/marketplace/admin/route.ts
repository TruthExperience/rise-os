// src/app/api/pitboss/marketplace/admin/route.ts
//
// Platform-admin moderation for the Setup Marketplace. Lets the platform
// owner hide or restore any listing and read recent purchases and alerts.
// Listings are hidden, never deleted, so drivers who already paid keep access.

import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function adminCheck(): Promise<NextResponse | null> {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  return null
}

function uniqueIds(ids: (string | null | undefined)[]): string[] {
  return Array.from(new Set(ids.filter((id): id is string => Boolean(id))))
}

// GET /api/pitboss/marketplace/admin — recent listings (active and hidden),
// recent purchases and recent alerts, with driver and listing names attached.
export async function GET() {
  const denied = await adminCheck()
  if (denied) return denied

  const admin = createAdminClient()

  const [listingsRes, purchasesRes, alertsRes] = await Promise.all([
    admin
      .schema('pitboss')
      .from('marketplace_listings')
      .select('id, seller_driver_id, title, price_cents, currency, is_active, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    admin
      .schema('pitboss')
      .from('marketplace_purchases')
      .select(
        'id, listing_id, buyer_driver_id, seller_driver_id, amount_cents, platform_fee_cents, currency, status, created_at, paid_at'
      )
      .order('created_at', { ascending: false })
      .limit(50),
    admin
      .schema('pitboss')
      .from('marketplace_alerts')
      .select('id, driver_id, kind, purchase_id, listing_id, title, body, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const firstError = listingsRes.error ?? purchasesRes.error ?? alertsRes.error
  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500, headers: noStore })
  }

  const listingRows = (listingsRes.data ?? []) as {
    id: string
    seller_driver_id: string
    title: string
    price_cents: number
    currency: string
    is_active: boolean
    created_at: string
  }[]
  const purchaseRows = (purchasesRes.data ?? []) as {
    id: string
    listing_id: string
    buyer_driver_id: string
    seller_driver_id: string
    amount_cents: number
    platform_fee_cents: number
    currency: string
    status: string
    created_at: string
    paid_at: string | null
  }[]
  const alertRows = (alertsRes.data ?? []) as {
    id: string
    driver_id: string
    kind: string
    purchase_id: string | null
    listing_id: string | null
    title: string
    body: string
    created_at: string
  }[]

  const driverIds = uniqueIds([
    ...listingRows.map((r) => r.seller_driver_id),
    ...purchaseRows.flatMap((r) => [r.buyer_driver_id, r.seller_driver_id]),
    ...alertRows.map((r) => r.driver_id),
  ])
  const listingIds = uniqueIds([
    ...purchaseRows.map((r) => r.listing_id),
    ...alertRows.map((r) => r.listing_id),
  ])

  const [driversRes, titlesRes] = await Promise.all([
    driverIds.length
      ? admin
          .schema('pitboss')
          .from('drivers')
          .select('id, display_name, discord_username')
          .in('id', driverIds)
      : Promise.resolve({ data: [] as any[], error: null }),
    listingIds.length
      ? admin
          .schema('pitboss')
          .from('marketplace_listings')
          .select('id, title')
          .in('id', listingIds)
      : Promise.resolve({ data: [] as any[], error: null }),
  ])

  const driverNames = new Map<string, string>(
    (driversRes.data ?? []).map((d: any) => [
      d.id,
      d.display_name || d.discord_username || 'Driver',
    ])
  )
  const titles = new Map<string, string>(
    (titlesRes.data ?? []).map((l: any) => [l.id, l.title])
  )
  const listingTitleMap = new Map<string, string>([
    ...listingRows.map((l) => [l.id, l.title] as [string, string]),
    ...titles,
  ])

  return NextResponse.json(
    {
      listings: listingRows.map((l) => ({
        ...l,
        seller_name: driverNames.get(l.seller_driver_id) ?? 'Driver',
      })),
      purchases: purchaseRows.map((p) => ({
        ...p,
        listing_title: listingTitleMap.get(p.listing_id) ?? 'Setup',
        buyer_name: driverNames.get(p.buyer_driver_id) ?? 'Driver',
        seller_name: driverNames.get(p.seller_driver_id) ?? 'Driver',
      })),
      alerts: alertRows.map((a) => ({
        ...a,
        driver_name: driverNames.get(a.driver_id) ?? 'Driver',
        listing_title: a.listing_id ? listingTitleMap.get(a.listing_id) ?? null : null,
      })),
    },
    { headers: noStore }
  )
}

// POST /api/pitboss/marketplace/admin — body { listing_id, action }.
// action "hide" takes the listing off the marketplace; "restore" puts it back.
export async function POST(req: NextRequest) {
  const denied = await adminCheck()
  if (denied) return denied

  let body: { listing_id?: unknown; action?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400, headers: noStore })
  }

  const listingId = typeof body.listing_id === 'string' ? body.listing_id.trim() : ''
  if (!UUID_RE.test(listingId)) {
    return NextResponse.json({ error: 'A valid listing_id is required' }, { status: 400, headers: noStore })
  }
  const action = body.action
  if (action !== 'hide' && action !== 'restore') {
    return NextResponse.json({ error: 'action must be hide or restore' }, { status: 400, headers: noStore })
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .update({ is_active: action === 'restore', updated_at: new Date().toISOString() })
    .eq('id', listingId)
    .select('id, title, is_active, updated_at')
    .maybeSingle()
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500, headers: noStore })
  }
  if (!data) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404, headers: noStore })
  }
  return NextResponse.json({ listing: data }, { headers: noStore })
}
