import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_PRICE_CENTS,
  MAX_TITLE_LENGTH,
  MIN_PRICE_CENTS,
  MARKETPLACE_CURRENCIES,
  getPlatformFeePercent,
  isMarketplaceCurrency,
  platformFeeCents,
} from '@/lib/pitboss/marketplace'

export const dynamic = 'force-dynamic'

const LISTING_COLUMNS =
  'id, seller_driver_id, title, description, car_class_id, track_id, conditions, session_type, setup_values, price_cents, currency, is_active, created_at, updated_at'

// GET /api/pitboss/marketplace/listings/[id]
// setup_values is only returned to the seller and to drivers with a paid
// purchase. Everyone else sees the listing without the values.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const admin = createAdminClient()
  const driver = await getAuthedDriver()

  const { data: listing, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .select(LISTING_COLUMNS)
    .eq('id', params.id)
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

  const isOwner = Boolean(driver && driver.id === listing.seller_driver_id)
  // Platform admins can open a hidden listing to moderate it, but they do not
  // get the setup values unless they bought the listing.
  const isAdmin = driver ? await isPlatformAdmin(driver) : false
  let purchased = false
  let purchaseStatus: string | null = null
  if (driver && !isOwner) {
    const { data: purchase } = await admin
      .schema('pitboss')
      .from('marketplace_purchases')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('buyer_driver_id', driver.id)
      .eq('status', 'paid')
      .maybeSingle()
    purchased = Boolean(purchase)
    if (purchased) {
      purchaseStatus = 'paid'
    } else {
      const { data: latest } = await admin
        .schema('pitboss')
        .from('marketplace_purchases')
        .select('status')
        .eq('listing_id', listing.id)
        .eq('buyer_driver_id', driver.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      purchaseStatus = (latest as { status: string } | null)?.status ?? null
    }
  }
  if (!listing.is_active && !isOwner && !purchased && !isAdmin) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  }

  const [sellerRes, payoutRes, trackRes, classRes] = await Promise.all([
    admin
      .schema('pitboss')
      .from('drivers')
      .select('id, display_name, discord_username')
      .eq('id', listing.seller_driver_id)
      .maybeSingle(),
    admin
      .schema('pitboss')
      .from('marketplace_sellers')
      .select('charges_enabled, payouts_enabled, details_submitted')
      .eq('driver_id', listing.seller_driver_id)
      .maybeSingle(),
    admin.schema('pitboss').from('tracks').select('id, name').eq('id', listing.track_id).maybeSingle(),
    admin
      .schema('pitboss')
      .from('car_classes')
      .select('id, display_name')
      .eq('id', listing.car_class_id)
      .maybeSingle(),
  ])

  const unlocked = isOwner || purchased
  const { setup_values, ...rest } = listing
  return NextResponse.json({
    ...rest,
    setup_values: unlocked ? setup_values : null,
    seller_name: sellerRes.data?.display_name || sellerRes.data?.discord_username || 'Driver',
    track_name: trackRes.data?.name ?? null,
    car_class_name: classRes.data?.display_name ?? null,
    payout_ready: Boolean(payoutRes.data?.charges_enabled),
    is_owner: isOwner,
    purchased,
    purchase_status: purchaseStatus,
    platform_fee_percent: getPlatformFeePercent(),
    platform_fee_cents: platformFeeCents(listing.price_cents),
  })
}

// PATCH /api/pitboss/marketplace/listings/[id] — owner updates title,
// description, price or active state.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const updates: Record<string, unknown> = {}
  if (body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title || title.length > MAX_TITLE_LENGTH) {
      return NextResponse.json(
        { error: `title is required and must be ${MAX_TITLE_LENGTH} characters or fewer` },
        { status: 400 }
      )
    }
    updates.title = title
  }
  if (body.description !== undefined) {
    if (
      body.description !== null &&
      (typeof body.description !== 'string' || body.description.length > MAX_DESCRIPTION_LENGTH)
    ) {
      return NextResponse.json(
        { error: `description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer` },
        { status: 400 }
      )
    }
    updates.description =
      typeof body.description === 'string' ? body.description.trim() || null : null
  }
  if (body.price_cents !== undefined) {
    const priceCents = body.price_cents
    if (
      typeof priceCents !== 'number' ||
      !Number.isInteger(priceCents) ||
      priceCents < MIN_PRICE_CENTS ||
      priceCents > MAX_PRICE_CENTS
    ) {
      return NextResponse.json(
        {
          error: `price_cents must be a whole number between ${MIN_PRICE_CENTS} and ${MAX_PRICE_CENTS}`,
        },
        { status: 400 }
      )
    }
    updates.price_cents = priceCents
  }
  if (body.currency !== undefined) {
    const currency = typeof body.currency === 'string' ? body.currency.trim().toLowerCase() : ''
    if (!isMarketplaceCurrency(currency)) {
      return NextResponse.json(
        {
          error: `currency must be one of: ${MARKETPLACE_CURRENCIES.map((c) => c.code).join(', ')}`,
        },
        { status: 400 }
      )
    }
    updates.currency = currency
  }
  if (body.is_active !== undefined) {
    if (typeof body.is_active !== 'boolean') {
      return NextResponse.json({ error: 'is_active must be true or false' }, { status: 400 })
    }
    updates.is_active = body.is_active
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }
  updates.updated_at = new Date().toISOString()

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .update(updates)
    .eq('id', params.id)
    .eq('seller_driver_id', driver.id)
    .select('id, title, description, price_cents, currency, is_active, updated_at')
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  return NextResponse.json({ listing: data })
}

// DELETE /api/pitboss/marketplace/listings/[id] — removes a listing from the
// marketplace. The row stays so drivers who already bought it keep access.
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .eq('seller_driver_id', driver.id)
    .select('id')
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  return NextResponse.json({ ok: true, is_active: false })
}
