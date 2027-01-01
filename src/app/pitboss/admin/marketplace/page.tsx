'use client'

// src/app/pitboss/admin/marketplace/page.tsx — Setup Marketplace moderation.
// Platform admins see every listing (active and hidden), recent purchases and
// recent alerts, and can hide or restore a listing. Hiding a listing keeps
// access for drivers who already paid.

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { formatMarketplacePrice } from '@/lib/pitboss/marketplace'

interface AdminListing {
  id: string
  seller_driver_id: string
  seller_name: string
  title: string
  price_cents: number
  currency: string
  is_active: boolean
  created_at: string
}

interface AdminPurchase {
  id: string
  listing_id: string
  listing_title: string
  buyer_name: string
  seller_name: string
  amount_cents: number
  platform_fee_cents: number
  currency: string
  status: string
  created_at: string
  paid_at: string | null
}

interface AdminAlert {
  id: string
  driver_name: string
  kind: string
  listing_title: string | null
  title: string
  body: string
  created_at: string
}

function when(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString()
}

const STATUS_COLORS: Record<string, string> = {
  paid: 'text-green-400',
  pending: 'text-yellow-400',
  refunded: 'text-gray-400',
  disputed: 'text-orange-400',
  failed: 'text-red-400',
  expired: 'text-gray-500',
}

export default function MarketplaceAdminPage() {
  const { status } = useSession()
  const router = useRouter()

  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [listings, setListings] = useState<AdminListing[]>([])
  const [purchases, setPurchases] = useState<AdminPurchase[]>([])
  const [alerts, setAlerts] = useState<AdminAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/pitboss/marketplace/admin')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not load marketplace data')
      setListings(data.listings ?? [])
      setPurchases(data.purchases ?? [])
      setAlerts(data.alerts ?? [])
    } catch (err: any) {
      setError(err.message ?? 'Could not load marketplace data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/pitboss/admin/access')
      .then((r) => (r.ok ? r.json() : { admin: false }))
      .then((data) => {
        const isAdmin = data?.admin === true
        setAllowed(isAdmin)
        if (isAdmin) void load()
        else setLoading(false)
      })
      .catch(() => {
        setAllowed(false)
        setLoading(false)
      })
  }, [status, load])

  async function moderate(listing: AdminListing) {
    const action = listing.is_active ? 'hide' : 'restore'
    if (
      action === 'hide' &&
      !window.confirm(
        `Hide "${listing.title}" from the marketplace? Drivers who already bought it keep access.`
      )
    ) {
      return
    }
    setBusyId(listing.id)
    setError('')
    try {
      const res = await fetch('/api/pitboss/marketplace/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listing_id: listing.id, action }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not update listing')
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id
            ? { ...l, is_active: data.listing?.is_active ?? action === 'restore' }
            : l
        )
      )
    } catch (err: any) {
      setError(err.message ?? 'Could not update listing')
    } finally {
      setBusyId(null)
    }
  }

  if (status === 'loading' || allowed === null) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  if (!allowed) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] px-4 pt-8">
        <Link href="/pitboss/admin" className="text-white/40 text-sm">
          ← PitBoss Admin
        </Link>
        <p className="text-red-400 text-sm mt-6">This page is for platform admins only.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A] px-4 pt-8 pb-24 max-w-4xl mx-auto">
      <Link href="/pitboss/admin" className="text-white/40 text-sm">
        ← PitBoss Admin
      </Link>
      <div className="mt-4 mb-6">
        <h1 className="text-white font-black text-2xl">Marketplace Moderation</h1>
        <p className="text-gray-500 text-sm mt-1">
          Hide or restore listings and check recent purchases and alerts. Hidden listings stay in
          the database so buyers keep access.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 text-sm">Loading marketplace data…</p>
      ) : (
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <h2 className="text-white font-bold text-sm uppercase tracking-widest mb-3">
              Listings ({listings.length})
            </h2>
            {listings.length === 0 ? (
              <p className="text-gray-500 text-sm">No listings yet.</p>
            ) : (
              <div className="space-y-3">
                {listings.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-lg border border-gray-800 bg-[#1A1A1A] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-white text-sm font-semibold">
                        {l.title}{' '}
                        <span
                          className={`ml-1 text-xs font-normal ${
                            l.is_active ? 'text-green-400' : 'text-gray-500'
                          }`}
                        >
                          {l.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {l.seller_name} · {formatMarketplacePrice(l.price_cents, l.currency)} ·{' '}
                        {when(l.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/pitboss/marketplace/${l.id}`}
                        className="rounded-lg border border-gray-700 px-3 py-1.5 text-xs text-gray-300"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => moderate(l)}
                        disabled={busyId === l.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${
                          l.is_active
                            ? 'bg-[#E8284A] text-white'
                            : 'border border-green-800 bg-green-950/40 text-green-300'
                        }`}
                      >
                        {busyId === l.id ? '…' : l.is_active ? 'Hide' : 'Restore'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <h2 className="text-white font-bold text-sm uppercase tracking-widest mb-3">
              Recent purchases ({purchases.length})
            </h2>
            {purchases.length === 0 ? (
              <p className="text-gray-500 text-sm">No purchases yet.</p>
            ) : (
              <div className="space-y-2">
                {purchases.map((p) => (
                  <div key={p.id} className="rounded-lg border border-gray-800 bg-[#1A1A1A] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white text-sm font-semibold min-w-0">{p.listing_title}</p>
                      <span className="text-white text-sm font-mono shrink-0">
                        {formatMarketplacePrice(p.amount_cents, p.currency)}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs mt-1">
                      <span className={STATUS_COLORS[p.status] ?? 'text-gray-400'}>
                        {p.status}
                      </span>{' '}
                      · buyer {p.buyer_name} · seller {p.seller_name} · fee{' '}
                      {formatMarketplacePrice(p.platform_fee_cents, p.currency)} ·{' '}
                      {when(p.paid_at ?? p.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <h2 className="text-white font-bold text-sm uppercase tracking-widest mb-3">
              Recent alerts ({alerts.length})
            </h2>
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-sm">No alerts yet.</p>
            ) : (
              <div className="space-y-2">
                {alerts.map((a) => (
                  <div key={a.id} className="rounded-lg border border-gray-800 bg-[#1A1A1A] p-3">
                    <p className="text-white text-sm font-semibold">
                      {a.title}{' '}
                      <span className="text-gray-500 text-xs font-normal">({a.kind})</span>
                    </p>
                    <p className="text-gray-400 text-xs mt-0.5">{a.body}</p>
                    <p className="text-gray-600 text-xs mt-1">
                      {a.driver_name}
                      {a.listing_title ? ` · ${a.listing_title}` : ''} · {when(a.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
