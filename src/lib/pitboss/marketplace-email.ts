// src/lib/pitboss/marketplace-email.ts
//
// Sends marketplace alert emails with Resend (https://resend.com) over its
// REST API, so the project needs no new npm package. Email is best-effort:
// a missing key, a missing address or a failed send logs an error and never
// blocks the webhook, the confirm route or the in-app alert.
//
// Env vars (set in Vercel):
//   RESEND_API_KEY          API key from Resend. When missing, no email is sent.
//   MARKETPLACE_EMAIL_FROM  From address, e.g. "Rise OS <marketplace@yourdomain.com>".
//                           Defaults to Resend's test sender, which only delivers
//                           to the Resend account owner until a domain is verified.

import { createAdminClient } from '@/lib/supabase/server'
import { getAppUrl } from './marketplace'

type Admin = ReturnType<typeof createAdminClient>

const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const DEFAULT_FROM = 'Rise OS <onboarding@resend.dev>'
// Stop waiting on Resend after this many milliseconds so a slow email service
// cannot hold up the Stripe webhook or the checkout confirm route.
const RESEND_TIMEOUT_MS = 4000

export function isMarketplaceEmailConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY || '').trim())
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Finds the email for a pitboss.drivers row. The auth user's email is the
// source of truth; public.users.email is a fallback for linked rows.
export async function getDriverEmail(admin: Admin, driverId: string): Promise<string | null> {
  const { data: driver } = await admin
    .schema('pitboss')
    .from('drivers')
    .select('user_id, discord_id')
    .eq('id', driverId)
    .maybeSingle()
  if (!driver) return null

  const row = driver as { user_id: string | null; discord_id: string | null }
  if (!row.user_id && !row.discord_id) return null

  let query = admin.from('users').select('auth_user_id, email')
  query = row.user_id
    ? query.eq('id', row.user_id)
    : query.eq('discord_id', row.discord_id as string)
  const { data: user } = await query.maybeSingle()
  const userRow = user as { auth_user_id: string | null; email: string | null } | null

  if (userRow?.auth_user_id) {
    try {
      const { data: authUser, error } = await admin.auth.admin.getUserById(
        userRow.auth_user_id
      )
      if (!error && authUser?.user?.email) return authUser.user.email
    } catch (err) {
      console.error('marketplace email: could not read auth user', err)
    }
  }
  return userRow?.email ?? null
}

export async function sendMarketplaceAlertEmail(
  admin: Admin,
  input: {
    driverId: string
    title: string
    body: string
    linkPath: string
  }
): Promise<void> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim()
  if (!apiKey) return

  try {
    const to = await getDriverEmail(admin, input.driverId)
    if (!to) return

    const from = (process.env.MARKETPLACE_EMAIL_FROM || '').trim() || DEFAULT_FROM
    const link = `${getAppUrl()}${input.linkPath}`
    const subject = `Rise OS Marketplace: ${input.title}`
    const text = `${input.title}\n\n${input.body}\n\nOpen the marketplace: ${link}\n\nYou get this email because you use the Rise OS Setup Marketplace.`
    const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#0b0f14;font-family:Arial,Helvetica,sans-serif;color:#e6e9ee;">
  <div style="max-width:520px;margin:0 auto;background:#121821;border:1px solid #263140;border-radius:12px;padding:24px;">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#7dd3fc;">Rise OS Setup Marketplace</p>
    <h1 style="margin:0 0 12px;font-size:20px;color:#ffffff;">${escapeHtml(input.title)}</h1>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#cbd5e1;">${escapeHtml(input.body)}</p>
    <a href="${escapeHtml(link)}" style="display:inline-block;padding:10px 18px;background:#38bdf8;color:#0b0f14;font-weight:bold;text-decoration:none;border-radius:8px;">Open the marketplace</a>
    <p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#64748b;">You get this email because you use the Rise OS Setup Marketplace.</p>
  </div>
</body></html>`

    const res = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
      cache: 'no-store',
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    })
    if (!res.ok) {
      const data: any = await res.json().catch(() => ({}))
      console.error(
        'marketplace email send failed',
        res.status,
        data?.message ?? data?.error?.message ?? ''
      )
    }
  } catch (err) {
    console.error('marketplace email send failed', err)
  }
}
