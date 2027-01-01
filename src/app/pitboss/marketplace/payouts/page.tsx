'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  DEFAULT_PLATFORM_FEE_PERCENT,
  MARKETPLACE_SELLER_COUNTRIES,
  formatMarketplacePrice,
  platformFeeCents,
  sessionTypeLabel,
} from '@/lib/pitboss/marketplace'

interface PayoutStatus {
  stripe_configured: boolean
  connected: boolean
  charges_enabled: boolean
  payouts_enabled: boolean
  details_submitted: boolean
  platform_fee_percent: number
}

interface SellerListing {
  id: string
  title: string
  price_cents: number
  currency: string
  is_active: boolean
  sales?: number
  track_name?: string | null
  car_class_name?: string | null
  session_type?: string
}

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-800 py-2 last:border-b-0">
      <span className="text-gray-400 text-xs">{label}</span>
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
          ok ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-400'
        }`}
      >
        {ok ? 'Done' : 'Pending'}
      </span>
    </div>
  )
}

export default function SellerPayoutsPage() {
  const { status } = useSession()
  const router = useRouter()

  const [payouts, setPayouts] = useState<PayoutStatus | null>(null)
  const [listings, setListings] = useState<SellerListing[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [sellerCountry, setSellerCountry] = useState('')
  const [startingPayouts, setStartingPayouts] = useState(false)
  const [openingDashboard, setOpeningDashboard] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const [connectRes, mineRes] = await Promise.all([
        fetch('/api/pitboss/marketplace/connect'),
        fetch('/api/pitboss/marketplace/listings?mine=1'),
      ])
      const connectData = await connectRes.json()
      const mineData = await mineRes.json()
      if (!connectRes.ok) {
        throw new Error(connectData.error ?? 'Could not load payout status')
      }
      setPayouts(connectData)
      setListings(mineRes.ok ? (mineData.listings ?? []) : [])
    } catch (err: any) {
      setLoadError(err.message ?? 'Could not load payout details')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') load()
  }, [status, load])

  const feePercent = payouts?.platform_fee_percent ?? DEFAULT_PLATFORM_FEE_PERCENT

  const salesSummary = useMemo(() => {
    const rows = listings.map((l) => {
      const sales = l.sales ?? 0
      const grossCents = sales * l.price_cents
      const feeCents = platformFeeCents(l.price_cents, feePercent) * sales
      const netCents = Math.max(0, grossCents - feeCents)
      return { listing: l, sales, grossCents, feeCents, netCents }
    })
    const totals = new Map<
      string,
      { sales: number; grossCents: number; feeCents: number; netCents: number }
    >()
    for (const row of rows) {
      const key = row.listing.currency.toLowerCase()
      const current = totals.get(key) ?? { sales: 0, grossCents: 0, feeCents: 0, netCents: 0 }
      current.sales += row.sales
      current.grossCents += row.grossCents
      current.feeCents += row.feeCents
      current.netCents += row.netCents
      totals.set(key, current)
    }
    return { rows, totals: Array.from(totals.entries()) }
  }, [listings, feePercent])

  async function startPayouts() {
    setActionError('')
    if (payouts && !payouts.connected && !sellerCountry) {
      setActionError('Pick the country where you live first.')
      return
    }
    setStartingPayouts(true)
    try {
      const res = await fetch('/api/pitboss/marketplace/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payouts?.connected ? {} : { country: sellerCountry }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not start payout setup')
      window.location.assign(data.url)
    } catch (err: any) {
      setActionError(err.message)
      setStartingPayouts(false)
    }
  }

  async function openDashboard() {
    setActionError('')
    setOpeningDashboard(true)
    try {
      const res = await fetch('/api/pitboss/marketplace/connect/dashboard', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not open your Stripe dashboard')
      const opened = window.open(data.url, '_blank', 'noopener,noreferrer')
      if (!opened) window.location.assign(data.url)
    } catch (err: any) {
      setActionError(err.message)
    } finally {
      setOpeningDashboard(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  const activeListings = listings.filter((l) => l.is_active).length

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="px-4 pt-8 pb-4">
        <Link href="/pitboss/marketplace" className="text-white/40 text-sm">
          ← Setup Marketplace
        </Link>
        <h1 className="text-white font-black text-2xl mt-4">Payouts and tax</h1>
        <p className="text-gray-500 text-sm mt-1">
          Your Stripe payout status, fees, sales and tax forms.
        </p>
      </div>

      <div className="px-4 space-y-6">
        {loadError && (
          <div className="rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {loadError}
          </div>
        )}

        {/* Payout status */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-white text-sm font-semibold">Stripe payout status</p>
            {payouts?.charges_enabled ? (
              <span className="shrink-0 rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-400">
                Active ✓
              </span>
            ) : payouts && !payouts.stripe_configured ? (
              <span className="shrink-0 rounded-full bg-white/5 px-3 py-1 text-xs text-gray-400">
                Not available yet
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-semibold text-yellow-300">
                Needs setup
              </span>
            )}
          </div>

          {payouts && (
            <div className="mt-3">
              <StatusRow label="Stripe account created" ok={payouts.connected} />
              <StatusRow label="Details submitted" ok={payouts.details_submitted} />
              <StatusRow label="Card payments enabled" ok={payouts.charges_enabled} />
              <StatusRow label="Payouts enabled" ok={payouts.payouts_enabled} />
            </div>
          )}

          {payouts && !payouts.stripe_configured && (
            <p className="text-gray-500 text-xs mt-3">
              Card payments are not set up on Rise OS yet. Check back later.
            </p>
          )}

          {payouts?.stripe_configured && !payouts.charges_enabled && !payouts.connected && (
            <div className="mt-3">
              <label
                htmlFor="payout-country"
                className="block text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1.5"
              >
                Country
              </label>
              <select
                id="payout-country"
                value={sellerCountry}
                onChange={(e) => setSellerCountry(e.target.value)}
                className="w-full rounded-xl bg-[#1A1A1A] border border-gray-800 px-3 py-2 text-white text-xs focus:outline-none focus:border-[#E8284A]"
              >
                <option value="">Select the country where you live…</option>
                {MARKETPLACE_SELLER_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="text-gray-600 text-[11px] mt-1">
                Stripe uses this to create your payout account. Pick the country where you live.
              </p>
            </div>
          )}

          <div className="mt-3 space-y-2">
            {payouts?.stripe_configured && !payouts.charges_enabled && (
              <button
                onClick={startPayouts}
                disabled={startingPayouts || !payouts}
                className="w-full rounded-xl bg-[#E8284A] px-3 py-2.5 text-xs font-bold text-white disabled:opacity-40"
              >
                {startingPayouts
                  ? 'Opening Stripe…'
                  : payouts.connected
                    ? 'Finish payout setup'
                    : 'Set up payouts with Stripe'}
              </button>
            )}
            {payouts?.connected && (
              <button
                onClick={openDashboard}
                disabled={openingDashboard}
                className="w-full rounded-xl border border-gray-700 px-3 py-2.5 text-xs font-bold text-white disabled:opacity-40"
              >
                {openingDashboard ? 'Opening…' : 'Open Stripe Express dashboard'}
              </button>
            )}
            {payouts?.connected && (
              <p className="text-gray-600 text-[11px]">
                Stripe sends a login code to your email. The dashboard shows payouts, refunds,
                disputes and tax documents.
              </p>
            )}
            {actionError && <p className="text-red-400 text-xs">{actionError}</p>}
          </div>
        </div>

        {/* Fees */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <p className="text-white text-sm font-semibold">Fees</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-400">
            <li>Rise OS keeps {feePercent}% of each sale as a platform fee.</li>
            <li>Stripe takes its payment fee from your share.</li>
            <li>
              Refunds, disputes and losses come out of your Stripe balance. Under Stripe Managed
              Risk, you cover them, not Rise OS.
            </li>
            <li>For a sale of {formatMarketplacePrice(1000)}, you receive{' '}
              {formatMarketplacePrice(1000 - platformFeeCents(1000, feePercent))} before Stripe&apos;s
              payment fee.
            </li>
          </ul>
          <p className="mt-2 text-xs text-gray-500">
            Full rules are in the{' '}
            <Link href="/legal/seller-terms" className="text-[#E8284A] underline">
              Seller Terms
            </Link>{' '}
            and{' '}
            <Link href="/legal/refund-policy" className="text-[#E8284A] underline">
              Refund Policy
            </Link>
            .
          </p>
        </div>

        {/* Sales summary */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-white text-sm font-semibold">Sales summary</p>
            <span className="shrink-0 text-gray-500 text-xs">
              {activeListings === 1 ? '1 active listing' : `${activeListings} active listings`}
            </span>
          </div>

          {salesSummary.rows.length === 0 ? (
            <p className="text-gray-500 text-xs mt-2">
              You have no listings yet.{' '}
              <Link href="/pitboss/marketplace/sell" className="text-[#E8284A] underline">
                Sell a setup
              </Link>{' '}
              to start earning.
            </p>
          ) : (
            <>
              {salesSummary.totals.map(([currency, total]) => (
                <div key={currency} className="mt-3 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-gray-500 text-[10px] uppercase tracking-wide">Sales</p>
                    <p className="text-white text-sm font-bold">{total.sales}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-[10px] uppercase tracking-wide">Gross</p>
                    <p className="text-white text-sm font-bold">
                      {formatMarketplacePrice(total.grossCents, currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-[10px] uppercase tracking-wide">
                      After Rise OS fee
                    </p>
                    <p className="text-green-400 text-sm font-bold">
                      {formatMarketplacePrice(total.netCents, currency)}
                    </p>
                  </div>
                </div>
              ))}
              <p className="text-gray-600 text-[11px] mt-1">
                Before Stripe&apos;s payment fee. Only paid sales are counted; refunded sales
                are not.
              </p>

              <div className="mt-4 space-y-2">
                {salesSummary.rows.map(({ listing, sales, grossCents, netCents }) => (
                  <Link
                    key={listing.id}
                    href={`/pitboss/marketplace/${listing.id}`}
                    className="block rounded-lg border border-gray-800 px-3 py-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white text-xs font-semibold truncate">{listing.title}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          listing.is_active
                            ? 'bg-[#E8284A]/20 text-[#E8284A]'
                            : 'bg-white/10 text-gray-400'
                        }`}
                      >
                        {listing.is_active ? 'Active' : 'Removed'}
                      </span>
                    </div>
                    <p className="text-gray-500 text-[11px] mt-0.5 truncate">
                      {[
                        listing.track_name,
                        listing.car_class_name,
                        listing.session_type ? sessionTypeLabel(listing.session_type) : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || formatMarketplacePrice(listing.price_cents, listing.currency)}
                    </p>
                    <p className="text-gray-400 text-[11px] mt-1">
                      {sales === 1 ? '1 sale' : `${sales} sales`} · Gross{' '}
                      {formatMarketplacePrice(grossCents, listing.currency)} · You get{' '}
                      {formatMarketplacePrice(netCents, listing.currency)} before Stripe&apos;s fee
                    </p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Tax */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <p className="text-white text-sm font-semibold">Tax details and forms</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-400">
            <li>
              Stripe handles payouts and tax reporting for your Express account. Stripe collects the
              tax details it needs during payout setup.
            </li>
            <li>
              In the United States, Stripe issues Form 1099 for sellers who meet the reporting
              threshold. Find your forms in the Stripe Express dashboard under Tax documents.
            </li>
            <li>
              Sellers in other countries get the tax forms Stripe provides for that country. Check
              your Stripe Express dashboard or Stripe&apos;s help pages.
            </li>
          </ul>
          <p className="mt-2 text-xs text-gray-500">
            This page is general information, not tax advice. Ask a tax professional about your own
            situation.
          </p>
        </div>
      </div>
    </div>
  )
}
