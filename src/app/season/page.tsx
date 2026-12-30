'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface CalendarRound {
  id: string
  league_id: string
  season_number: number
  round_number: number | null
  type: 'race' | 'break' | 'testing'
  name: string
  circuit: string | null
  country: string | null
  flag_emoji: string | null
  race_date: string | null
  break_start: string | null
  break_end: string | null
  break_label: string | null
  division_id: string | null
}

interface SeasonDivision {
  id: string
  division_code: string | null
  division_name: string | null
  series_label: string | null
  tier_order: number | null
}

interface LeagueSeason {
  season_number: number
  name: string | null
  status: string | null
}

interface League {
  id: string
  name: string
  slug: string
}

const LEAGUE_SLUGS = ['trl', 'wsc', 'w11-racing-series', 'vector-racing-championship', 'rush-racing']

// Race and break dates are date-only strings (YYYY-MM-DD). Parse them as
// local dates, so the shown calendar day does not shift with the timezone.
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function parseCalendarDate(value: string) {
  return new Date(DATE_ONLY.test(value) ? `${value}T00:00:00` : value)
}

function formatShortDate(value: string) {
  return parseCalendarDate(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// Rounds with dates keep date order. Undated rounds (TRL) sort by round
// number, and a break row shares its round number with the race before it,
// so the race comes first and the break follows. Without this, undated rows
// stayed in database creation order (01, breaks, 12, 11, … 02).
function sortCalendarRounds(list: CalendarRound[]) {
  const dateOf = (r: CalendarRound) =>
    r.type === 'race' ? r.race_date ?? r.break_start : r.break_start ?? r.race_date

  return [...list].sort((a, b) => {
    const aDate = dateOf(a)
    const bDate = dateOf(b)
    if (aDate && bDate && aDate !== bDate) return aDate < bDate ? -1 : 1

    const aNum = a.round_number
    const bNum = b.round_number
    if (aNum != null && bNum != null && aNum !== bNum) return aNum - bNum
    if (aNum != null && bNum == null) return -1
    if (aNum == null && bNum != null) return 1

    const aBreak = a.type === 'break' ? 1 : 0
    const bBreak = b.type === 'break' ? 1 : 0
    return aBreak - bBreak
  })
}

function SeasonInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status } = useSession()
  const [leagues, setLeagues]             = useState<League[]>([])
  const [selectedLeague, setSelected]     = useState<League | null>(null)
  const [rounds, setRounds]               = useState<CalendarRound[]>([])
  const [divisions, setDivisions]         = useState<SeasonDivision[]>([])
  const [seasons, setSeasons]             = useState<LeagueSeason[]>([])
  const [selectedSeason, setSeason]       = useState<number | null>(null)
  const [selectedDivision, setDivision]   = useState<string | null>(null)
  const [loading, setLoading]             = useState(true)
  const [loadingRounds, setLoadingRounds] = useState(false)
  const [error, setError]                 = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/leagues')
      .then((r) => r.json())
      .then((data) => {
        const all = (data.leagues ?? data) as League[]
        const filtered = all.filter((l) => LEAGUE_SLUGS.includes(l.slug))
        setLeagues(filtered)

        const paramId = searchParams.get('league_id')
        if (paramId) {
          const match = filtered.find((l) => l.id === paramId)
          if (match) selectLeague(match)
        }
      })
      .catch(() => setError('Failed to load leagues'))
      .finally(() => setLoading(false))
  }, [status, searchParams])

  // Divisions that have rounds in the given rounds list, in display order.
  function usedDivisions(list: CalendarRound[], allDivisions: SeasonDivision[]) {
    const usedIds = new Set(
      list.map((r) => r.division_id).filter((id): id is string => !!id)
    )
    return allDivisions
      .filter((d) => usedIds.has(d.id))
      .sort(
        (a, b) =>
          (a.tier_order ?? Number.MAX_SAFE_INTEGER) -
            (b.tier_order ?? Number.MAX_SAFE_INTEGER) ||
          (a.division_code ?? '').localeCompare(b.division_code ?? '')
      )
  }

  async function selectLeague(league: League) {
    setSelected(league)
    setRounds([])
    setDivisions([])
    setSeasons([])
    setSeason(null)
    setDivision(null)
    setError(null)
    setLoadingRounds(true)
    try {
      const res = await fetch(`/api/season/calendar?league_id=${league.id}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load calendar')
      const loadedRounds = (data.rounds ?? []) as CalendarRound[]
      const allDivisions = (data.divisions ?? []) as SeasonDivision[]
      setRounds(loadedRounds)
      setDivisions(allDivisions)

      // Seasons that have rounds in this calendar, lowest number first.
      const seasonRows = new Map<number, LeagueSeason>()
      for (const s of (data.seasons ?? []) as LeagueSeason[]) {
        seasonRows.set(s.season_number, s)
      }
      const roundSeasons = new Set(loadedRounds.map((r) => r.season_number))
      for (const n of roundSeasons) {
        if (!seasonRows.has(n)) seasonRows.set(n, { season_number: n, name: null, status: null })
      }
      const usedSeasons = [...seasonRows.values()]
        .filter((s) => roundSeasons.has(s.season_number))
        .sort((a, b) => a.season_number - b.season_number)
      setSeasons(usedSeasons)

      // Open the current season: the active one, else the most recent
      // completed one, else the newest with rounds. Older and upcoming
      // seasons stay one tap away in the season selector.
      const active = usedSeasons.find((s) => s.status === 'active')
      const completed = [...usedSeasons].reverse().find((s) => s.status === 'completed')
      const current = active ?? completed ?? usedSeasons[usedSeasons.length - 1] ?? null
      setSeason(current ? current.season_number : null)

      const seasonRounds = current
        ? loadedRounds.filter((r) => r.season_number === current.season_number)
        : loadedRounds
      const used = usedDivisions(seasonRounds, allDivisions)
      setDivision(used.length > 1 ? used[0].id : null)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoadingRounds(false)
    }
  }

  function selectSeason(seasonNumber: number) {
    setSeason(seasonNumber)
    const seasonRounds = rounds.filter((r) => r.season_number === seasonNumber)
    const used = usedDivisions(seasonRounds, divisions)
    setDivision(used.length > 1 ? used[0].id : null)
  }

  function divisionLabel(division: SeasonDivision) {
    return (
      division.series_label?.trim() ||
      division.division_code?.trim() ||
      division.division_name?.trim() ||
      'Division'
    )
  }

  const seasonRounds = selectedSeason == null
    ? rounds
    : rounds.filter((r) => r.season_number === selectedSeason)
  const seasonDivisions = usedDivisions(seasonRounds, divisions)

  // A round with no division (a league-wide break) shows in every division view.
  const divisionRounds = selectedDivision
    ? seasonRounds.filter((r) => r.division_id === selectedDivision || !r.division_id)
    : seasonRounds
  const visibleRounds = sortCalendarRounds(divisionRounds)

  const today = new Date()

  function getRoundStatus(round: CalendarRound) {
    if (round.type !== 'race' || !round.race_date) return null
    const d = parseCalendarDate(round.race_date)
    if (d < today) return 'past'
    const diff = d.getTime() - today.getTime()
    if (diff < 7 * 24 * 60 * 60 * 1000) return 'next'
    return 'upcoming'
  }

  if (status === 'loading' || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <button
        onClick={() => {
          if (selectedLeague) {
            setSelected(null)
            setRounds([])
            setDivisions([])
            setSeasons([])
            setSeason(null)
            setDivision(null)
            setError(null)
          } else {
            router.back()
          }
        }}
        className="flex items-center gap-2 text-white/40 text-sm mb-6"
      >
        ← Back
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Season Calendar</h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          {selectedLeague ? selectedLeague.name : 'Select a league'}
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3">
          <p className="text-sm text-rise-red">{error}</p>
        </div>
      )}

      {!selectedLeague && (
        <div className="flex flex-col gap-3">
          {leagues.map((league) => (
            <button
              key={league.id}
              onClick={() => selectLeague(league)}
              className="rounded-xl border border-white/10 bg-white/5 p-4 text-left active:scale-[0.98] transition-transform"
            >
              <p className="text-sm font-bold text-white">{league.name}</p>
              <p className="text-xs text-white/30 uppercase tracking-widest mt-0.5">{league.slug}</p>
            </button>
          ))}
        </div>
      )}

      {selectedLeague && !loadingRounds && seasons.length > 1 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {seasons.map((s) => {
            const active = selectedSeason === s.season_number
            return (
              <button
                key={s.season_number}
                title={s.name ?? undefined}
                onClick={() => selectSeason(s.season_number)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  active
                    ? 'border-rise-red bg-rise-red/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/40 active:bg-white/10'
                }`}
              >
                S{s.season_number}
              </button>
            )
          })}
        </div>
      )}

      {selectedLeague && !loadingRounds && seasonDivisions.length > 1 && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {[{ id: null as string | null, label: 'All' }, ...seasonDivisions.map((d) => ({ id: d.id, label: divisionLabel(d) }))].map((option) => {
            const active = selectedDivision === option.id
            return (
              <button
                key={option.id ?? 'all'}
                onClick={() => setDivision(option.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  active
                    ? 'border-rise-red bg-rise-red/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/40 active:bg-white/10'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      )}

      {selectedLeague && (
        <div className="flex flex-col gap-2">
          {loadingRounds && (
            <div className="flex justify-center mt-8">
              <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
            </div>
          )}

          {!loadingRounds && visibleRounds.length === 0 && (
            <p className="text-white/30 text-sm text-center mt-12">No calendar data available.</p>
          )}

          {!loadingRounds && visibleRounds.map((round) => {
            if (round.type === 'testing') {
              return (
                <div key={round.id} className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 flex items-center gap-3">
                  <span className="text-blue-400 text-lg">🔬</span>
                  <div>
                    <p className="text-blue-300 text-xs font-bold uppercase tracking-wide">{round.break_label}</p>
                    <p className="text-white/30 text-[10px] mt-0.5">
                      {round.break_start && formatShortDate(round.break_start)}
                      {round.break_end && round.break_end !== round.break_start &&
                        ` – ${formatShortDate(round.break_end)}`}
                    </p>
                  </div>
                </div>
              )
            }

            if (round.type === 'break') {
              const isHalf = round.break_label?.toLowerCase().includes('half')
              return (
                <div key={round.id} className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${isHalf ? 'border-yellow-500/20 bg-yellow-500/5' : 'border-white/10 bg-white/5'}`}>
                  <span className="text-lg">{isHalf ? '🟡' : '🛑'}</span>
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-wide ${isHalf ? 'text-yellow-400' : 'text-white/50'}`}>
                      {round.break_label}
                    </p>
                    <p className="text-white/30 text-[10px] mt-0.5">
                      {round.break_start && formatShortDate(round.break_start)}
                      {round.break_end && round.break_end !== round.break_start &&
                        ` – ${formatShortDate(round.break_end)}`}
                    </p>
                  </div>
                </div>
              )
            }

            const rStatus = getRoundStatus(round)
            const isNext = rStatus === 'next'
            const isPast = rStatus === 'past'
            // Preseason test rows have round number 0 (or none).
            const isPreseason = round.round_number == null || round.round_number === 0

            return (
              <div
                key={round.id}
                className={`rounded-xl border p-4 flex items-center gap-4 transition-all ${
                  isNext
                    ? 'border-rise-red/60 bg-rise-red/10'
                    : isPast
                    ? 'border-white/5 bg-white/[0.02] opacity-50'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <div className={`shrink-0 w-10 h-10 rounded-lg flex flex-col items-center justify-center ${isNext ? 'bg-rise-red' : 'bg-white/10'}`}>
                  {isPreseason ? (
                    <span className="text-[10px] font-black uppercase text-white leading-none" title="Preseason">PRE</span>
                  ) : (
                    <>
                      <span className="text-[8px] font-bold uppercase text-white/60 leading-none">RND</span>
                      <span className="text-sm font-black text-white leading-tight">
                        {String(round.round_number).padStart(2, '0')}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{round.flag_emoji}</span>
                    <p className="text-white font-bold text-sm truncate">{round.name}</p>
                  </div>
                  {round.circuit && (
                    <p className="text-white/30 text-[10px] mt-0.5 truncate">{round.circuit}</p>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  {round.race_date && (
                    <p className="text-white/60 text-xs">
                      {formatShortDate(round.race_date)}
                    </p>
                  )}
                  {isNext && (
                    <span className="text-[10px] font-bold text-rise-red uppercase tracking-wide">Next</span>
                  )}
                  {isPast && (
                    <span className="text-[10px] text-white/20 uppercase">Done</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

export default function SeasonPage() {
  return (
    <Suspense fallback={
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    }>
      <SeasonInner />
    </Suspense>
  )
}
