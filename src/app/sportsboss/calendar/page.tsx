'use client'

// SportsBoss — season calendar for team-sport leagues. Racing calendars live
// in PitBoss (/season); this page shows the season schedule (weeks and games)
// for the signed-in user's other sports.
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { isSimRacing } from '@/lib/games/titles'

interface LeagueOption {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
}

interface Franchise {
  id: string
  name: string
  abbreviation: string | null
  logo_url: string | null
}

interface Game {
  id: string
  week: number
  played_at: string | null
  home_score: number | null
  away_score: number | null
  home_franchise: Franchise | null
  away_franchise: Franchise | null
}

function formatDate(value: string | null) {
  if (!value) return ''
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function CalendarInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(false)
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/calendar')
  }, [authStatus, router])

  useEffect(() => {
    if (authStatus !== 'authenticated') return
    let cancelled = false
    fetch('/api/sportsboss/leagues', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { leagues: [] }))
      .then((json) => {
        if (cancelled) return
        const list: LeagueOption[] = (json?.leagues ?? []).filter(
          (l: LeagueOption) => !isSimRacing(l.sport)
        )
        setLeagues(list)
        const param = searchParams.get('league_id')
        if (param && list.some((l) => l.id === param)) setLeagueId(param)
        else if (list.length > 0) setLeagueId(list[0].id)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your leagues')
      })
      .finally(() => {
        if (!cancelled) setLeaguesLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [authStatus, searchParams])

  useEffect(() => {
    if (!leagueId) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(`/api/league/${leagueId}/games`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Could not load the calendar'))))
      .then((json) => {
        if (!cancelled) setGames(json?.games ?? [])
      })
      .catch((e) => {
        if (!cancelled) {
          setGames([])
          setError(e?.message ?? 'Could not load the calendar')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [leagueId])

  const gamesByWeek = games.reduce<Record<number, Game[]>>((acc, g) => {
    ;(acc[g.week] ??= []).push(g)
    return acc
  }, {})
  const weeks = Object.keys(gamesByWeek)
    .map(Number)
    .sort((a, b) => a - b)

  if (authStatus === 'loading' || !leaguesLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <Link href="/sportsboss" className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← SportsBoss
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Season<span className="text-rise-red"> Calendar</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Team sport schedules
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">📅</p>
          <p className="text-white font-bold">No team-sport leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss calendars cover leagues where you coach a dynasty team,
            commission the league, or hold a seat.
          </p>
        </div>
      )}

      {leagues.length > 0 && (
        <div className="mb-6">
          <label className="text-white/30 text-[10px] uppercase tracking-widest">
            League
          </label>
          <select
            value={leagueId}
            onChange={(e) => setLeagueId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-rise-red focus:outline-none"
          >
            {leagues.map((league) => (
              <option key={league.id} value={league.id} className="bg-[#111111]">
                {league.emoji} {league.name} — {league.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3">
          <p className="text-rise-red text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </div>
      )}

      {!loading && leagueId && weeks.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🗓️</p>
          <p className="text-white font-bold">No games scheduled yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            This league has no season calendar yet.
          </p>
        </div>
      )}

      {!loading &&
        weeks.map((week) => (
          <div key={week} className="mb-6">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
              Week {week}
            </p>
            <div className="flex flex-col gap-3">
              {gamesByWeek[week].map((game) => {
                const date = formatDate(game.played_at)
                const played = game.home_score != null && game.away_score != null
                return (
                  <div
                    key={game.id}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 items-center gap-2 min-w-0">
                        {game.away_franchise?.logo_url ? (
                          <img
                            src={game.away_franchise.logo_url}
                            alt={game.away_franchise.name}
                            className="h-7 w-7 rounded-lg object-cover border border-white/10 flex-shrink-0"
                          />
                        ) : (
                          <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-white/30 flex-shrink-0">
                            {game.away_franchise?.abbreviation ?? '?'}
                          </div>
                        )}
                        <span className="text-white text-xs font-semibold truncate">
                          {game.away_franchise?.name ?? 'TBD'}
                        </span>
                      </div>

                      <span className="flex-shrink-0 rounded-lg bg-white/5 px-2 py-1 text-[11px] font-bold text-white/70">
                        {played ? `${game.away_score} – ${game.home_score}` : '@'}
                      </span>

                      <div className="flex flex-1 items-center gap-2 min-w-0 justify-end">
                        <span className="text-white text-xs font-semibold truncate text-right">
                          {game.home_franchise?.name ?? 'TBD'}
                        </span>
                        {game.home_franchise?.logo_url ? (
                          <img
                            src={game.home_franchise.logo_url}
                            alt={game.home_franchise.name}
                            className="h-7 w-7 rounded-lg object-cover border border-white/10 flex-shrink-0"
                          />
                        ) : (
                          <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-white/30 flex-shrink-0">
                            {game.home_franchise?.abbreviation ?? '?'}
                          </div>
                        )}
                      </div>
                    </div>
                    {date && (
                      <p className="text-[10px] text-white/25 mt-2 text-center">{date}</p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
    </main>
  )
}

export default function SportsBossCalendarPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <CalendarInner />
    </Suspense>
  )
}
