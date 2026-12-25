'use client'

// SportsBoss — Coaching. Lists the active coaches of a team-sport league's
// dynasty, the team each one holds, and the teams still open.
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { isSimRacing } from '@/lib/games/titles'
import { roleLabel, type DynastyRole } from '@/lib/dynasty/types'

interface LeagueOption {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
}

interface Coach {
  id: string
  display_name: string | null
  role: DynastyRole
  team: { id: string; name: string; emoji: string | null } | null
  joined_at: string
}

interface Team {
  id: string
  name: string
  abbreviation: string | null
  conference: string | null
  division: string | null
  emoji: string | null
  color: string | null
  coach: { display_name: string | null; role: DynastyRole } | null
}

interface CoachingData {
  league: { id: string; name: string; sport: string | null; label: string; emoji: string }
  dynasty: { id: string; name: string; state_label: string; phase: string } | null
  coaches: Coach[]
  teams: Team[]
  openTeamCount: number
}

const ROLE_STYLE: Record<DynastyRole, string> = {
  commissioner: 'bg-rise-red/15 text-rise-red',
  admin: 'bg-yellow-500/15 text-yellow-300',
  coach: 'bg-white/5 text-white/50',
}

function coachName(name: string | null) {
  return name && name.trim() !== '' ? name : 'Unnamed coach'
}

function formatDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function CoachingInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [data, setData] = useState<CoachingData | null>(null)
  const [loading, setLoading] = useState(false)
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/coaching')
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
    fetch(`/api/sportsboss/coaching?league_id=${leagueId}`, { cache: 'no-store' })
      .then(async (r) => {
        const json = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(json?.error ?? 'Could not load the coaching staff')
        return json as CoachingData
      })
      .then((json) => {
        if (!cancelled) setData(json)
      })
      .catch((e) => {
        if (!cancelled) {
          setData(null)
          setError(e?.message ?? 'Could not load the coaching staff')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [leagueId])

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
          Coach<span className="text-rise-red">ing</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Coaches and staff
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🎯</p>
          <p className="text-white font-bold">No team-sport leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss coaching covers leagues where you coach a dynasty team,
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

      {!loading && data && !data.dynasty && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🧑‍🏫</p>
          <p className="text-white font-bold">No dynasty yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            This league has no dynasty, so it has no coaches or teams to show.
          </p>
        </div>
      )}

      {!loading && data && data.dynasty && (
        <>
          <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-white font-bold text-sm">{data.dynasty.name}</p>
            <p className="text-white/40 text-xs mt-1">{data.dynasty.state_label}</p>
            <p className="text-white/30 text-[11px] mt-2">
              {data.coaches.length} coach{data.coaches.length === 1 ? '' : 'es'} ·{' '}
              {data.teams.length} team{data.teams.length === 1 ? '' : 's'} ·{' '}
              {data.openTeamCount} open
            </p>
          </div>

          <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
            Coaches
          </p>
          {data.coaches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center mb-8">
              <p className="text-white/50 text-sm">No active coaches yet.</p>
              <p className="text-white/30 text-xs mt-1">
                Coaches join the dynasty from Discord with /dynasty join.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 mb-8">
              {data.coaches.map((coach) => (
                <div
                  key={coach.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-center gap-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                    {coach.team?.emoji ?? '👤'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-semibold truncate">
                      {coachName(coach.display_name)}
                    </p>
                    <p className="text-white/40 text-xs truncate">
                      {coach.team ? coach.team.name : 'No team yet'}
                    </p>
                    <p className="text-white/25 text-[10px] mt-0.5">
                      Joined {formatDate(coach.joined_at)}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${ROLE_STYLE[coach.role]}`}
                  >
                    {roleLabel(coach.role)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
            Teams
          </p>
          {data.teams.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
              <p className="text-white/50 text-sm">No teams yet.</p>
              <p className="text-white/30 text-xs mt-1">
                A commissioner can add teams from Discord with /teams sync.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.teams.map((team) => (
                <div
                  key={team.id}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 flex items-center gap-3"
                >
                  <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-base flex-shrink-0">
                    {team.emoji ?? team.abbreviation ?? '🏟️'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-semibold truncate">
                      {team.name}
                    </p>
                    {(team.conference || team.division) && (
                      <p className="text-white/30 text-[11px] truncate">
                        {[team.conference, team.division].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  {team.coach ? (
                    <span className="text-xs text-white/60 truncate max-w-[45%] text-right">
                      {coachName(team.coach.display_name)}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 flex-shrink-0">
                      Open
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!loading && leagues.length === 0 && !error && (
        <div className="mt-8 text-center">
          <Link
            href="/sportsboss"
            className="inline-block rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/50 hover:text-white"
          >
            Back to SportsBoss
          </Link>
        </div>
      )}
    </main>
  )
}

export default function SportsBossCoachingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <CoachingInner />
    </Suspense>
  )
}
