import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { fetchParamRanges } from '@/lib/pitboss/setup-engine-data'
import {
  MARKETPLACE_CONDITIONS,
  MARKETPLACE_CURRENCIES,
  MARKETPLACE_DEFAULT_CURRENCY,
  MARKETPLACE_SESSION_TYPES,
  isMarketplaceCurrency,
  MAX_DESCRIPTION_LENGTH,
  MAX_PRICE_CENTS,
  MAX_TITLE_LENGTH,
  MIN_PRICE_CENTS,
} from '@/lib/pitboss/marketplace'

export const dynamic = 'force-dynamic'

const BROWSE_LIMIT = 200

const LISTING_COLUMNS =
  'id, seller_driver_id, title, description, car_class_id, track_id, conditions, session_type, price_cents, currency, is_active, created_at'

type ListingRow = {
  id: string
  seller_driver_id: string
  title: string
  description: string | null
  car_class_id: string
  track_id: string
  conditions: string
  session_type: string
  price_cents: number
  currency: string
  is_active: boolean
  created_at: string
}

async function loadNameMaps(admin: ReturnType<typeof createAdminClient>, rows: ListingRow[]) {
  const classIds = Array.from(new Set(rows.map((r) => r.car_class_id))).filter(Boolean)
  const trackIds = Array.from(new Set(rows.map((r) => r.track_id))).filter(Boolean)
  const sellerIds = Array.from(new Set(rows.map((r) => r.seller_driver_id))).filter(Boolean)

  const [classesRes, tracksRes, driversRes] = await Promise.all([
    classIds.length
      ? admin.schema('pitboss').from('car_classes').select('id, display_name').in('id', classIds)
      : Promise.resolve({ data: [] as any[], error: null }),
    trackIds.length
      ? admin.schema('pitboss').from('tracks').select('id, name').in('id', trackIds)
      : Promise.resolve({ data: [] as any[], error: null }),
    sellerIds.length
      ? admin
          .schema('pitboss')
          .from('drivers')
          .select('id, display_name, discord_username')
          .in('id', sellerIds)
      : Promise.resolve({ data: [] as any[], error: null }),
  ])

  const classNames = new Map<string, string>(
    (classesRes.data ?? []).map((c: any) => [c.id, c.display_name])
  )
  const trackNames = new Map<string, string>(
    (tracksRes.data ?? []).map((t: any) => [t.id, t.name])
  )
  const driverNames = new Map<string, string>(
    (driversRes.data ?? []).map((d: any) => [
      d.id,
      d.display_name || d.discord_username || 'Driver',
    ])
  )

  return { classNames, trackNames, driverNames }
}

// GET /api/pitboss/marketplace/listings
//   Default: active listings from sellers that can take payments, plus any
//   listing the signed-in driver already bought (even if the seller later
//   removed it, the buyer keeps access).
//   ?mine=1: the signed-in driver's own listings, active or removed.
export async function GET(req: NextRequest) {
  const admin = createAdminClient()
  const driver = await getAuthedDriver()
  const mine = req.nextUrl.searchParams.get('mine') === '1'

  if (mine) {
    if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await admin
      .schema('pitboss')
      .from('marketplace_listings')
      .select(LISTING_COLUMNS)
      .eq('seller_driver_id', driver.id)
      .order('created_at', { ascending: false })
      .limit(BROWSE_LIMIT)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const rows = (data ?? []) as ListingRow[]
    const sales = new Map<string, number>()
    if (rows.length > 0) {
      const { data: purchaseRows } = await admin
        .schema('pitboss')
        .from('marketplace_purchases')
        .select('listing_id')
        .in(
          'listing_id',
          rows.map((r) => r.id)
        )
        .eq('status', 'paid')
      for (const row of purchaseRows ?? []) {
        const listingId = (row as any).listing_id as string
        sales.set(listingId, (sales.get(listingId) ?? 0) + 1)
      }
    }

    const maps = await loadNameMaps(admin, rows)
    return NextResponse.json({
      listings: rows.map((r) => ({
        ...r,
        car_class_name: maps.classNames.get(r.car_class_id) ?? null,
        track_name: maps.trackNames.get(r.track_id) ?? null,
        seller_name: maps.driverNames.get(r.seller_driver_id) ?? null,
        purchased: false,
        is_owner: true,
        payout_ready: true,
        sales: sales.get(r.id) ?? 0,
      })),
    })
  }

  const { data: sellerRows, error: sellerError } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('driver_id, charges_enabled')
  if (sellerError) return NextResponse.json({ error: sellerError.message }, { status: 500 })
  const payoutReady = new Set(
    (sellerRows ?? [])
      .filter((row: any) => row.charges_enabled)
      .map((row: any) => row.driver_id as string)
  )

  const purchasedIds = new Set<string>()
  if (driver) {
    const { data: paidRows } = await admin
      .schema('pitboss')
      .from('marketplace_purchases')
      .select('listing_id')
      .eq('buyer_driver_id', driver.id)
      .eq('status', 'paid')
    for (const row of paidRows ?? []) purchasedIds.add((row as any).listing_id as string)
  }

  const [activeRes, purchasedRes] = await Promise.all([
    admin
      .schema('pitboss')
      .from('marketplace_listings')
      .select(LISTING_COLUMNS)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(BROWSE_LIMIT),
    purchasedIds.size > 0
      ? admin
          .schema('pitboss')
          .from('marketplace_listings')
          .select(LISTING_COLUMNS)
          .in('id', Array.from(purchasedIds))
      : Promise.resolve({ data: [] as any[], error: null }),
  ])
  if (activeRes.error) return NextResponse.json({ error: activeRes.error.message }, { status: 500 })
  if (purchasedRes.error) {
    return NextResponse.json({ error: purchasedRes.error.message }, { status: 500 })
  }

  const byId = new Map<string, ListingRow>()
  for (const row of [...(purchasedRes.data ?? []), ...(activeRes.data ?? [])] as ListingRow[]) {
    if (!byId.has(row.id)) byId.set(row.id, row)
  }
  const rows = Array.from(byId.values()).filter(
    (r) => purchasedIds.has(r.id) || (r.is_active && payoutReady.has(r.seller_driver_id))
  )
  rows.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))

  const maps = await loadNameMaps(admin, rows)
  return NextResponse.json({
    listings: rows.map((r) => ({
      ...r,
      car_class_name: maps.classNames.get(r.car_class_id) ?? null,
      track_name: maps.trackNames.get(r.track_id) ?? null,
      seller_name: maps.driverNames.get(r.seller_driver_id) ?? null,
      purchased: purchasedIds.has(r.id),
      is_owner: Boolean(driver && driver.id === r.seller_driver_id),
      payout_ready: payoutReady.has(r.seller_driver_id),
    })),
  })
}

