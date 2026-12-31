'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { setupParamLabel } from '@/lib/pitboss/setup-labels'
import {
  DEFAULT_PLATFORM_FEE_PERCENT,
  MARKETPLACE_CONDITIONS,
  MARKETPLACE_CURRENCIES,
  MARKETPLACE_DEFAULT_CURRENCY,
  MARKETPLACE_SESSION_TYPES,
  MAX_DESCRIPTION_LENGTH,
  MAX_PRICE_CENTS,
  MAX_TITLE_LENGTH,
  MIN_PRICE_CENTS,
  formatMarketplacePrice,
  marketplaceCurrencySymbol,
  sessionTypeLabel,
} from '@/lib/pitboss/marketplace'

interface CarClassOption {
  id: string
  display_name: string
  season: string
}

interface TrackOption {
  id: string
  name: string
  country: string | null
}

interface ParamRange {
  param_key: string
  param_group: string
  min_value: number
  max_value: number
  default_value: number | null
  step: number
  unit: string
}

const GROUP_LABELS: Record<string, string> = {
  aerodynamics: 'Aerodynamics',
  brakes: 'Brakes',
  fuel: 'Fuel',
  suspension: 'Suspension',
  suspension_geometry: 'Suspension Geometry',
  transmission: 'Transmission',
  tyres: 'Tyres',
}

