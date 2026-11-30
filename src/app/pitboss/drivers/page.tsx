'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from '@/lib/compat/next-auth-react'
import { isPlaceholderLeague } from '@/lib/leagueFilters'

interface LeagueSummary {
  league_id: string
  name: string
  role: string
  sport?: string
  slug?: string | null
  logo_url?: string | null
}

interface RosterDriver {
  id: string
  discord_username: string
  display_name: string | null
  team: string | null
  car_number: string | number | null
  role_primary: string | null
}

function DriversInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const leagueId = searchParams.get('league_id')
  const { status } = useSession()

  const [drivers, setDrivers] = useState<RosterDriver[]>([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)
  const [memberships, setMemberships] = useState<LeagueSummary[] | null>(null)
  const [membershipError, setMembershipError] = useState<string | null>(null)
  const [resolvingLeague, setResolvingLeague] = useState(!leagueId)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  // Reached without ?league_id — ask which league rather than showing an
  // error next to a roster count for a league that isn't selected.
  useEffect(() => {
    if (status !== 'authenticated' || leagueId) return

    let cancelled = false
    setResolvingLeague(true)
    fetch('/api/pitboss/me/leagues')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        // Rosters here are racing rosters; dynasty leagues and the "pitboss"
        // placeholder aren't offered.
        const leagues: LeagueSummary[] = (data.leagues ?? []).filter(
          (l: LeagueSummary) => l.sport === 'sim_racing' && !isPlaceholderLeague(l.slug)
        )
        if (leagues.length === 1) {
          router.replace(`/pitboss/drivers?league_id=${leagues[0].league_id}`)
          return
        }
        setMemberships(leagues)
      })
      .catch(() => {
        if (!cancelled) setMembershipError('Failed to load your leagues')
      })
      .finally(() => {
        if (!cancelled) setResolvingLeague(false)
      })

    return () => {
      cancelled = true
    }
  }, [status, leagueId, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    if (!leagueId) {
      setLoading(false)
      return
    }

    fetch(`/api/pitboss/leagues/${encodeURIComponent(leagueId)}/drivers`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          setError(data.error ?? 'Failed to load drivers')
          return
        }
        setDrivers(data.drivers ?? [])
      })
      .catch(() => setError('Network error — try again'))
      .finally(() => setLoading(false))
  }, [status, leagueId])

  const q = search.trim().toLowerCase()
  const visible = q
    ? drivers.filter(
        (d) =>
          (d.display_name ?? d.discord_username).toLowerCase().includes(q) ||
          d.discord_username.toLowerCase().includes(q) ||
          (d.team ?? '').toLowerCase().includes(q)
      )
    : drivers

  if (status === 'loading' || (leagueId ? loading : resolvingLeague)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 pt-6 pb-24">
      <button
        onClick={() => router.push('/pitboss/admin')}
        className="mb-4 text-xs text-white/40"
      >
        ← PitBoss Admin
      </button>

      <h1 className="text-xl font-black text-white">Drivers</h1>
      {leagueId && (
        <p className="mt-1 mb-4 text-xs text-white/30">
          {drivers.length} drivers on this league&rsquo;s roster.
        </p>
      )}

      {!leagueId && membershipError && (
        <p className="mt-4 text-sm text-rise-red">{membershipError}</p>
      )}

      {!leagueId && !resolvingLeague && !membershipError && memberships && memberships.length === 0 && (
        <p className="mt-4 text-sm text-white/40">
          You&rsquo;re not a member of any racing leagues yet — rosters only apply to those.
        </p>
      )}

      {!leagueId && !resolvingLeague && memberships && memberships.length > 1 && (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-xs uppercase tracking-widest text-white/40">Which league?</p>
          {memberships.map((league) => (
            <button
              key={league.league_id}
              onClick={() => router.push(`/pitboss/drivers?league_id=${league.league_id}`)}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-transform active:scale-[0.98]"
            >
              {league.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={league.logo_url}
                  alt={league.name}
                  className="h-12 w-12 flex-shrink-0 rounded-xl border border-white/10 object-cover"
                />
              ) : (
                <div className="h-12 w-12 flex-shrink-0 rounded-xl border border-white/10 bg-white/5" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{league.name}</p>
                <p className="text-xs capitalize text-white/30">
                  {league.role.split(',')[0]?.trim().replace(/_/g, ' ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {leagueId && error && <p className="text-sm text-rise-red">{error}</p>}

      {leagueId && !error && (
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or team"
          className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30"
        />
      )}

      {leagueId && !error && visible.length === 0 && (
        <p className="text-sm text-white/40">No drivers found.</p>
      )}

      <div className="flex flex-col gap-2">
        {leagueId && visible.map((d) => (
          <button
            key={d.id}
            onClick={() => router.push(`/pitboss/drivers/${d.id}`)}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left"
          >
            <div>
              <p className="text-sm font-bold text-white">
                {d.display_name ?? d.discord_username}
              </p>
              <p className="text-[11px] text-white/30">
                {d.team ?? 'No team'}
                {d.role_primary ? ` · ${d.role_primary}` : ''}
              </p>
            </div>
            {d.car_number != null && (
              <span className="text-sm font-black tabular-nums text-white/60">
                #{d.car_number}
              </span>
            )}
          </button>
        ))}
      </div>
    </main>
  )
}

export default function DriversPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <DriversInner />
    </Suspense>
  )
}
