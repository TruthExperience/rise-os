// src/lib/pitboss/marketplace-stripe.ts
//
// Server-only Stripe REST helpers for the Setup Marketplace. Uses fetch
// directly instead of the stripe SDK so the project keeps its current
// dependencies. Webhook signatures are verified with node:crypto.

import crypto from 'crypto'
import { isStripeConfigured } from './marketplace'

type StripeParams = Record<string, unknown>

function appendForm(params: URLSearchParams, key: string, value: unknown) {
  if (value === undefined || value === null) return
  if (Array.isArray(value)) {
    value.forEach((item, index) => appendForm(params, `${key}[${index}]`, item))
  } else if (typeof value === 'object') {
    for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
      appendForm(params, `${key}[${childKey}]`, childValue)
    }
  } else {
    params.append(key, String(value))
  }
}

export type StripeRequestOptions = { stripeAccount?: string }

async function stripeFetch<T>(
  method: 'GET' | 'POST',
  path: string,
  body?: StripeParams,
  options?: StripeRequestOptions
): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('Payments are not set up yet.')

  const params = new URLSearchParams()
  if (body) {
    for (const [k, v] of Object.entries(body)) appendForm(params, k, v)
  }

  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      ...(options?.stripeAccount ? { 'Stripe-Account': options.stripeAccount } : {}),
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    ...(method === 'POST' ? { body: params.toString() } : {}),
    cache: 'no-store',
  })

  const data: any = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error?.message ?? `Stripe request failed (${res.status})`)
  }
  return data as T
}

export function stripePost<T>(
  path: string,
  body: StripeParams,
  options?: StripeRequestOptions
): Promise<T> {
  return stripeFetch<T>('POST', path, body, options)
}

export function stripeGet<T>(path: string, options?: StripeRequestOptions): Promise<T> {
  return stripeFetch<T>('GET', path, undefined, options)
}

// Accounts v2 endpoints take JSON bodies and need a version header.
const STRIPE_V2_VERSION = '2026-12-16.preview'

async function stripeFetchV2<T>(method: 'GET' | 'POST', path: string, body?: StripeParams): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('Payments are not set up yet.')

  const res = await fetch(`https://api.stripe.com/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': STRIPE_V2_VERSION,
      ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(method === 'POST' ? { body: JSON.stringify(body ?? {}) } : {}),
    cache: 'no-store',
  })

  const data: any = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error?.message ?? `Stripe request failed (${res.status})`)
  }
  return data as T
}

export function stripePostV2<T>(path: string, body: StripeParams): Promise<T> {
  return stripeFetchV2<T>('POST', path, body)
}

export function stripeGetV2<T>(path: string): Promise<T> {
  return stripeFetchV2<T>('GET', path)
}

export function isStripeWebhookConfigured(): boolean {
  return isStripeConfigured() && Boolean(process.env.STRIPE_WEBHOOK_SECRET)
}

// Verifies a Stripe webhook signature header: `t=<unix>,v1=<hex>[,v1=...]`.
// The signed payload is `${t}.${rawBody}` with HMAC-SHA256. Also rejects
// timestamps older than toleranceSeconds to block replays.
export function verifyStripeWebhook(
  payload: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = 300
): boolean {
  if (!signatureHeader) return false

  let timestamp: number | null = null
  const signatures: string[] = []
  for (const part of signatureHeader.split(',')) {
    const trimmed = part.trim()
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq)
    const value = trimmed.slice(eq + 1)
    if (key === 't') timestamp = Number(value)
    if (key === 'v1' && value) signatures.push(value)
  }

  if (timestamp === null || !Number.isFinite(timestamp) || signatures.length === 0) return false
  if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) return false

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${payload}`)
    .digest('hex')
  const expectedBuf = Buffer.from(expected, 'utf8')

  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, 'utf8')
    return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf)
  })
}
