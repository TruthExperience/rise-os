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

// Rise OS keeps a share of each paid sale. Set MARKETPLACE_PLATFORM_FEE_PERCENT
// to change it (0 to 90). A missing or invalid value falls back to 10%.
export const DEFAULT_PLATFORM_FEE_PERCENT = 10

export function getPlatformFeePercent(): number {
  const raw = process.env.MARKETPLACE_PLATFORM_FEE_PERCENT
  if (raw === undefined || raw === null || raw.trim() === '') {
    return DEFAULT_PLATFORM_FEE_PERCENT
  }
  const value = Number(raw)
  if (!Number.isFinite(value) || value < 0 || value > 90) {
    return DEFAULT_PLATFORM_FEE_PERCENT
  }
  return value
}

export function platformFeeCents(
  priceCents: number,
  feePercent: number = getPlatformFeePercent()
): number {
  if (!Number.isFinite(priceCents) || priceCents <= 0) return 0
  const fee = Math.round((priceCents * feePercent) / 100)
  return Math.max(0, Math.min(priceCents, fee))
}

export function formatMarketplacePrice(cents: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: MARKETPLACE_CURRENCY.toUpperCase(),
  }).format(cents / 100)
}

// Country for new Stripe seller accounts. Set MARKETPLACE_SELLER_COUNTRY to a
// two-letter ISO country code. A missing or invalid value falls back to GB.
export const DEFAULT_SELLER_COUNTRY = 'GB'

export function getSellerCountry(): string {
  const raw = (process.env.MARKETPLACE_SELLER_COUNTRY || '').trim().toUpperCase()
  return /^[A-Z]{2}$/.test(raw) ? raw : DEFAULT_SELLER_COUNTRY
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
