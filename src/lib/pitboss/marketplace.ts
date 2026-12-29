// src/lib/pitboss/marketplace.ts
//
// Shared, client-safe helpers for the Setup Marketplace: constants and price
// formatting. Server-only Stripe helpers live in marketplace-stripe.ts so
// client pages never pull in node:crypto.

export const MARKETPLACE_CURRENCY = 'gbp'

export const MARKETPLACE_CONDITIONS = ['dry', 'wet', 'mixed'] as const
export type MarketplaceCondition = (typeof MARKETPLACE_CONDITIONS)[number]

export const MARKETPLACE_SESSION_TYPES = [
  'race',
  'qualifying',
  'sprint',
  'time_trial',
  'practice',
] as const
export type MarketplaceSessionType = (typeof MARKETPLACE_SESSION_TYPES)[number]

export const MIN_PRICE_CENTS = 100
export const MAX_PRICE_CENTS = 100000
export const MAX_TITLE_LENGTH = 80
export const MAX_DESCRIPTION_LENGTH = 1000

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

export function formatMarketplacePrice(cents: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: MARKETPLACE_CURRENCY.toUpperCase(),
  }).format(cents / 100)
}

export function getAppUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '')
  if (explicit) return explicit
  const production = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim()
  if (production) return `https://${production}`
  const deployment = (process.env.VERCEL_URL || '').trim()
  if (deployment) return `https://${deployment}`
  return 'http://localhost:3000'
}

export function sessionTypeLabel(value: string): string {
  return value.replace(/_/g, ' ')
}
