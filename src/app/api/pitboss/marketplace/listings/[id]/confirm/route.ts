import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isStripeConfigured } from '@/lib/pitboss/marketplace'
import { stripeGet } from '@/lib/pitboss/marketplace-stripe'
import { notifySalePaid } from '@/lib/pitboss/marketplace-alerts'

export const dynamic = 'force-dynamic'

type CheckoutSession = {
  id: string
  status: string | null
  payment_status: string | null
  payment_intent: string | { id: string } | null
  metadata: Record<string, string> | null
}

// POST /api/pitboss/marketplace/listings/[id]/confirm
// Fallback for when the buyer returns from Stripe Checkout before the webhook
// arrives (or if the webhook is not set up). Asks Stripe for the Checkout
// Session and marks the purchase paid when Stripe says it is paid. Only the
// buyer who owns that session can confirm it.
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const driver = await getAuthedDriver()
  if (!driver) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { session_id?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const sessionId = typeof body.session_id === 'string' ? body.session_id.trim() : ''
  if (!sessionId || !sessionId.startsWith('cs_')) {
    return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: purchase, error } = await admin
    .schema('pitboss')
    .from('marketplace_purchases')
    .select(
      'id, status, listing_id, buyer_driver_id, seller_driver_id, amount_cents, platform_fee_cents, currency'
    )
    .eq('stripe_checkout_session_id', sessionId)
    .eq('listing_id', params.id)
    .eq('buyer_driver_id', driver.id)
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!purchase) return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
  if (purchase.status === 'paid') {
    return NextResponse.json({ purchased: true, status: 'paid' })
  }

  if (!isStripeConfigured()) {
    return NextResponse.json({ purchased: false, status: purchase.status })
  }

  // The Checkout Session lives on the seller's connected account (direct
  // charge), so Stripe needs that account id to find it.
  const { data: seller } = await admin
    .schema('pitboss')
    .from('marketplace_sellers')
    .select('stripe_account_id')
    .eq('driver_id', purchase.seller_driver_id)
    .maybeSingle()
  if (!seller?.stripe_account_id) {
    return NextResponse.json({ error: 'Seller payout account not found' }, { status: 409 })
  }

  let session: CheckoutSession
  try {
    session = await stripeGet<CheckoutSession>(
      `checkout/sessions/${encodeURIComponent(sessionId)}`,
      { stripeAccount: seller.stripe_account_id }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not check the payment' },
      { status: 502 }
    )
  }

  const meta = session.metadata ?? {}
  const sessionMatches =
    meta.listing_id === params.id && meta.buyer_driver_id === driver.id

  if (!sessionMatches || session.payment_status !== 'paid') {
    return NextResponse.json({ purchased: false, status: purchase.status })
  }

  const paymentIntent =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id ?? null

  const { error: updateError } = await admin
    .schema('pitboss')
    .from('marketplace_purchases')
    .update({
      status: 'paid',
      paid_at: new Date().toISOString(),
      stripe_payment_intent_id: paymentIntent,
    })
    .eq('id', purchase.id)
    .in('status', ['pending'])
  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  await notifySalePaid(admin, purchase as any)

  return NextResponse.json({ purchased: true, status: 'paid' })
}