export default function SellSetupPage() {
  const { status } = useSession()
  const router = useRouter()

  const [carClasses, setCarClasses] = useState<CarClassOption[]>([])
  const [tracks, setTracks] = useState<TrackOption[]>([])
  const [loadingOptions, setLoadingOptions] = useState(true)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState<string>(MARKETPLACE_DEFAULT_CURRENCY)
  const [carClassId, setCarClassId] = useState('')
  const [trackId, setTrackId] = useState('')
  const [conditions, setConditions] = useState<(typeof MARKETPLACE_CONDITIONS)[number]>('dry')
  const [sessionType, setSessionType] = useState<(typeof MARKETPLACE_SESSION_TYPES)[number]>('race')

  const [params, setParams] = useState<ParamRange[]>([])
  const [loadingParams, setLoadingParams] = useState(false)
  const [values, setValues] = useState<Record<string, number>>({})
  const [feePercent, setFeePercent] = useState<number | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    setLoadingOptions(true)
    Promise.all([
      fetch('/api/pitboss/setups/options').then(async (res) => ({
        ok: res.ok,
        data: await res.json(),
      })),
      fetch('/api/pitboss/marketplace/connect')
        .then(async (res) => ({ ok: res.ok, data: await res.json() }))
        .catch(() => ({ ok: false, data: null })),
    ])
      .then(([options, connect]) => {
        if (options.ok) {
          setCarClasses(options.data.car_classes ?? [])
          setTracks(options.data.tracks ?? [])
        } else {
          setError('Failed to load car classes and tracks.')
        }
        if (connect.ok && typeof connect.data?.platform_fee_percent === 'number') {
          setFeePercent(connect.data.platform_fee_percent)
        }
      })
      .catch(() => setError('Failed to load car classes and tracks.'))
      .finally(() => setLoadingOptions(false))
  }, [status])

  useEffect(() => {
    setParams([])
    setValues({})
    if (!carClassId || !sessionType) return

    setLoadingParams(true)
    fetch(`/api/pitboss/setups/params?car_class_id=${carClassId}&session_type=${sessionType}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error)
        const ranges: ParamRange[] = data.params ?? []
        setParams(ranges)
        setValues(
          Object.fromEntries(ranges.map((r) => [r.param_key, r.default_value ?? r.min_value]))
        )
      })
      .catch((err: any) => setError(err.message ?? 'Failed to load setup parameters.'))
      .finally(() => setLoadingParams(false))
  }, [carClassId, sessionType])

  const grouped = useMemo(() => {
    const groups: Record<string, ParamRange[]> = {}
    for (const p of params) {
      groups[p.param_group] = groups[p.param_group] ?? []
      groups[p.param_group].push(p)
    }
    return groups
  }, [params])

  function updateValue(key: string, value: number) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit() {
    setError('')
    if (!title.trim()) {
      setError('Enter a title for your setup.')
      return
    }
    if (!carClassId || !trackId) {
      setError('Pick a car class and a track.')
      return
    }
    const priceNumber = Number(price)
    if (!price.trim() || !Number.isFinite(priceNumber)) {
      setError('Enter a price.')
      return
    }
    const priceCents = Math.round(priceNumber * 100)
    if (priceCents < MIN_PRICE_CENTS) {
      setError(`The minimum price is ${formatMarketplacePrice(MIN_PRICE_CENTS, currency)}.`)
      return
    }
    if (priceCents > MAX_PRICE_CENTS) {
      setError(`The maximum price is ${formatMarketplacePrice(MAX_PRICE_CENTS, currency)}.`)
      return
    }
    if (params.length === 0) {
      setError('This car class has no setup parameters to list.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/pitboss/marketplace/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          car_class_id: carClassId,
          track_id: trackId,
          conditions,
          session_type: sessionType,
          price_cents: priceCents,
          currency,
          setup_values: values,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to create listing')
      router.push(`/pitboss/marketplace/${data.listing.id}`)
    } catch (err: any) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  if (status === 'loading' || loadingOptions) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  const priceNumber = Number(price)
  const parsedPriceCents =
    price.trim() && Number.isFinite(priceNumber) ? Math.round(priceNumber * 100) : null
  const feeCents =
    parsedPriceCents !== null && feePercent !== null
      ? Math.max(
          0,
          Math.min(parsedPriceCents, Math.round((parsedPriceCents * feePercent) / 100))
        )
      : null

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="px-4 pt-8 pb-4">
        <button onClick={() => router.back()} className="text-white/40 text-sm mb-4">
          ← Back
        </button>
        <h1 className="text-white font-black text-2xl">Sell a Setup</h1>
        <p className="text-gray-500 text-sm mt-1">
          List a setup for sale. Buyers pay by card and you get paid through Stripe.
        </p>
      </div>

      <div className="px-4 space-y-6">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-2">
            Seller terms
          </h2>
          <ul className="list-disc space-y-1 pl-4 text-xs text-gray-400">
            <li>
              Rise OS keeps {feePercent ?? DEFAULT_PLATFORM_FEE_PERCENT}% of each sale as a platform
              fee.
            </li>
            <li>Stripe takes its payment fee from your share.</li>
            <li>
              Refunds and losses come out of your Stripe balance. Under Stripe Managed Risk, you
              cover them, not Rise OS.
            </li>
            <li>Buyers pay by card through Stripe, and Stripe pays your share out to you.</li>
          </ul>
          <p className="mt-2 text-xs text-gray-500">
            By listing a setup you agree to the{' '}
            <Link href="/legal/seller-terms" className="text-[#E8284A] underline">
              Seller Terms
            </Link>
            ,{' '}
            <Link href="/legal/buyer-terms" className="text-[#E8284A] underline">
              Buyer Terms
            </Link>{' '}
            and{' '}
            <Link href="/legal/refund-policy" className="text-[#E8284A] underline">
              Refund Policy
            </Link>
            .
          </p>
          <p className="mt-2 text-xs text-gray-500">
            See your Stripe payout status, fees and tax forms on the{' '}
            <Link href="/pitboss/marketplace/payouts" className="text-[#E8284A] underline">
              payouts and tax page
            </Link>
            .
          </p>
        </div>

        <div>
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">Details</h2>
          <div className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              placeholder="Title, e.g. Monza low-drag race setup"
              className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#E8284A]"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={MAX_DESCRIPTION_LENGTH}
              rows={3}
              placeholder="Optional — what makes this setup fast, and what car feel to expect"
              className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#E8284A] resize-none"
            />
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1.5">
                Price
              </p>
              <div className="flex gap-2">
                <div className="flex flex-1 min-w-0 items-center gap-2 rounded-xl bg-gray-900 border border-gray-800 px-4 py-3">
                  <span className="text-gray-400 text-sm">{marketplaceCurrencySymbol(currency)}</span>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    inputMode="decimal"
                    placeholder="4.99"
                    className="flex-1 min-w-0 bg-transparent text-white text-sm placeholder-white/20 focus:outline-none"
                  />
                </div>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Currency"
                  className="rounded-xl bg-gray-900 border border-gray-800 px-3 py-3 text-white text-xs focus:outline-none focus:border-[#E8284A]"
                >
                  {MARKETPLACE_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code.toUpperCase()} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-gray-500 text-xs mt-1.5">
                Minimum {formatMarketplacePrice(MIN_PRICE_CENTS, currency)}, maximum{' '}
                {formatMarketplacePrice(MAX_PRICE_CENTS, currency)}.
              </p>
              {feeCents !== null && parsedPriceCents !== null && (
                <p className="text-gray-500 text-xs mt-1">
                  Rise OS keeps {feePercent}% ({formatMarketplacePrice(feeCents, currency)}). Before
                  Stripe&apos;s payment fee, you receive{' '}
                  {formatMarketplacePrice(parsedPriceCents - feeCents, currency)} per sale. Stripe
                  takes its payment fee from your share. Refunds and losses come out of your
                  Stripe balance.
                </p>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
            Car Class
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {carClasses.map((cc) => (
              <button
                key={cc.id}
                onClick={() => setCarClassId(cc.id)}
                className={`rounded-xl px-4 py-3 text-left border transition-colors ${
                  carClassId === cc.id
                    ? 'border-[#E8284A] bg-[#E8284A]/10'
                    : 'border-gray-800 bg-gray-900'
                }`}
              >
                <p className="text-white text-sm font-semibold">{cc.display_name}</p>
                <p className="text-gray-500 text-xs">{cc.season}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">Track</h2>
          <select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm focus:outline-none focus:border-[#E8284A]"
          >
            <option value="">Select a track…</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.country ? ` — ${t.country}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              Conditions
            </h2>
            <div className="flex gap-2">
              {MARKETPLACE_CONDITIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => setConditions(c)}
                  className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold capitalize border transition-colors ${
                    conditions === c
                      ? 'border-[#E8284A] bg-[#E8284A]/10 text-white'
                      : 'border-gray-800 bg-gray-900 text-gray-500'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
              Session
            </h2>
            <select
              value={sessionType}
              onChange={(e) =>
                setSessionType(e.target.value as (typeof MARKETPLACE_SESSION_TYPES)[number])
              }
              className="w-full rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs capitalize focus:outline-none focus:border-[#E8284A]"
            >
              {MARKETPLACE_SESSION_TYPES.map((s) => (
                <option key={s} value={s}>
                  {sessionTypeLabel(s)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <h2 className="text-white font-bold text-base uppercase tracking-widest mb-3">
            Setup Values
          </h2>
          {!carClassId ? (
            <p className="text-gray-500 text-xs">Pick a car class to load its setup parameters.</p>
          ) : loadingParams ? (
            <p className="text-gray-500 text-xs">Loading setup parameters…</p>
          ) : params.length === 0 ? (
            <p className="text-gray-500 text-xs">
              No setup parameters are configured for this car class and session.
            </p>
          ) : (
            <div className="space-y-4">
              {Object.entries(grouped).map(([group, groupParams]) => (
                <div key={group} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                  <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-3">
                    {GROUP_LABELS[group] ?? group}
                  </p>
                  <div className="space-y-3">
                    {groupParams.map((p) => (
                      <div key={p.param_key}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-gray-400 text-xs">
                            {setupParamLabel(p.param_key)}
                          </span>
                          <span className="text-white text-xs font-mono">
                            {values[p.param_key]}
                            <span className="text-gray-600 ml-1">{p.unit}</span>
                          </span>
                        </div>
                        <input
                          type="range"
                          min={p.min_value}
                          max={p.max_value}
                          step={p.step}
                          value={values[p.param_key] ?? p.default_value ?? p.min_value}
                          onChange={(e) => updateValue(p.param_key, Number(e.target.value))}
                          className="w-full accent-[#E8284A]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full rounded-xl bg-[#E8284A] py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {submitting ? 'Publishing…' : 'Publish listing'}
        </button>
        <p className="text-gray-600 text-xs">
          Buyers see the listing details first. The setup values unlock after payment.
        </p>
      </div>
    </div>
  )
}
