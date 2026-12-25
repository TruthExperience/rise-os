'use client'

// SportsBoss — Franchise. Team-sport leagues and their franchises: record,
// division, coach and a link to the roster page.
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

interface Standing {
  id: string
  name: string
  abbreviation: string | null
  logo_url: string | null
  wins: number | null
  losses: number | null
}

interface CoachingTeam {
  id: string
  name: string
  conference: string | null
  division: string | null
  emoji: string | null
  color: string | null
  coach: { display_name: string | null; role: string } | null
}

interface CoachingResponse {
  dynasty: { id: string; name: string; state_label: string } | null
  teams: CoachingTeam[]
}

function FranchiseInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [standings, setStandings] = useState<Standing[]>([])
  const [teams, setTeams] = useState<CoachingTeam[]>([])
  const [dynastyLabel, setDynastyLabel] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/franchise')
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
    Promise.all([
      fetch(`/api/league/${leagueId}/games`, { cache: 'no-store' }).then(async (r) => {
        const json = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(json?.error ?? 'Could not load franchises')
        return json
      }),
      fetch(`/api/sportsboss/coaching?league_id=${leagueId}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([gamesJson, coaching]) => {
        if (cancelled) return
        setStandings(gamesJson?.standings ?? [])
        const coachingData = coaching as CoachingResponse | null
        setTeams(coachingData?.teams ?? [])
        setDynastyLabel(coachingData?.dynasty?.state_label ?? null)
      })
      .catch((e) => {
        if (!cancelled) {
          setStandings([])
          setTeams([])
          setError(e?.message ?? 'Could not load franchises')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [leagueId])

  const teamByName = new Map(teams.map((team) => [team.name.trim().toLowerCase(), team]))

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
          Franch<span className="text-rise-red">ise</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Team franchises and rosters
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🏟️</p>
          <p className="text-white font-bold">No team-sport leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss franchises cover leagues where you coach a dynasty team,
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

      {!loading && leagueId && !error && standings.length === 0 && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🏟️</p>
          <p className="text-white font-bold">No franchises yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            This league has no franchises in Rise OS yet.
          </p>
        </div>
      )}

      {!loading && standings.length > 0 && (
        <>
          {dynastyLabel && (
            <p className="text-white/30 text-xs mb-3">{dynastyLabel}</p>
          )}
          <div className="flex flex-col gap-3">
            {standings.map((team, index) => {
              const detail = teamByName.get(team.name.trim().toLowerCase())
              return (
                <Link
                  key={team.id}
                  href={`/franchise/${leagueId}/${team.id}`}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-center gap-3 active:scale-[0.98] transition-transform"
                >
                  <span className="text-white/25 text-xs w-5 flex-shrink-0 text-center">
                    {index + 1}
                  </span>
                  {team.logo_url ? (
                    <img
                      src={team.logo_url}
                      alt={team.name}
                      className="h-10 w-10 rounded-xl object-cover border border-white/10 flex-shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-base flex-shrink-0">
                      {detail?.emoji ?? team.abbreviation ?? '🏟️'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-semibold truncate">{team.name}</p>
                    <p className="text-white/35 text-[11px] truncate">
                      {detail?.coach
                        ? detail.coach.display_name ?? 'Coach'
                        : 'No coach yet'}
                      {detail?.division ? ` · ${detail.division}` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-white text-sm font-bold">
                      {team.wins ?? 0}–{team.losses ?? 0}
                    </p>
                    <p className="text-white/25 text-[10px] uppercase tracking-widest">W–L</p>
                  </div>
                  <span className="text-white/20 text-lg flex-shrink-0">›</span>
                </Link>
              )
            })}
          </div>
        </>
      )}
    </main>
  )
}

export default function SportsBossFranchisePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <FranchiseInner />
    </Suspense>
  )
}
