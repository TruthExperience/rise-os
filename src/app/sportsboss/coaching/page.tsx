'use client'

// SportsBoss — Coaching. The active coaches of a team-sport league's dynasty,
// the team each one holds, the open teams, coach profiles (scheme and notes)
// and the staff moves a governor can make.
import { Suspense, useCallback, useEffect, useState } from 'react'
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

interface CoachProfile {
  offense_scheme: string | null
  defense_scheme: string | null
  notes: string | null
}

interface Coach {
  id: string
  display_name: string | null
  role: DynastyRole
  team: { id: string; name: string; emoji: string | null } | null
  joined_at: string
  profile: CoachProfile | null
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
  viewer: { can_manage: boolean; coach_id: string | null }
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
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyCoachId, setBusyCoachId] = useState<string | null>(null)

  // Coach profile editor. `profileCoachId` is a coach row id, or null when the
  // form is closed.
  const [profileCoachId, setProfileCoachId] = useState<string | null>(null)
  const [offenseScheme, setOffenseScheme] = useState('')
  const [defenseScheme, setDefenseScheme] = useState('')
  const [profileNotes, setProfileNotes] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)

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

  const load = useCallback(async () => {
    if (!leagueId) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/sportsboss/coaching?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error ?? 'Could not load the coaching staff')
      setData(json as CoachingData)
    } catch (e: any) {
      setData(null)
      setError(e?.message ?? 'Could not load the coaching staff')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    load()
  }, [load])

  function openProfileEditor(coach: Coach) {
    setActionError(null)
    setProfileCoachId(coach.id)
    setOffenseScheme(coach.profile?.offense_scheme ?? '')
    setDefenseScheme(coach.profile?.defense_scheme ?? '')
    setProfileNotes(coach.profile?.notes ?? '')
  }

  function closeProfileEditor() {
    setProfileCoachId(null)
    setOffenseScheme('')
    setDefenseScheme('')
    setProfileNotes('')
  }

  async function saveProfile() {
    if (!leagueId || !profileCoachId) return
    setProfileBusy(true)
    setActionError(null)
    try {
      const res = await fetch('/api/sportsboss/coaching/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          league_id: leagueId,
          coach_id: profileCoachId,
          offense_scheme: offenseScheme,
          defense_scheme: defenseScheme,
          notes: profileNotes,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not save the coach profile')
        return
      }
      closeProfileEditor()
      await load()
    } catch {
      setActionError('Network error — try again')
    } finally {
      setProfileBusy(false)
    }
  }

  async function moveCoach(coachId: string, teamId: string) {
    if (!leagueId) return
    setBusyCoachId(coachId)
    setActionError(null)
    try {
      const res = await fetch('/api/sportsboss/coaching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          league_id: leagueId,
          coach_id: coachId,
          team_id: teamId === '' ? null : teamId,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not move the coach')
        return
      }
      await load()
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusyCoachId(null)
    }
  }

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
            onChange={(e) => {
              setLeagueId(e.target.value)
              closeProfileEditor()
            }}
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
      {actionError && (
        <div className="mb-4 rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3">
          <p className="text-rise-red text-sm">{actionError}</p>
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
            {!data.viewer.can_manage && !data.viewer.coach_id && (
              <p className="text-white/30 text-[11px] mt-1">
                Only a coach or governor can edit a profile or move coaches.
              </p>
            )}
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
              {data.coaches.map((coach) => {
                const canEditProfile =
                  data.viewer.can_manage || coach.id === data.viewer.coach_id
                const editing = profileCoachId === coach.id
                return (
                  <div
                    key={coach.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-start gap-3">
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
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${ROLE_STYLE[coach.role]}`}
                        >
                          {roleLabel(coach.role)}
                        </span>
                        {canEditProfile && !editing && (
                          <button
                            type="button"
                            onClick={() => openProfileEditor(coach)}
                            className="text-[11px] text-white/50 underline"
                          >
                            {coach.profile ? 'Edit profile' : 'Add profile'}
                          </button>
                        )}
                      </div>
                    </div>

                    {(coach.profile?.offense_scheme ||
                      coach.profile?.defense_scheme ||
                      coach.profile?.notes) && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                          {coach.profile.offense_scheme && (
                            <span className="text-white/60">
                              <span className="text-white/30">Offense:</span>{' '}
                              {coach.profile.offense_scheme}
                            </span>
                          )}
                          {coach.profile.defense_scheme && (
                            <span className="text-white/60">
                              <span className="text-white/30">Defense:</span>{' '}
                              {coach.profile.defense_scheme}
                            </span>
                          )}
                        </div>
                        {coach.profile.notes && (
                          <p className="text-white/50 text-[11px] mt-1 whitespace-pre-wrap break-words">
                            {coach.profile.notes}
                          </p>
                        )}
                      </div>
                    )}

                    {data.viewer.can_manage && (
                      <div className="mt-3 flex items-center gap-2">
                        <label className="text-[10px] text-white/30 uppercase tracking-widest">
                          Team
                        </label>
                        <select
                          value={coach.team?.id ?? ''}
                          onChange={(e) => moveCoach(coach.id, e.target.value)}
                          disabled={busyCoachId === coach.id}
                          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white focus:border-rise-red focus:outline-none disabled:opacity-50"
                        >
                          <option value="" className="bg-[#111111]">
                            No team
                          </option>
                          {data.teams.map((team) => (
                            <option key={team.id} value={team.id} className="bg-[#111111]">
                              {team.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {editing && (
                      <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
                        <div className="flex flex-wrap gap-2">
                          <input
                            value={offenseScheme}
                            onChange={(e) => setOffenseScheme(e.target.value)}
                            maxLength={60}
                            placeholder="Offense scheme (Air Raid, Spread…)"
                            className="flex-1 min-w-[140px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                          />
                          <input
                            value={defenseScheme}
                            onChange={(e) => setDefenseScheme(e.target.value)}
                            maxLength={60}
                            placeholder="Defense scheme (4-3, 3-4…)"
                            className="flex-1 min-w-[140px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                          />
                        </div>
                        <textarea
                          value={profileNotes}
                          onChange={(e) => setProfileNotes(e.target.value)}
                          maxLength={1000}
                          rows={3}
                          placeholder="Coaching notes — staff plan, practice focus, recruiting priorities"
                          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={closeProfileEditor}
                            disabled={profileBusy}
                            className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/50 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveProfile}
                            disabled={profileBusy}
                            className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                          >
                            {profileBusy ? 'Saving…' : 'Save profile'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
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
