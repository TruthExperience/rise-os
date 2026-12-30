// src/lib/pitboss/marketplace.ts
//
// Shared, client-safe helpers for the Setup Marketplace: constants and price
// formatting. Server-only Stripe helpers live in marketplace-stripe.ts so
// client pages never pull in node:crypto.

export const MARKETPLACE_DEFAULT_CURRENCY = 'usd'

// Currencies a seller can price a setup in. All use 2 decimal places and are
// supported by Stripe Checkout.
export const MARKETPLACE_CURRENCIES = [
  { code: 'usd', symbol: '$', name: 'US Dollar' },
  { code: 'gbp', symbol: '£', name: 'British Pound' },
  { code: 'eur', symbol: '€', name: 'Euro' },
  { code: 'cad', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'aud', symbol: 'A$', name: 'Australian Dollar' },
] as const

export type MarketplaceCurrency = (typeof MARKETPLACE_CURRENCIES)[number]['code']

export function isMarketplaceCurrency(value: unknown): value is MarketplaceCurrency {
  return (
    typeof value === 'string' &&
    MARKETPLACE_CURRENCIES.some((c) => c.code === value.toLowerCase())
  )
}

export function marketplaceCurrencySymbol(code: string): string {
  const key = code.toLowerCase()
  return MARKETPLACE_CURRENCIES.find((c) => c.code === key)?.symbol ?? '$'
}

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

export function formatMarketplacePrice(
  cents: number,
  currency: string = MARKETPLACE_DEFAULT_CURRENCY
): string {
  const code = isMarketplaceCurrency(currency)
    ? currency.toLowerCase()
    : MARKETPLACE_DEFAULT_CURRENCY
  return new Intl.NumberFormat(code === 'usd' ? 'en-US' : 'en-GB', {
    style: 'currency',
    currency: code.toUpperCase(),
  }).format(cents / 100)
}

// Countries where a US-based Stripe platform can create connected seller
// accounts that take card payments with the Express dashboard. Checked
// against Stripe's country rules on 30 Dec 2026. Countries that Stripe
// blocks for a US platform (GH, ID, IN, KE, NG, ZA) are left out so sellers
// do not pick a country that fails during payout setup. Sellers pick their
// country because Stripe needs it when it creates the account.
export const MARKETPLACE_SELLER_COUNTRIES = [
  { code: 'AU', name: 'Australia' },
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'CA', name: 'Canada' },
  { code: 'HR', name: 'Croatia' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DK', name: 'Denmark' },
  { code: 'EE', name: 'Estonia' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'GI', name: 'Gibraltar' },
  { code: 'GR', name: 'Greece' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IT', name: 'Italy' },
  { code: 'JP', name: 'Japan' },
  { code: 'LV', name: 'Latvia' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'MT', name: 'Malta' },
  { code: 'MX', name: 'Mexico' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'NO', name: 'Norway' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RO', name: 'Romania' },
  { code: 'SG', name: 'Singapore' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'ES', name: 'Spain' },
  { code: 'SE', name: 'Sweden' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'TH', name: 'Thailand' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'US', name: 'United States' },
] as const

export function isMarketplaceSellerCountry(value: string): boolean {
  return MARKETPLACE_SELLER_COUNTRIES.some((c) => c.code === value)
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
