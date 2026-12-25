'use client'

// Phase 3 public league registry with the verified badge and application flow.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LEAGUE_TIER_LABELS, type LeagueTier } from '@/lib/league-system'
import { sportEmoji, sportLabel } from '@/lib/games/titles'

interface RegistryLeague {
  id: string
  name: string
  slug: string
  sport: string | null
  logoUrl: string | null
  seasonCount: number
  pitbossStatus: string
  tier: LeagueTier
  verified: boolean
  applicationsOpen: boolean
  org: string | null
}

interface MyApplication {
  league_id: string
  status: 'pending' | 'approved' | 'denied'
}

export default function LeagueRegistry({ leagues }: { leagues: RegistryLeague[] }) {
  const router = useRouter()
  const [mine, setMine] = useState<Record<string, string>>({})
  const [openId, setOpenId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [errorId, setErrorId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/leagues/applications', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { applications: [] }))
      .then((data) => {
        if (cancelled) return
        const next: Record<string, string> = {}
        for (const app of (data?.applications ?? []) as MyApplication[]) {
          // Applications come newest first. Keep the latest status per league.
          if (!(app.league_id in next)) next[app.league_id] = app.status
        }
        setMine(next)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  async function submit(league: RegistryLeague) {
    setBusyId(league.id)
    setErrorId(null)
    setError(null)
    try {
      const res = await fetch('/api/leagues/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ league_id: league.id, message }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.status === 401) {
        router.push('/login?next=/leagues')
        return
      }
      if (!res.ok) {
        setErrorId(league.id)
        setError(json?.error ?? 'Could not submit application')
        return
      }
      setMine((prev) => ({ ...prev, [league.id]: 'pending' }))
      setOpenId(null)
      setMessage('')
    } catch {
      setErrorId(league.id)
      setError('Network error — try again')
    } finally {
      setBusyId(null)
    }
  }

  if (leagues.length === 0) {
    return (
      <p className="mt-8 text-sm text-white/50">No public leagues are listed yet.</p>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {leagues.map((league) => {
        const status = mine[league.id]
        const isOpen = openId === league.id
        return (
          <div
            key={league.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-5"
          >
            <div className="flex items-start gap-4">
              {league.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={league.logoUrl}
                  alt={`${league.name} logo`}
                  className="h-12 w-12 flex-shrink-0 rounded-xl border border-white/10 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl">
                  {sportEmoji(league.sport)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/l/${league.slug}`}
                    className="font-bold text-white hover:underline"
                  >
                    {league.name}
                  </Link>
                  {league.verified && (
                    <span
                      className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300"
                      title="Verified by Rise OS"
                    >
                      Verified
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-white/40">
                  {sportLabel(league.sport)}
                  {league.seasonCount ? ` · Season ${league.seasonCount}` : ''}
                  {league.org ? ` · ${league.org}` : ''}
                </p>
                <p className="mt-1 text-[11px] text-white/30">
                  {LEAGUE_TIER_LABELS[league.tier]} tier
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href={`/l/${league.slug}`}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70 hover:text-white"
              >
                View league
              </Link>
              {status === 'pending' && (
                <span className="rounded-full bg-yellow-500/15 px-3 py-1.5 text-xs text-yellow-300">
                  Application pending
                </span>
              )}
              {status === 'approved' && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">
                  Approved
                </span>
              )}
              {status === 'denied' && !isOpen && (
                <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/40">
                  Application declined
                </span>
              )}
              {(!status || status === 'denied') && league.applicationsOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(isOpen ? null : league.id)
                    setMessage('')
                    setError(null)
                    setErrorId(null)
                  }}
                  className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white"
                >
                  {status === 'denied' ? 'Apply again' : 'Apply'}
                </button>
              )}
              {(!status || status === 'denied') && !league.applicationsOpen && (
                <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/40">
                  Applications closed
                </span>
              )}
            </div>

            {isOpen && (
              <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  placeholder="Tell the commissioner why you want to join (optional)"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                />
                {errorId === league.id && error && (
                  <p className="text-xs text-red-400">{error}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => submit(league)}
                    disabled={busyId === league.id}
                    className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {busyId === league.id ? 'Sending…' : 'Send application'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenId(null)}
                    className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
