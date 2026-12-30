'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { setupParamLabel } from '@/lib/pitboss/setup-labels'
import { formatMarketplacePrice, sessionTypeLabel } from '@/lib/pitboss/marketplace'

interface ListingDetail {
  id: string
  title: string
  description: string | null
  conditions: string
  session_type: string
  setup_values: Record<string, number> | null
  price_cents: number
  currency: string
  is_active: boolean
  created_at: string
  seller_name: string
  track_name: string | null
  car_class_name: string | null
  payout_ready: boolean
  is_owner: boolean
  purchased: boolean
  purchase_status: string | null
  platform_fee_percent: number
  platform_fee_cents: number
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-gray-500 text-xs uppercase tracking-wide">{label}</span>
      <span className="text-white text-sm text-right">{value}</span>
    </div>
  )
}

export default function MarketplaceListingPage({ params }: { params: { id: string } }) {
  const listingId = params.id
  const { status } = useSession()
  const router = useRouter()

  const [listing, setListing] = useState<ListingDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<'success' | 'cancelled' | null>(null)
  const [checkoutSessionId, setCheckoutSessionId] = useState<string | null>(null)
  const confirmTried = useRef(false)
  const [buying, setBuying] = useState(false)
  const [removing, setRemoving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const checkout = search.get('checkout')
    if (checkout === 'success') {
      setNotice('success')
      setCheckoutSessionId(search.get('session_id'))
    } else if (checkout === 'cancelled') {
      setNotice('cancelled')
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/pitboss/marketplace/listings/${listingId}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not load listing')
      setListing(data)
      setError('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [listingId])

  useEffect(() => {
    if (status === 'authenticated') load()
  }, [status, load])

  // Returning from Stripe Checkout: ask the server to confirm the Checkout
  // Session with Stripe right away, so the setup unlocks even if the webhook
  // is late or missing.
  useEffect(() => {
    if (status !== 'authenticated') return
    if (notice !== 'success' || !checkoutSessionId || !listing) return
    if (listing.purchased || listing.is_owner) return
    if (confirmTried.current) return
    confirmTried.current = true
    let cancelled = false
    ;(async () => {
      try {
        await fetch(`/api/pitboss/marketplace/listings/${listingId}/confirm`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ session_id: checkoutSessionId }),
        })
      } catch {
        // Fall back to the poll below.
      }
      if (!cancelled) await load()
    })()
    return () => {
      cancelled = true
    }
  }, [status, notice, checkoutSessionId, listing, listingId, load])

  // Backup: if the webhook or confirm is still coming, poll briefly until the
  // setup unlocks.
  useEffect(() => {
    if (notice !== 'success' || !listing || listing.purchased || listing.is_owner) return
    let attempts = 0
    const timer = setInterval(async () => {
      attempts += 1
      try {
        const res = await fetch(`/api/pitboss/marketplace/listings/${listingId}`)
        const data = await res.json()
        if (res.ok && data.purchased) {
          setListing(data)
          clearInterval(timer)
          return
        }
      } catch {
        // Keep polling until the attempt limit.
      }
      if (attempts >= 8) clearInterval(timer)
    }, 1500)
    return () => clearInterval(timer)
  }, [notice, listing, listingId])

  async function buy() {
    setBuying(true)
    setError('')
    try {
      const res = await fetch(`/api/pitboss/marketplace/listings/${listingId}/checkout`, {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not start checkout')
      window.location.assign(data.url)
    } catch (err: any) {
      setError(err.message)
      setBuying(false)
    }
  }

  async function removeListing() {
    if (
      !window.confirm(
        'Remove this listing from the marketplace? Drivers who already bought it keep access.'
      )
    ) {
      return
    }
    setRemoving(true)
    setError('')
    try {
      const res = await fetch(`/api/pitboss/marketplace/listings/${listingId}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not remove listing')
      setListing((prev) => (prev ? { ...prev, is_active: false } : prev))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setRemoving(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] px-4 pt-8">
        <Link href="/pitboss/marketplace" className="text-white/40 text-sm">
          ← Setup Marketplace
        </Link>
        <p className="text-red-400 text-sm mt-6">{error || 'Listing not found.'}</p>
      </div>
    )
  }

  const setupEntries = listing.setup_values
    ? Object.entries(listing.setup_values).sort((a, b) =>
        setupParamLabel(a[0]).localeCompare(setupParamLabel(b[0]))
      )
    : null

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="px-4 pt-8 pb-4">
        <Link href="/pitboss/marketplace" className="text-white/40 text-sm">
          ← Setup Marketplace
        </Link>
        <div className="flex items-start justify-between gap-3 mt-4">
          <h1 className="text-white font-black text-2xl leading-tight">{listing.title}</h1>
          <span className="shrink-0 text-[#E8284A] text-xl font-black">
            {formatMarketplacePrice(listing.price_cents, listing.currency)}
          </span>
        </div>
        <p className="text-gray-500 text-sm mt-1">by {listing.seller_name}</p>
      </div>

      <div className="px-4 space-y-5">
        {notice === 'success' && !listing.purchased && !listing.is_owner && (
          <div className="rounded-xl border border-green-900 bg-green-950/50 px-4 py-3 text-sm text-green-300">
            Payment received. Unlocking your setup…
          </div>
        )}
        {notice === 'cancelled' && !listing.purchased && (
          <div className="rounded-xl border border-yellow-900 bg-yellow-950/50 px-4 py-3 text-sm text-yellow-300">
            Checkout was cancelled. You have not been charged.
          </div>
        )}
        {!listing.purchased && !listing.is_owner && listing.purchase_status === 'refunded' && (
          <div className="rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-gray-300">
            This purchase was refunded. The setup is locked again.
          </div>
        )}
        {!listing.purchased && !listing.is_owner && listing.purchase_status === 'disputed' && (
          <div className="rounded-xl border border-yellow-900 bg-yellow-950/50 px-4 py-3 text-sm text-yellow-300">
            This purchase is under dispute with Stripe. The setup stays locked until Stripe
            closes the dispute.
          </div>
        )}

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 space-y-2.5">
          <MetaRow label="Track" value={listing.track_name ?? '—'} />
          <MetaRow label="Car class" value={listing.car_class_name ?? '—'} />
          <MetaRow
            label="Conditions"
            value={listing.conditions.charAt(0).toUpperCase() + listing.conditions.slice(1)}
          />
          <MetaRow label="Session" value={sessionTypeLabel(listing.session_type)} />
          <MetaRow label="Seller" value={listing.seller_name} />
        </div>

        {listing.description && (
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-2">
              About this setup
            </h2>
            <p className="text-gray-300 text-sm whitespace-pre-wrap">{listing.description}</p>
          </div>
        )}

        {listing.is_owner && !listing.is_active && (
          <div className="rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-gray-400">
            This listing is removed from the marketplace. Drivers who already bought it keep
            access.
          </div>
        )}
        {listing.is_owner && listing.is_active && !listing.payout_ready && (
          <div className="rounded-xl border border-yellow-900 bg-yellow-950/50 px-4 py-3 text-sm text-yellow-300">
            Buyers cannot purchase this yet. Finish payout setup on the{' '}
            <Link href="/pitboss/marketplace" className="underline">
              Setup Marketplace
            </Link>{' '}
            page first.
          </div>
        )}
        {listing.is_owner && listing.is_active && (
          <div className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3">
            <p className="text-white text-sm font-semibold">Your listing</p>
            <p className="text-gray-500 text-xs mt-0.5">
              Buyers see the details above. They get the setup values after paying.
            </p>
            <p className="text-gray-500 text-xs mt-0.5">
              Rise OS keeps {listing.platform_fee_percent}% of each sale. Before Stripe&apos;s
              payment fee, you receive{' '}
              {formatMarketplacePrice(listing.price_cents - listing.platform_fee_cents, listing.currency)} per sale.
              Stripe takes its payment fee from your share. Refunds and losses come out of your
              Stripe balance.
            </p>
          </div>
        )}

        {setupEntries ? (
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              Setup
            </h2>
            <div className="rounded-xl border border-gray-800 overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {setupEntries.map(([key, value]) => (
                    <tr key={key} className="border-t border-gray-800 first:border-t-0">
                      <td className="px-4 py-2.5 text-gray-400 text-xs">{setupParamLabel(key)}</td>
                      <td className="px-4 py-2.5 text-right text-white font-mono text-xs">
                        {value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={buy}
              disabled={buying || !listing.is_active}
              className="w-full rounded-xl bg-[#E8284A] py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              {buying
                ? 'Opening checkout…'
                : `Buy for ${formatMarketplacePrice(listing.price_cents, listing.currency)}`}
            </button>
            <p className="text-gray-600 text-xs text-center">
              Secure card payment through Stripe. The setup unlocks here right after payment.
            </p>
            <p className="text-gray-600 text-[11px] text-center">
              By paying you agree to the{' '}
              <Link href="/legal/buyer-terms" className="text-gray-400 underline">
                Buyer Terms
              </Link>
              ,{' '}
              <Link href="/legal/seller-terms" className="text-gray-400 underline">
                Seller Terms
              </Link>{' '}
              and{' '}
              <Link href="/legal/refund-policy" className="text-gray-400 underline">
                Refund Policy
              </Link>
              .
            </p>
          </div>
        )}

        {listing.is_owner && listing.is_active && (
          <button
            onClick={removeListing}
            disabled={removing}
            className="w-full rounded-xl border border-red-900 py-2.5 text-sm font-semibold text-red-400 disabled:opacity-40"
          >
            {removing ? 'Removing…' : 'Remove listing'}
          </button>
        )}

        {error && (
          <div className="rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
      </div>
    </div>
  )
}
