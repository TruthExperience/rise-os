import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import {
  getAppUrl,
  getPlatformFeePercent,
  isMarketplaceSellerCountry,
  isStripeConfigured,
} from '@/lib/pitboss/marketplace'
import { stripeGet, stripeGetV2, stripePostV2 } from '@/lib/pitboss/marketplace-stripe'

export const dynamic = 'force-dynamic'

type StripeAccount = {
  id: string
  charges_enabled?: boolean
  payouts_enabled?: boolean
  details_submitted?: boolean
}

type StripeV2Account = {
  id: string
  configuration?: {
    merchant?: {
      capabilities?: {
        card_payments?: { status?: string }
      }
    }
  }
}

// Seller accounts can take direct card charges when Stripe reports the
// account as enabled. Accounts v1 works for v2 accounts too; the v2 merchant
// capability is the fallback.
async function refreshPayoutStatus(accountId: string) {
  try {
    const legacy = await stripeGet<StripeAccount>(
      `accounts/${encodeURIComponent(accountId)}`
    )
    return {
      charges_enabled: Boolean(legacy.charges_enabled),
      payouts_enabled: Boolean(legacy.payouts_enabled),
      details_submitted: Boolean(legacy.details_submitted),
    }
  } catch (err) {
    console.error('marketplace connect: v1 account refresh failed', err)
  }
  try {
    const account = await stripeGetV2<StripeV2Account>(
      `v2/core/accounts/${encodeURIComponent(accountId)}?include=configuration.merchant`
    )
    const status = account.configuration?.merchant?.capabilities?.card_payments?.status
    if (status) {
      const active = status === 'active'
      return {
        charges_enabled: active,
        payouts_enabled: active,
        details_submitted: active,
      }
    }
  } catch (err) {
    console.error('marketplace connect: v2 account refresh failed', err)
  }
  return null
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
      const next = await refreshPayoutStatus(seller.stripe_account_id)
      if (
        next &&
        (next.charges_enabled !== seller.charges_enabled ||
          next.payouts_enabled !== seller.payouts_enabled ||
          next.details_submitted !== seller.details_submitted)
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
export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!isStripeConfigured()) {
    return NextResponse.json({ error: 'Payments are not set up yet.' }, { status: 503 })
  }

  let body: { country?: unknown } = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }
  const country = typeof body.country === 'string' ? body.country.trim().toUpperCase() : ''

  const admin = createAdminClient()
  const { data: row } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('driver_id, stripe_account_id')
    .eq('driver_id', driver.id)
    .maybeSingle()

  let accountId: string | null = (row as { stripe_account_id: string } | null)?.stripe_account_id ?? null

  if (!accountId) {
    // Sellers can be anywhere Stripe supports. The country is needed once,
    // when the payout account is created.
    if (!isMarketplaceSellerCountry(country)) {
      return NextResponse.json(
        { error: 'Pick the country where you live to set up payouts.' },
        { status: 400 }
      )
    }
    try {
      // Accounts v2 with Stripe Managed Risk: the seller is a merchant with
      // direct charges. Stripe collects payment fees from the seller's sales
      // and covers unrecoverable negative balances. Rise OS is not liable for
      // the seller's losses.
      const account = await stripePostV2<{ id: string }>('v2/core/accounts', {
        dashboard: 'express',
        identity: { country },
        defaults: {
          responsibilities: {
            fees_collector: 'stripe',
            losses_collector: 'stripe',
          },
        },
        configuration: {
          merchant: {
            capabilities: {
              card_payments: { requested: true },
            },
          },
        },
        metadata: { driver_id: driver.id, product: 'rise_os_setup_marketplace' },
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
    const link = await stripePostV2<{ url: string }>('v2/core/account_links', {
      account: accountId,
      use_case: {
        type: 'account_onboarding',
        account_onboarding: {
          refresh_url: `${appUrl}/pitboss/marketplace?payouts=refresh`,
          return_url: `${appUrl}/pitboss/marketplace?payouts=done`,
        },
      },
    })
    return NextResponse.json({ url: link.url })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to start payout setup' },
      { status: 502 }
    )
  }
}
