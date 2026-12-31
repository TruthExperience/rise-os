// src/lib/pitboss/marketplace-alerts.ts
//
// Notices for the Setup Marketplace. Each alert is stored per driver in
// pitboss.marketplace_alerts as an in-app notice, and a new alert also sends
// an email when RESEND_API_KEY is set (see marketplace-email.ts). A unique
// index on (driver_id, purchase_id, kind) lets the webhook and the checkout
// confirm route both notify without duplicate notices or duplicate emails:
// only the call that actually inserts the row sends the email. The buyer
// receipt alert skips the Resend email because Stripe emails the receipt.

import { createAdminClient } from '@/lib/supabase/server'
import { formatMarketplacePrice } from './marketplace'
import { sendMarketplaceAlertEmail } from './marketplace-email'

type Admin = ReturnType<typeof createAdminClient>

export type MarketplaceAlertKind =
  | 'sale'
  | 'receipt'
  | 'payment_failed'
  | 'checkout_expired'
  | 'refund'
  | 'dispute'

export interface AlertPurchase {
  id: string
  listing_id: string
  buyer_driver_id: string
  seller_driver_id: string
  amount_cents: number
  platform_fee_cents: number
  currency: string
}

export async function createMarketplaceAlert(
  admin: Admin,
  input: {
    driverId: string
    kind: MarketplaceAlertKind
    purchaseId: string
    listingId: string
    title: string
    body: string
    linkPath?: string
    // Set false to keep the alert in the app and skip the Resend email.
    email?: boolean
  }
) {
  const { data, error } = await admin
    .schema('pitboss')
    .from('marketplace_alerts')
    .upsert(
      {
        driver_id: input.driverId,
        kind: input.kind,
        purchase_id: input.purchaseId,
        listing_id: input.listingId,
        title: input.title,
        body: input.body,
      },
      { onConflict: 'driver_id,purchase_id,kind', ignoreDuplicates: true }
    )
    .select('id')
  if (error) {
    console.error('marketplace alert write failed', error)
    return
  }
  // The alert already existed (webhook and confirm both fired). Do not email twice.
  if (!data || data.length === 0) return
  if (input.email === false) return

  await sendMarketplaceAlertEmail(admin, {
    driverId: input.driverId,
    title: input.title,
    body: input.body,
    linkPath: input.linkPath ?? '/pitboss/marketplace',
  })
}

async function listingTitle(admin: Admin, listingId: string): Promise<string> {
  const { data } = await admin
    .schema('pitboss')
    .from('marketplace_listings')
    .select('title')
    .eq('id', listingId)
    .maybeSingle()
  return (data as { title: string } | null)?.title ?? 'your setup'
}

// Seller notice and buyer receipt when a purchase is paid.
export async function notifySalePaid(admin: Admin, purchase: AlertPurchase) {
  const title = await listingTitle(admin, purchase.listing_id)
  const price = formatMarketplacePrice(purchase.amount_cents, purchase.currency)
  const fee = formatMarketplacePrice(purchase.platform_fee_cents, purchase.currency)
  const net = formatMarketplacePrice(
    Math.max(0, purchase.amount_cents - purchase.platform_fee_cents),
    purchase.currency
  )
  await createMarketplaceAlert(admin, {
    driverId: purchase.seller_driver_id,
    kind: 'sale',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Your setup sold',
    body: `"${title}" sold for ${price}. Rise OS keeps ${fee}. You get ${net} before Stripe's payment fee.`,
    linkPath: '/pitboss/marketplace/sell',
  })
  await createMarketplaceAlert(admin, {
    driverId: purchase.buyer_driver_id,
    kind: 'receipt',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Purchase receipt',
    body: `Your payment of ${price} for "${title}" went through.`,
    linkPath: `/pitboss/marketplace/${purchase.listing_id}`,
    // Stripe sends the official receipt email to the buyer at checkout.
    email: false,
  })
}

// Buyer notice when a payment fails or the checkout session expires.
export async function notifyPurchaseProblem(
  admin: Admin,
  purchase: AlertPurchase,
  kind: 'payment_failed' | 'checkout_expired'
) {
  const title = await listingTitle(admin, purchase.listing_id)
  await createMarketplaceAlert(admin, {
    driverId: purchase.buyer_driver_id,
    kind,
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: kind === 'payment_failed' ? 'Payment failed' : 'Checkout expired',
    body:
      kind === 'payment_failed'
        ? `Your payment for "${title}" failed. Open the setup and try again.`
        : `Your checkout for "${title}" expired. You were not charged.`,
    linkPath: `/pitboss/marketplace/${purchase.listing_id}`,
  })
}

// Both sides when Stripe reports a refund on the sale.
export async function notifyRefund(admin: Admin, purchase: AlertPurchase, refundedCents: number) {
  const title = await listingTitle(admin, purchase.listing_id)
  const amount = formatMarketplacePrice(refundedCents, purchase.currency)
  await createMarketplaceAlert(admin, {
    driverId: purchase.seller_driver_id,
    kind: 'refund',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Sale refunded',
    body: `"${title}" was refunded (${amount}). The refund comes out of your Stripe balance.`,
    linkPath: '/pitboss/marketplace/sell',
  })
  await createMarketplaceAlert(admin, {
    driverId: purchase.buyer_driver_id,
    kind: 'refund',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Purchase refunded',
    body: `Your purchase of "${title}" was refunded (${amount}).`,
    linkPath: `/pitboss/marketplace/${purchase.listing_id}`,
  })
}

// Both sides when a buyer opens a card dispute.
export async function notifyDispute(admin: Admin, purchase: AlertPurchase) {
  const title = await listingTitle(admin, purchase.listing_id)
  await createMarketplaceAlert(admin, {
    driverId: purchase.seller_driver_id,
    kind: 'dispute',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Sale disputed',
    body: `A buyer disputed "${title}". Add evidence in your Stripe dashboard.`,
    linkPath: '/pitboss/marketplace/sell',
  })
  await createMarketplaceAlert(admin, {
    driverId: purchase.buyer_driver_id,
    kind: 'dispute',
    purchaseId: purchase.id,
    listingId: purchase.listing_id,
    title: 'Dispute opened',
    body: `You opened a dispute for "${title}". Stripe will contact you with the outcome.`,
    linkPath: `/pitboss/marketplace/${purchase.listing_id}`,
  })
}
