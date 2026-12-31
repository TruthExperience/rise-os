'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  formatMarketplacePrice,
  MARKETPLACE_CONDITIONS,
  MARKETPLACE_SELLER_COUNTRIES,
  MARKETPLACE_SESSION_TYPES,
  sessionTypeLabel,
} from '@/lib/pitboss/marketplace'

interface CarClassOption {
  id: string
  display_name: string
}

interface TrackOption {
  id: string
  name: string
}

interface Listing {
  id: string
  title: string
  description: string | null
  price_cents: number
  currency: string
  conditions: string
  session_type: string
  car_class_id: string
  track_id: string
  car_class_name: string | null
  track_name: string | null
  seller_driver_id: string
  seller_name: string | null
  is_active: boolean
  is_owner: boolean
  purchased: boolean
  created_at: string
  sales?: number
}

interface PayoutStatus {
  stripe_configured: boolean
  connected: boolean
  charges_enabled: boolean
  payouts_enabled: boolean
  details_submitted: boolean
  platform_fee_percent: number
}

interface MarketplaceAlert {
  id: string
  kind: string
  listing_id: string | null
  title: string
  body: string
  read_at: string | null
  created_at: string
}

interface MarketplacePurchase {
  id: string
  listing_id: string
  title: string
  status: string
  amount_cents: number
  currency: string
  created_at: string
  paid_at: string | null
}

function purchaseStatusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'Pending'
    case 'refunded':
      return 'Refunded'
    case 'disputed':
      return 'Disputed'
    case 'failed':
      return 'Failed'
    case 'expired':
      return 'Expired'
    default:
      return status
  }
}

function ListingMeta({ listing }: { listing: Listing }) {
  return (
    <p className="text-gray-500 text-xs mt-0.5 truncate">
      {[
        listing.track_name,
        listing.car_class_name,
        listing.conditions,
        sessionTypeLabel(listing.session_type),
      ]
        .filter(Boolean)
        .join(' · ')}
    </p>
  )
}

