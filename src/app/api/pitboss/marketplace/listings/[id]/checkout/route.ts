import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import {
  getAppUrl,
  getPlatformFeePercent,
  isStripeConfigured,
  MARKETPLACE_DEFAULT_CURRENCY,
  platformFeeCents,
} from '@/lib/pitboss/marketplace'
import { stripePost } from '@/lib/pitboss/marketplace-stripe'
import { getDriverEmail } from '@/lib/pitboss/marketplace-email'

export const dynamic = 'force-dynamic'

// POST /api/pitboss/marketplace/listings/[id]/checkout
// Starts a Stripe Checkout Session for the listing. The payment is a direct
// charge on the seller's connected Stripe account, so the seller is the
// merchant of record and covers Stripe's payment fee and losses. Rise OS keeps
// only its application fee. Returns the hosted checkout URL for the browser.
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Payments are not set up yet.' },
      { status: 503 }
    )
  }

  const admin = createAdminClient()
  const { data: listing, error } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .select('id, seller_driver_id, title, price_cents, currency, is_active')
    .eq('id', params.id)
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!listing || !listing.is_active) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  }
  if (listing.seller_driver_id === driver.id) {
    return NextResponse.json({ error: 'You cannot buy your own setup.' }, { status: 400 })
  }

  const { data: existingPurchase } = await admin
    .schema('pitboss')
    .from('marketplace_purchases')
    .select('id')
    .eq('listing_id', listing.id)
    .eq('buyer_driver_id', driver.id)
    .eq('status', 'paid')
    .maybeSingle()
  if (existingPurchase) {
    return NextResponse.json({ error: 'You already own this setup.' }, { status: 409 })
  }

  const { data: seller } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('stripe_account_id, charges_enabled')
    .eq('driver_id', listing.seller_driver_id)
    .maybeSingle()
  if (!seller || !seller.charges_enabled) {
    return NextResponse.json(
      { error: 'This seller has not finished payout setup yet.' },
      { status: 409 }
    )
  }

  const appUrl = getAppUrl()
  const metadata = {
    listing_id: listing.id as string,
    buyer_driver_id: driver.id,
    seller_driver_id: listing.seller_driver_id as string,
  }
  // Direct charge on the seller's account: the buyer pays the seller, Stripe
  // takes its payment fee from the seller, and Rise OS takes an application
  // fee. No transfer_data means Rise OS does not take on seller losses.
  const feeCents = platformFeeCents(listing.price_cents, getPlatformFeePercent())
  const currency = listing.currency || MARKETPLACE_DEFAULT_CURRENCY
  // Stripe emails the buyer a receipt when receipt_email is set on a live
  // payment, even if the seller's email settings are off. Checkout pre-fills
  // the same address so the buyer and the receipt use one email.
  const buyerEmail = await getDriverEmail(admin, driver.id)

  let session: { id: string; url: string | null }
  try {
    session = await stripePost<{ id: string; url: string | null }>(
      'checkout/sessions',
      {
        mode: 'payment',
        ...(buyerEmail ? { customer_email: buyerEmail } : {}),
        success_url: `${appUrl}/pitboss/marketplace/${listing.id}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/pitboss/marketplace/${listing.id}?checkout=cancelled`,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency,
              unit_amount: listing.price_cents,
              product_data: { name: listing.title },
            },
          },
        ],
        metadata,
        payment_intent_data: {
          metadata,
          ...(buyerEmail ? { receipt_email: buyerEmail } : {}),
          ...(feeCents > 0 ? { application_fee_amount: feeCents } : {}),
        },
      },
      { stripeAccount: seller.stripe_account_id }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to start checkout' },
      { status: 502 }
    )
  }
  if (!session.url) {
    return NextResponse.json({ error: 'Stripe did not return a checkout link' }, { status: 502 })
  }

  const { error: insertError } = await admin
    .schema('pitboss')
    .from('marketplace_purchases')
    .insert({
      listing_id: listing.id,
      buyer_driver_id: driver.id,
      seller_driver_id: listing.seller_driver_id,
      amount_cents: listing.price_cents,
      platform_fee_cents: feeCents,
      currency,
      stripe_checkout_session_id: session.id,
      status: 'pending',
    })
  if (insertError) {
    return NextResponse.json(
      { error: `Failed to record purchase: ${insertError.message}` },
      { status: 500 }
    )
  }

  return NextResponse.json({ url: session.url })
}
