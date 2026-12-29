'use client'

// SportsBoss — Standings. Season standings for team-sport leagues, built from
// recorded results in rise_os.games (same rules as the Discord /standings
// command). Racing standings live in PitBoss at /pitboss/standings.
import { Suspense, useCallback, useEffect, useState } from 'react'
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

interface StandingRow {
  id: string
  name: string
  abbreviation: string | null
  logoUrl: string | null
  emoji: string | null
  conference: string | null
  division: string | null
  games: number
  wins: number
  losses: number
  ties: number
  winPct: number
  pointsFor: number
  pointsAgainst: number
  pointDiff: number
  conferenceGames: number
  conferenceWins: number
  conferenceLosses: number
  conferenceTies: number
  conferenceWinPct: number
}

interface StandingsResponse {
  league: { id: string; name: string; slug: string | null; sport: string | null; label: string; emoji: string }
  dynasty: {
    id: string
    name: string
    season_number: number
    week: number
    phase: string
    state_label: string
  } | null
  rows: StandingRow[]
  conferences: string[]
  gamesPlayed: number
  gamesScheduled: number
  throughWeek: number | null
  viewer: { can_manage: boolean }
}

function pct(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '.000'
  return value.toFixed(3).replace(/^0/, '')
}

function record(row: StandingRow): string {
  return row.ties > 0
    ? `${row.wins}–${row.losses}–${row.ties}`
    : `${row.wins}–${row.losses}`
}

function conferenceRecord(row: StandingRow): string {
  return row.conferenceTies > 0
    ? `${row.conferenceWins}–${row.conferenceLosses}–${row.conferenceTies}`
    : `${row.conferenceWins}–${row.conferenceLosses}`
}

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value)
}

function StandingsInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [data, setData] = useState<StandingsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [conference, setConference] = useState<string>('overall')

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/standings')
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

  const load = useCallback(async () => {
    if (!leagueId) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/sportsboss/standings?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setData(null)
        setError(json?.error ?? 'Could not load the standings')
        return
      }
      setData(json as StandingsResponse)
      setConference('overall')
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    load()
  }, [load])

  if (authStatus === 'loading' || !leaguesLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  const hasConferences = (data?.conferences.length ?? 0) > 0
  const activeConference = hasConferences && conference !== 'overall' ? conference : null
  const rows = data
    ? activeConference
      ? data.rows
          .filter(
            (row) => (row.conference ?? '').trim().toLowerCase() === activeConference.toLowerCase()
          )
          .sort(
            (a, b) =>
              b.conferenceWinPct - a.conferenceWinPct ||
              b.winPct - a.winPct ||
              a.name.localeCompare(b.name)
          )
      : data.rows
    : []

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <Link href="/sportsboss" className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← SportsBoss
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Stand<span className="text-rise-red">ings</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Season standings
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🏆</p>
          <p className="text-white font-bold">No team-sport leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss standings cover leagues where you coach a dynasty team,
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

      {!loading && data && (
        <>
          <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{data.league.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-white font-bold text-sm truncate">{data.league.name}</p>
                <p className="text-white/35 text-[11px] mt-0.5">
                  {data.dynasty
                    ? `${data.dynasty.name} · Season ${data.dynasty.season_number} · ${data.dynasty.state_label}`
                    : 'No dynasty yet'}
                </p>
              </div>
              <Link
                href={`/league/${data.league.id}`}
                className="flex-shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-white/60 hover:text-white"
              >
                League
              </Link>
            </div>
            <p className="text-[11px] text-white/35 mt-3">
              {data.gamesScheduled > 0
                ? `${data.gamesPlayed} of ${data.gamesScheduled} regular-season games played.`
                : 'No regular-season games are scheduled yet.'}
              {data.throughWeek !== null ? ` Counts through Week ${data.throughWeek}.` : ''}
            </p>
          </div>

          {data.rows.length === 0 ? (
            <div className="mt-16 flex flex-col items-center gap-3 text-center">
              <p className="text-4xl">🏆</p>
              <p className="text-white font-bold">No teams yet</p>
              <p className="text-white/30 text-sm max-w-xs">
                This league has no franchises in Rise OS yet. Add teams in
                Franchise, then record games to build the standings.
              </p>
            </div>
          ) : (
            <>
              {hasConferences && (
                <div className="mb-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setConference('overall')}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      conference === 'overall'
                        ? 'border-rise-red bg-rise-red/15 text-white'
                        : 'border-white/10 bg-white/5 text-white/50'
                    }`}
                  >
                    Overall
                  </button>
                  {data.conferences.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setConference(name)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                        conference.toLowerCase() === name.toLowerCase()
                          ? 'border-rise-red bg-rise-red/15 text-white'
                          : 'border-white/10 bg-white/5 text-white/50'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}

              {data.gamesPlayed === 0 && (
                <div className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-white/50 text-xs">
                    No results recorded yet. Record scores on the{' '}
                    <Link href={`/league/${data.league.id}/games`} className="text-rise-red hover:underline">
                      Games page
                    </Link>{' '}
                    or with <span className="text-white/70">/league result</span> to start the
                    standings.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {rows.map((row, index) => {
                  const showConf = activeConference !== null || hasConferences
                  return (
                    <Link
                      key={row.id}
                      href={`/franchise/${data.league.id}/${row.id}`}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 active:scale-[0.99] transition-transform"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-white/25 text-xs w-5 flex-shrink-0 text-center font-bold">
                          {index + 1}
                        </span>
                        {row.logoUrl ? (
                          <img
                            src={row.logoUrl}
                            alt={row.name}
                            className="h-10 w-10 rounded-xl object-cover border border-white/10 flex-shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-base flex-shrink-0">
                            {row.emoji ?? row.abbreviation ?? '🏟️'}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-white text-sm font-semibold truncate">{row.name}</p>
                          <p className="text-white/35 text-[11px] truncate">
                            {row.conference
                              ? `${row.conference}${row.division ? ` · ${row.division}` : ''}`
                              : 'No conference'}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-white text-sm font-bold">{record(row)}</p>
                          <p className="text-white/30 text-[10px] uppercase tracking-widest">
                            {pct(row.winPct)} PCT
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 pl-8 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/35">
                        <span>GP {row.games}</span>
                        <span>PF {row.pointsFor}</span>
                        <span>PA {row.pointsAgainst}</span>
                        <span>DIFF {signed(row.pointDiff)}</span>
                        {showConf && row.conference && (
                          <span>
                            Conf {conferenceRecord(row)}
                            {activeConference ? ` (${pct(row.conferenceWinPct)})` : ''}
                          </span>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>

              <p className="mt-6 text-[11px] text-white/25">
                Standings count regular-season results only. Win pct counts a tie as half a win.
                {data.throughWeek !== null
                  ? ` Counts through Week ${data.throughWeek}.`
                  : ''}{' '}
                Racing leagues use{' '}
                <Link href="/pitboss/standings" className="text-white/40 hover:text-white">
                  PitBoss standings
                </Link>
                .
              </p>
            </>
          )}
        </>
      )}
    </main>
  )
}

export default function SportsBossStandingsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <StandingsInner />
    </Suspense>
  )
}
