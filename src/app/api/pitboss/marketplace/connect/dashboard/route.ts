import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { getAppUrl, isStripeConfigured } from '@/lib/pitboss/marketplace'
import { stripePostV2 } from '@/lib/pitboss/marketplace-stripe'

export const dynamic = 'force-dynamic'

// POST /api/pitboss/marketplace/connect/dashboard — creates a single-use link
// to the seller's Stripe Express dashboard so they can see payouts, payments,
// refunds and disputes. Stripe sends a login code to the seller.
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
    .select('stripe_account_id')
    .eq('driver_id', driver.id)
    .maybeSingle()

  const accountId = (row as { stripe_account_id: string } | null)?.stripe_account_id
  if (!accountId) {
    return NextResponse.json(
      { error: 'Set up payouts first to open your Stripe dashboard.' },
      { status: 400 }
    )
  }

  try {
    const appUrl = getAppUrl()
    const link = await stripePostV2<{ url: string }>('v2/core/account_links', {
      account: accountId,
      use_case: {
        type: 'account_dashboard',
        account_dashboard: {
          refresh_url: `${appUrl}/pitboss/marketplace?payouts=refresh`,
        },
      },
    })
    return NextResponse.json({ url: link.url })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not open your Stripe dashboard' },
      { status: 502 }
    )
  }
}