type CreateBody = {
  title?: unknown
  description?: unknown
  car_class_id?: unknown
  track_id?: unknown
  conditions?: unknown
  session_type?: unknown
  price_cents?: unknown
  currency?: unknown
  setup_values?: unknown
}

// POST /api/pitboss/marketplace/listings — create a listing (any signed-in
// driver). setup_values is checked against the same param ranges the Setup
// Generator uses so a listing can only contain legal values for that class.
export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: CreateBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title || title.length > MAX_TITLE_LENGTH) {
    return NextResponse.json(
      { error: `title is required and must be ${MAX_TITLE_LENGTH} characters or fewer` },
      { status: 400 }
    )
  }

  let description: string | null = null
  if (body.description !== undefined && body.description !== null) {
    if (
      typeof body.description !== 'string' ||
      body.description.length > MAX_DESCRIPTION_LENGTH
    ) {
      return NextResponse.json(
        { error: `description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer` },
        { status: 400 }
      )
    }
    description = body.description.trim() || null
  }

  const carClassId = typeof body.car_class_id === 'string' ? body.car_class_id : ''
  const trackId = typeof body.track_id === 'string' ? body.track_id : ''
  const conditions = body.conditions
  const sessionType = body.session_type
  if (!carClassId || !trackId) {
    return NextResponse.json(
      { error: 'car_class_id and track_id are required' },
      { status: 400 }
    )
  }
  if (!MARKETPLACE_CONDITIONS.includes(conditions as any)) {
    return NextResponse.json(
      { error: `conditions must be one of: ${MARKETPLACE_CONDITIONS.join(', ')}` },
      { status: 400 }
    )
  }
  if (!MARKETPLACE_SESSION_TYPES.includes(sessionType as any)) {
    return NextResponse.json(
      { error: `session_type must be one of: ${MARKETPLACE_SESSION_TYPES.join(', ')}` },
      { status: 400 }
    )
  }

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

  const currencyRaw = typeof body.currency === 'string' ? body.currency.trim().toLowerCase() : ''
  const currency = currencyRaw || MARKETPLACE_DEFAULT_CURRENCY
  if (!isMarketplaceCurrency(currency)) {
    return NextResponse.json(
      {
        error: `currency must be one of: ${MARKETPLACE_CURRENCIES.map((c) => c.code).join(', ')}`,
      },
      { status: 400 }
    )
  }

  if (!body.setup_values || typeof body.setup_values !== 'object' || Array.isArray(body.setup_values)) {
    return NextResponse.json({ error: 'setup_values must be an object' }, { status: 400 })
  }
  const values = body.setup_values as Record<string, unknown>

  let ranges
  try {
    ranges = await fetchParamRanges(carClassId, sessionType as string)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load param ranges' },
      { status: 500 }
    )
  }
  if (ranges.length === 0) {
    return NextResponse.json(
      { error: 'No parameter ranges configured for this car class / session type' },
      { status: 422 }
    )
  }

  const rangeByKey = new Map(ranges.map((r) => [r.param_key, r]))
  const unknownKeys = Object.keys(values).filter((k) => !rangeByKey.has(k))
  if (unknownKeys.length > 0) {
    return NextResponse.json(
      { error: `Unknown setup parameter(s) for this car class: ${unknownKeys.join(', ')}` },
      { status: 400 }
    )
  }
  const outOfRange: string[] = []
  for (const [key, value] of Object.entries(values)) {
    const range = rangeByKey.get(key)!
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < range.min_value ||
      value > range.max_value
    ) {
      outOfRange.push(key)
    }
  }
  if (outOfRange.length > 0) {
    return NextResponse.json(
      { error: `Setup value(s) out of range for this car class: ${outOfRange.join(', ')}` },
      { status: 400 }
    )
  }
  const missingKeys = ranges.map((r) => r.param_key).filter((k) => !(k in values))
  if (missingKeys.length > 0) {
    return NextResponse.json(
      {
        error: `Missing setup value(s) for this car class / session type: ${missingKeys.join(', ')}`,
      },
      { status: 400 }
    )
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .insert({
      seller_driver_id: driver.id,
      title,
      description,
      car_class_id: carClassId,
      track_id: trackId,
      conditions,
      session_type: sessionType,
      setup_values: values,
      price_cents: priceCents,
      currency,
      is_active: true,
    })
    .select('id, created_at')
    .single()

  if (error || !data) {
    return NextResponse.json(
      { error: `Failed to create listing: ${error?.message ?? 'unknown error'}` },
      { status: 500 }
    )
  }
  return NextResponse.json({ listing: data }, { status: 201 })
}
