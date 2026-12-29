import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { stripeGet, verifyStripeWebhook } from '@/lib/pitboss/marketplace-stripe'

export const dynamic = 'force-dynamic'

// POST /api/pitboss/marketplace/stripe/webhook
// Stripe calls this after checkout finishes and when a connected account
// changes. The signature is checked against the raw body before anything is
// trusted.
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'Webhook is not configured' }, { status: 503 })
  }

  const payload = await req.text()
  const signature = req.headers.get('stripe-signature')
  if (!verifyStripeWebhook(payload, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let event: any
  try {
    event = JSON.parse(payload)
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  }

  const admin = createAdminClient()
  const type = typeof event?.type === 'string' ? event.type : ''
  const object = event?.data?.object ?? {}

  if (
    type === 'checkout.session.completed' ||
    type === 'checkout.session.async_payment_succeeded'
  ) {
    const sessionId = typeof object.id === 'string' ? object.id : null
    if (sessionId && object.payment_status === 'paid') {
      const { error } = await admin
        .schema('pitboss')
        .from('marketplace_purchases')
        .update({
          status: 'paid',
          paid_at: new Date().toISOString(),
          stripe_payment_intent_id:
            typeof object.payment_intent === 'string' ? object.payment_intent : null,
        })
        .eq('stripe_checkout_session_id', sessionId)
        .in('status', ['pending'])
      if (error) {
        // Non-2xx makes Stripe retry the webhook.
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }
  } else if (type === 'checkout.session.expired') {
    const sessionId = typeof object.id === 'string' ? object.id : null
    if (sessionId) {
      await admin
        .schema('pitboss')
        .from('marketplace_purchases')
        .update({ status: 'expired' })
        .eq('stripe_checkout_session_id', sessionId)
        .eq('status', 'pending')
    }
  } else if (type === 'checkout.session.async_payment_failed') {
    const sessionId = typeof object.id === 'string' ? object.id : null
    if (sessionId) {
      await admin
        .schema('pitboss')
        .from('marketplace_purchases')
        .update({ status: 'failed' })
        .eq('stripe_checkout_session_id', sessionId)
        .eq('status', 'pending')
    }
  } else if (type === 'account.updated' || type.startsWith('v2.core.account')) {
    // Accounts v2 events carry the account id on related_object. Read the v1
    // account flags so v1 and v2 events store the same values.
    const accountId =
      typeof object.id === 'string'
        ? object.id
        : typeof event?.related_object?.id === 'string'
          ? event.related_object.id
          : null
    if (accountId) {
      let next = {
        charges_enabled: Boolean(object.charges_enabled),
        payouts_enabled: Boolean(object.payouts_enabled),
        details_submitted: Boolean(object.details_submitted),
      }
      try {
        const account = await stripeGet<{
          charges_enabled?: boolean
          payouts_enabled?: boolean
          details_submitted?: boolean
        }>(`accounts/${encodeURIComponent(accountId)}`)
        next = {
          charges_enabled: Boolean(account.charges_enabled),
          payouts_enabled: Boolean(account.payouts_enabled),
          details_submitted: Boolean(account.details_submitted),
        }
      } catch (err) {
        // v1 account.updated already carries the flags; v2 events do not.
        if (type.startsWith('v2.core.account')) {
          console.error('marketplace webhook: could not read account', err)
          return NextResponse.json({ error: 'Could not read account' }, { status: 500 })
        }
      }
      const { error } = await admin
        .schema('pitboss')
        .from('marketplace_sellers')
        .update({
          ...next,
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_account_id', accountId)
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }
  }

  return NextResponse.json({ received: true })
}
