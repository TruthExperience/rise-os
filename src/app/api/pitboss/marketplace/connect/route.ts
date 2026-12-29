import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import {
  getAppUrl,
  getPlatformFeePercent,
  isStripeConfigured,
} from '@/lib/pitboss/marketplace'
import { stripeGet, stripePost } from '@/lib/pitboss/marketplace-stripe'

export const dynamic = 'force-dynamic'

type StripeAccount = {
  id: string
  charges_enabled?: boolean
  payouts_enabled?: boolean
  details_submitted?: boolean
}

// GET /api/pitboss/marketplace/connect — the signed-in driver's payout status.
// Refreshes the flags from Stripe so a driver returning from onboarding sees
// the current state without waiting for a webhook.
export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data: row } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('driver_id, stripe_account_id, charges_enabled, payouts_enabled, details_submitted')
    .eq('driver_id', driver.id)
    .maybeSingle()

  const configured = isStripeConfigured()
  let seller = row as
    | {
        driver_id: string
        stripe_account_id: string
        charges_enabled: boolean
        payouts_enabled: boolean
        details_submitted: boolean
      }
    | null

  if (seller && configured) {
    try {
      const account = await stripeGet<StripeAccount>(`accounts/${seller.stripe_account_id}`)
      const next = {
        charges_enabled: Boolean(account.charges_enabled),
        payouts_enabled: Boolean(account.payouts_enabled),
        details_submitted: Boolean(account.details_submitted),
      }
      if (
        next.charges_enabled !== seller.charges_enabled ||
        next.payouts_enabled !== seller.payouts_enabled ||
        next.details_submitted !== seller.details_submitted
      ) {
        await admin
          .schema('pitboss')
          .from('marketplace_sellers')
          .update({ ...next, updated_at: new Date().toISOString() })
          .eq('driver_id', driver.id)
        seller = { ...seller, ...next }
      }
    } catch (err) {
      console.error('marketplace connect: failed to refresh Stripe account', err)
    }
  }

  return NextResponse.json({
    stripe_configured: configured,
    connected: Boolean(seller),
    charges_enabled: Boolean(seller?.charges_enabled),
    payouts_enabled: Boolean(seller?.payouts_enabled),
    details_submitted: Boolean(seller?.details_submitted),
    platform_fee_percent: getPlatformFeePercent(),
  })
}

// POST /api/pitboss/marketplace/connect — creates (or reuses) the driver's
// Stripe Express account and returns a hosted onboarding link.
export async function POST() {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!isStripeConfigured()) {
    return NextResponse.json({ error: 'Payments are not set up yet.' }, { status: 503 })
  }

  const admin = createAdminClient()
  const { data: row } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('driver_id, stripe_account_id')
    .eq('driver_id', driver.id)
    .maybeSingle()

  let accountId: string | null = (row as { stripe_account_id: string } | null)?.stripe_account_id ?? null

  if (!accountId) {
    try {
      const account = await stripePost<{ id: string }>('accounts', {
        type: 'express',
        capabilities: { transfers: { requested: true } },
        metadata: { driver_id: driver.id, product: 'rise_os_setup_marketplace' },
        business_profile: { product_description: 'Sim racing car setups sold on Rise OS' },
      })
      accountId = account.id
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to create payout account' },
        { status: 502 }
      )
    }

    const { error: insertError } = await admin
      .schema('pitboss')
      .from('marketplace_sellers')
      .insert({ driver_id: driver.id, stripe_account_id: accountId })
    if (insertError) {
      return NextResponse.json(
        { error: `Failed to save payout account: ${insertError.message}` },
        { status: 500 }
      )
    }
  }

  try {
    const appUrl = getAppUrl()
    const link = await stripePost<{ url: string }>('account_links', {
      account: accountId,
      refresh_url: `${appUrl}/pitboss/marketplace?payouts=refresh`,
      return_url: `${appUrl}/pitboss/marketplace?payouts=done`,
      type: 'account_onboarding',
    })
    return NextResponse.json({ url: link.url })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to start payout setup' },
      { status: 502 }
    )
  }
}