export default function MarketplacePage() {
  const { status } = useSession()
  const router = useRouter()

  const [listings, setListings] = useState<Listing[]>([])
  const [myListings, setMyListings] = useState<Listing[]>([])
  const [carClasses, setCarClasses] = useState<CarClassOption[]>([])
  const [tracks, setTracks] = useState<TrackOption[]>([])
  const [payouts, setPayouts] = useState<PayoutStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [payoutError, setPayoutError] = useState('')
  const [startingPayouts, setStartingPayouts] = useState(false)
  const [openingDashboard, setOpeningDashboard] = useState(false)
  const [sellerCountry, setSellerCountry] = useState('')
  const [alerts, setAlerts] = useState<MarketplaceAlert[]>([])
  const [unreadAlerts, setUnreadAlerts] = useState(0)
  const [purchaseHistory, setPurchaseHistory] = useState<MarketplacePurchase[]>([])

  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [trackFilter, setTrackFilter] = useState('')
  const [conditionFilter, setConditionFilter] = useState('')
  const [sessionFilter, setSessionFilter] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [browseRes, mineRes, connectRes, optionsRes, alertsRes, purchasesRes] = await Promise.all([
        fetch('/api/pitboss/marketplace/listings'),
        fetch('/api/pitboss/marketplace/listings?mine=1'),
        fetch('/api/pitboss/marketplace/connect'),
        fetch('/api/pitboss/setups/options'),
        fetch('/api/pitboss/marketplace/alerts'),
        fetch('/api/pitboss/marketplace/purchases'),
      ])
      const browseData = await browseRes.json()
      const mineData = await mineRes.json()
      const connectData = await connectRes.json()
      const optionsData = await optionsRes.json()
      const alertsData = await alertsRes.json()
      const purchasesData = await purchasesRes.json()

      setListings(browseRes.ok ? (browseData.listings ?? []) : [])
      setMyListings(mineRes.ok ? (mineData.listings ?? []) : [])
      if (connectRes.ok) setPayouts(connectData)
      if (optionsRes.ok) {
        setCarClasses(optionsData.car_classes ?? [])
        setTracks(optionsData.tracks ?? [])
      }
      if (alertsRes.ok) {
        setAlerts(alertsData.alerts ?? [])
        setUnreadAlerts(alertsData.unread ?? 0)
      }
      if (purchasesRes.ok) setPurchaseHistory(purchasesData.purchases ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') load()
  }, [status, load])

  async function startPayouts() {
    setPayoutError('')
    if (payouts && !payouts.connected && !sellerCountry) {
      setPayoutError('Pick the country where you live first.')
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
      setPayoutError(err.message)
      setStartingPayouts(false)
    }
  }

  async function openDashboard() {
    setPayoutError('')
    setOpeningDashboard(true)
    try {
      const res = await fetch('/api/pitboss/marketplace/connect/dashboard', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not open your Stripe dashboard')
      window.location.assign(data.url)
    } catch (err: any) {
      setPayoutError(err.message)
      setOpeningDashboard(false)
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return listings.filter((l) => {
      if (l.is_owner) return false
      if (classFilter && l.car_class_id !== classFilter) return false
      if (trackFilter && l.track_id !== trackFilter) return false
      if (conditionFilter && l.conditions !== conditionFilter) return false
      if (sessionFilter && l.session_type !== sessionFilter) return false
      if (q) {
        const haystack = `${l.title} ${l.seller_name ?? ''} ${l.track_name ?? ''} ${l.car_class_name ?? ''}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [listings, search, classFilter, trackFilter, conditionFilter, sessionFilter])

  const purchases = useMemo(() => listings.filter((l) => l.purchased), [listings])

  const recentStatuses = useMemo(
    () => purchaseHistory.filter((p) => p.status !== 'paid'),
    [purchaseHistory]
  )

  async function markAlertsRead() {
    try {
      const res = await fetch('/api/pitboss/marketplace/alerts', { method: 'POST' })
      if (!res.ok) return
      setAlerts((prev) =>
        prev.map((a) => (a.read_at ? a : { ...a, read_at: new Date().toISOString() }))
      )
      setUnreadAlerts(0)
    } catch {
      // Keep the unread badge until the next load.
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  const hasFilters = Boolean(search.trim() || classFilter || trackFilter || conditionFilter || sessionFilter)

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="px-4 pt-8 pb-4">
        <button onClick={() => router.back()} className="text-white/40 text-sm mb-4">
          ← Back
        </button>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-white font-black text-2xl">Setup Marketplace</h1>
            <p className="text-gray-500 text-sm mt-1">Buy and sell car setups with other drivers.</p>
          </div>
          <Link
            href="/pitboss/marketplace/sell"
            className="shrink-0 rounded-xl bg-[#E8284A] px-4 py-2.5 text-sm font-bold text-white"
          >
            Sell a setup
          </Link>
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-white text-sm font-semibold">
                Alerts{unreadAlerts > 0 ? ` (${unreadAlerts} new)` : ''}
              </p>
              {unreadAlerts > 0 && (
                <button
                  onClick={markAlertsRead}
                  className="shrink-0 rounded-lg border border-gray-700 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="mt-3 space-y-2">
              {alerts.slice(0, 8).map((a) => (
                <div
                  key={a.id}
                  className={`rounded-lg border px-3 py-2 ${
                    a.read_at ? 'border-gray-800' : 'border-[#E8284A]/40 bg-[#E8284A]/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-white text-xs font-semibold">{a.title}</p>
                    {!a.read_at && (
                      <span className="shrink-0 rounded-full bg-[#E8284A]/20 px-2 py-0.5 text-[10px] font-semibold text-[#E8284A]">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-xs mt-0.5">{a.body}</p>
                  <p className="text-gray-600 text-[10px] mt-1">
                    {new Date(a.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            {alerts.length > 8 && (
              <p className="text-gray-600 text-[11px] mt-2">Showing the 8 newest alerts.</p>
            )}
          </div>
        )}

        {/* Payouts */}
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-white text-sm font-semibold">Seller payouts</p>
              {payouts?.charges_enabled ? (
                <p className="text-green-400 text-xs mt-0.5">
                  Payouts active — buyers can pay you by card.
                </p>
              ) : (
                <p className="text-gray-500 text-xs mt-0.5">
                  Set up payouts once to sell setups. Stripe handles card payments and pays you
                  directly.
                </p>
              )}
              {payouts && (
                <p className="text-gray-500 text-xs mt-0.5">
                  Rise OS keeps {payouts.platform_fee_percent}% of each sale. Stripe takes its
                  payment fee from your share. Refunds and losses come out of your Stripe
                  balance.
                </p>
              )}
            </div>
            {payouts?.charges_enabled ? (
              <span className="shrink-0 rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-400">
                Active ✓
              </span>
            ) : payouts && !payouts.stripe_configured ? (
              <span className="shrink-0 rounded-full bg-white/5 px-3 py-1 text-xs text-gray-400">
                Not available yet
              </span>
            ) : (
              <button
                onClick={startPayouts}
                disabled={startingPayouts || !payouts}
                className="shrink-0 rounded-xl border border-[#E8284A] px-3 py-2 text-xs font-bold text-[#E8284A] disabled:opacity-40"
              >
                {startingPayouts
                  ? 'Opening…'
                  : payouts?.connected
                    ? 'Finish payout setup'
                    : 'Set up payouts'}
              </button>
            )}
          </div>
          {payouts && payouts.stripe_configured && !payouts.charges_enabled && !payouts.connected && (
            <div className="mt-3">
              <label
                htmlFor="seller-country"
                className="block text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1.5"
              >
                Country
              </label>
              <select
                id="seller-country"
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
                Stripe uses this to set up your payout account. Sellers can be in any country
                Stripe supports.
              </p>
            </div>
          )}
          {payouts?.connected && (
            <div className="mt-3">
              <button
                onClick={openDashboard}
                disabled={openingDashboard}
                className="w-full rounded-xl border border-gray-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                {openingDashboard ? 'Opening…' : 'Open Stripe dashboard'}
              </button>
              <p className="text-gray-600 text-[11px] mt-1">
                See your payouts, refunds and disputes in Stripe.
              </p>
            </div>
          )}
          {payoutError && <p className="text-red-400 text-xs mt-2">{payoutError}</p>}
          <Link
            href="/pitboss/marketplace/payouts"
            className="mt-3 inline-block text-xs font-semibold text-[#E8284A] underline"
          >
            Payout and tax details
          </Link>
        </div>

        {/* Purchases */}
        {purchases.length > 0 && (
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              Your purchases
            </h2>
            <div className="flex flex-col gap-2">
              {purchases.map((l) => (
                <Link
                  key={l.id}
                  href={`/pitboss/marketplace/${l.id}`}
                  className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{l.title}</p>
                    <ListingMeta listing={l} />
                  </div>
                  <span className="shrink-0 rounded-full bg-green-500/20 px-2 py-1 text-[10px] font-semibold text-green-400">
                    Owned
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Purchase history: refunded, disputed, failed, expired and pending */}
        {recentStatuses.length > 0 && (
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              Purchase history
            </h2>
            <div className="flex flex-col gap-2">
              {recentStatuses.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{p.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {formatMarketplacePrice(p.amount_cents, p.currency)} ·{' '}
                      {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      p.status === 'disputed'
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : p.status === 'refunded'
                          ? 'bg-white/10 text-gray-300'
                          : 'bg-red-500/20 text-red-300'
                    }`}
                  >
                    {purchaseStatusLabel(p.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My listings */}
        {myListings.length > 0 && (
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              My listings
            </h2>
            <div className="flex flex-col gap-2">
              {myListings.map((l) => (
                <Link
                  key={l.id}
                  href={`/pitboss/marketplace/${l.id}`}
                  className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{l.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5 truncate">
                      {formatMarketplacePrice(l.price_cents, l.currency)} ·{' '}
                      {l.sales === 1 ? '1 sale' : `${l.sales ?? 0} sales`} ·{' '}
                      {[l.track_name, l.car_class_name].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      l.is_active
                        ? 'bg-[#E8284A]/20 text-[#E8284A]'
                        : 'bg-white/10 text-gray-400'
                    }`}
                  >
                    {l.is_active ? 'Active' : 'Removed'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Browse */}
        <div>
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
            Setups for sale
          </h2>

          <div className="space-y-2 mb-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search setups, tracks or sellers"
              className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#E8284A]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs focus:outline-none focus:border-[#E8284A]"
              >
                <option value="">All car classes</option>
                {carClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.display_name}
                  </option>
                ))}
              </select>
              <select
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value)}
                className="rounded-xl bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs focus:outline-none focus:border-[#E8284A]"
              >
                <option value="">All tracks</option>
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                className="rounded-xl bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs capitalize focus:outline-none focus:border-[#E8284A]"
              >
                <option value="">All conditions</option>
                {MARKETPLACE_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value)}
                className="rounded-xl bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs capitalize focus:outline-none focus:border-[#E8284A]"
              >
                <option value="">All sessions</option>
                {MARKETPLACE_SESSION_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {sessionTypeLabel(s)}
                  </option>
                ))}
              </select>
            </div>
            {hasFilters && (
              <button
                onClick={() => {
                  setSearch('')
                  setClassFilter('')
                  setTrackFilter('')
                  setConditionFilter('')
                  setSessionFilter('')
                }}
                className="text-[#E8284A] text-xs font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <p className="text-gray-500 text-sm">
              {hasFilters
                ? 'No setups match these filters.'
                : 'No setups for sale yet. Be the first to sell one.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((l) => (
                <Link
                  key={l.id}
                  href={`/pitboss/marketplace/${l.id}`}
                  className="rounded-xl border border-gray-800 bg-gray-900 p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-white text-sm font-bold leading-snug">{l.title}</p>
                    <span className="shrink-0 text-[#E8284A] text-sm font-black">
                      {formatMarketplacePrice(l.price_cents, l.currency)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <ListingMeta listing={l} />
                    <p className="text-gray-600 text-xs mt-1">by {l.seller_name ?? 'Driver'}</p>
                  </div>
                  {l.purchased && (
                    <span className="self-start rounded-full bg-green-500/20 px-2 py-1 text-[10px] font-semibold text-green-400">
                      Owned
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <p className="text-white text-sm font-semibold">Marketplace policies</p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <Link href="/legal/seller-terms" className="text-gray-400 underline">
              Seller Terms
            </Link>
            <Link href="/legal/buyer-terms" className="text-gray-400 underline">
              Buyer Terms
            </Link>
            <Link href="/legal/refund-policy" className="text-gray-400 underline">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
