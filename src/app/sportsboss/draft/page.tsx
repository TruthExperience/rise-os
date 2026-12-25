'use client'

// SportsBoss — Draft. A team-sport league's rookie or free-agent draft: the
// board of every round, the team on the clock, and pick entry for that team's
// coach or a governor.
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { getGameTitle, isSimRacing, sportFamilyOf, sportLabel } from '@/lib/games/titles'
import { pickLabel, type DraftTeamRef } from '@/lib/sportsboss/draft'

interface LeagueOption {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
}

interface DraftPickView {
  id: string
  pick_number: number
  round: number
  pick_in_round: number
  team_name: string
  player_name: string
  position: string | null
  picked_by_name: string | null
  created_at: string
}

interface DraftView {
  id: string
  league_id: string
  name: string
  season_number: number
  rounds: number
  status: 'open' | 'complete'
  team_order: DraftTeamRef[]
  picks: DraftPickView[]
  total_picks: number
  next_pick_number: number | null
  on_clock: DraftTeamRef | null
  can_pick: boolean
  can_undo: boolean
  created_at: string
}

interface DraftsData {
  league: { id: string; name: string; sport: string | null; label: string; emoji: string }
  canManage: boolean
  viewer_team: DraftTeamRef | null
  drafts: DraftView[]
}

function DraftInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [data, setData] = useState<DraftsData | null>(null)
  const [selectedDraftId, setSelectedDraftId] = useState('')
  const [loading, setLoading] = useState(false)
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [playerName, setPlayerName] = useState('')
  const [position, setPosition] = useState('')

  const [showNewDraft, setShowNewDraft] = useState(false)
  const [newName, setNewName] = useState('Rookie Draft')
  const [newRounds, setNewRounds] = useState('3')

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/draft')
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
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/draft?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setData(null)
        setError(json?.error ?? 'Could not load drafts')
        return
      }
      const next = json as DraftsData
      setData(next)
      setSelectedDraftId((current) => {
        if (current && next.drafts.some((d) => d.id === current)) return current
        return next.drafts[0]?.id ?? ''
      })
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    load()
  }, [load])

  const activeDraft = useMemo(
    () => data?.drafts.find((d) => d.id === selectedDraftId) ?? data?.drafts[0] ?? null,
    [data, selectedDraftId]
  )

  // Each game title has its own draft length (Madden 7, NBA 2K 2, MLB 20,
  // NHL 7). Games with no draft (college football, FC) keep the 3-round default.
  const leagueSport = data?.league.sport ?? null
  const gameTitle = getGameTitle(leagueSport)
  const defaultRounds = gameTitle?.roster.draftRounds ?? 3
  const hasRookieDraft = gameTitle?.roster.draftRounds != null

  function replaceDraft(draft: DraftView) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            drafts: prev.drafts.map((d) => (d.id === draft.id ? draft : d)),
          }
        : prev
    )
  }

  async function makePick() {
    if (!activeDraft || !playerName.trim()) return
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/draft/${activeDraft.id}/pick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: playerName, position }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not record the pick')
        return
      }
      replaceDraft(json.draft)
      setPlayerName('')
      setPosition('')
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  async function undoPick() {
    if (!activeDraft) return
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/draft/${activeDraft.id}/pick`, {
        method: 'DELETE',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not undo the pick')
        return
      }
      replaceDraft(json.draft)
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  async function resetCurrentDraft() {
    if (!activeDraft) return
    if (
      !window.confirm(
        `Clear all ${activeDraft.picks.length} pick${activeDraft.picks.length === 1 ? '' : 's'} and reopen ${activeDraft.name}?`
      )
    )
      return
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/draft/${activeDraft.id}/reset`, {
        method: 'POST',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not reset the draft')
        return
      }
      replaceDraft(json.draft)
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  async function deleteCurrentDraft() {
    if (!activeDraft) return
    if (!window.confirm(`Delete ${activeDraft.name} and all its picks? This cannot be undone.`)) {
      return
    }
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/draft/${activeDraft.id}`, { method: 'DELETE' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not delete the draft')
        return
      }
      await load()
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  async function createDraft() {
    if (!leagueId) return
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch('/api/sportsboss/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          league_id: leagueId,
          name: newName,
          rounds: Number(newRounds),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not create the draft')
        return
      }
      const created: DraftView = json.draft
      setData((prev) =>
        prev ? { ...prev, drafts: [created, ...prev.drafts] } : prev
      )
      setSelectedDraftId(created.id)
      setShowNewDraft(false)
      setNewName('Rookie Draft')
      setNewRounds(String(defaultRounds))
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  if (authStatus === 'loading' || !leaguesLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  const picksByNumber = new Map<number, DraftPickView>()
  activeDraft?.picks.forEach((pick) => picksByNumber.set(pick.pick_number, pick))
  const teamCount = activeDraft?.team_order.length ?? 0

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <Link href="/sportsboss" className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← SportsBoss
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Dr<span className="text-rise-red">aft</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Rookie and free-agent drafts
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">📋</p>
          <p className="text-white font-bold">No team-sport leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss drafts cover leagues where you coach a dynasty team,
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

      {!loading && data && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-white/40">
              <span className="text-white/70 font-semibold">
                {data.drafts.length} draft{data.drafts.length === 1 ? '' : 's'}
              </span>
              {data.viewer_team && ` · you coach ${data.viewer_team.name}`}
            </div>
            {data.canManage && (
              <button
                type="button"
                onClick={() =>
                  setShowNewDraft((v) => {
                    if (!v) setNewRounds(String(defaultRounds))
                    return !v
                  })
                }
                className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white"
              >
                {showNewDraft ? 'Cancel' : '+ New draft'}
              </button>
            )}
          </div>

          {showNewDraft && data.canManage && (
            <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={80}
                placeholder="Draft name, e.g. 2027 Rookie Draft"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
              />
              <div className="flex flex-wrap items-end gap-2">
                <div>
                  <label className="text-white/30 text-[10px] uppercase tracking-widest">
                    Rounds
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newRounds}
                    onChange={(e) => setNewRounds(e.target.value)}
                    className="mt-1 w-24 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-rise-red focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={createDraft}
                  disabled={busy}
                  className="ml-auto rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {busy ? 'Creating…' : 'Create draft'}
                </button>
              </div>
              <p className="text-[11px] text-white/30">
                The draft order is the dynasty&apos;s team list. Every team picks
                once per round.
              </p>
              {!hasRookieDraft && (
                <p className="text-[11px] text-white/30">
                  {sportLabel(leagueSport)} has no rookie draft in the game. Use
                  this draft for recruiting or transfers if your league runs one.
                </p>
              )}
            </div>
          )}

          {data.drafts.length === 0 && (
            <div className="mt-16 flex flex-col items-center gap-3 text-center">
              <p className="text-4xl">📋</p>
              <p className="text-white font-bold">No drafts yet</p>
              <p className="text-white/30 text-sm max-w-xs">
                {data.canManage
                  ? 'Create the first draft to run a rookie or free-agent draft for this league.'
                  : 'A commissioner can create a draft for this league.'}
              </p>
            </div>
          )}

          {data.drafts.length > 0 && activeDraft && (
            <>
              {data.drafts.length > 1 && (
                <div className="mb-4">
                  <label className="text-white/30 text-[10px] uppercase tracking-widest">
                    Draft
                  </label>
                  <select
                    value={activeDraft.id}
                    onChange={(e) => setSelectedDraftId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-rise-red focus:outline-none"
                  >
                    {data.drafts.map((draft) => (
                      <option key={draft.id} value={draft.id} className="bg-[#111111]">
                        {draft.name} — Season {draft.season_number} ·{' '}
                        {draft.status === 'complete' ? 'Complete' : `${draft.picks.length}/${draft.total_picks} picked`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-white font-bold text-sm">{activeDraft.name}</p>
                    <p className="text-white/40 text-xs mt-1">
                      Season {activeDraft.season_number} · {activeDraft.rounds} round
                      {activeDraft.rounds === 1 ? '' : 's'} · {activeDraft.picks.length} of{' '}
                      {activeDraft.total_picks} picks
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${
                      activeDraft.status === 'complete'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-yellow-500/15 text-yellow-300'
                    }`}
                  >
                    {activeDraft.status === 'complete' ? 'Complete' : 'Open'}
                  </span>
                </div>

                {activeDraft.status === 'open' && activeDraft.on_clock && activeDraft.next_pick_number && (
                  <div className="mt-3 rounded-xl border border-rise-red/30 bg-rise-red/10 px-3 py-2">
                    <p className="text-white/50 text-[10px] uppercase tracking-widest">
                      On the clock · pick {activeDraft.next_pick_number}
                    </p>
                    <p className="text-white font-bold text-sm mt-0.5">
                      {activeDraft.on_clock.name}
                      {data.viewer_team?.id === activeDraft.on_clock.id && (
                        <span className="text-rise-red"> · your pick</span>
                      )}
                    </p>
                  </div>
                )}

                {activeDraft.status === 'complete' && (
                  <p className="text-emerald-300/80 text-xs mt-3">
                    Draft complete. All {activeDraft.total_picks} picks are in.
                  </p>
                )}

                {activeDraft.can_pick && activeDraft.status === 'open' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      maxLength={60}
                      placeholder="Player name"
                      className="flex-1 min-w-[140px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                    />
                    <input
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      maxLength={12}
                      placeholder="Position"
                      className="w-28 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={makePick}
                      disabled={busy || playerName.trim().length < 2}
                      className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {busy ? 'Recording…' : `Draft for ${activeDraft.on_clock?.name ?? 'team'}`}
                    </button>
                  </div>
                )}

                {(activeDraft.can_undo || data.canManage) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {activeDraft.can_undo && (
                      <button
                        type="button"
                        onClick={undoPick}
                        disabled={busy}
                        className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/50 disabled:opacity-50"
                      >
                        Undo last pick
                      </button>
                    )}
                    {data.canManage && (
                      <>
                        <button
                          type="button"
                          onClick={resetCurrentDraft}
                          disabled={busy || activeDraft.picks.length === 0}
                          className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/50 disabled:opacity-30"
                        >
                          Reset draft
                        </button>
                        <button
                          type="button"
                          onClick={deleteCurrentDraft}
                          disabled={busy}
                          className="rounded-full border border-rise-red/30 px-4 py-1.5 text-xs text-rise-red disabled:opacity-50"
                        >
                          Delete draft
                        </button>
                      </>
                    )}
                    {sportFamilyOf(leagueSport) === 'cfb' && (
                      <Link
                        href={`/sportsboss/scouting?league_id=${leagueId}`}
                        className="ml-auto text-[11px] text-white/40 underline"
                      >
                        Scouting board →
                      </Link>
                    )}
                  </div>
                )}
                {sportFamilyOf(leagueSport) === 'cfb' &&
                  !(activeDraft.can_undo || data.canManage) && (
                    <Link
                      href={`/sportsboss/scouting?league_id=${leagueId}`}
                      className="mt-3 inline-block text-[11px] text-white/40 underline"
                    >
                      Scouting board →
                    </Link>
                  )}
              </div>

              <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
                Draft board
              </p>
              {Array.from({ length: activeDraft.rounds }, (_, roundIndex) => {
                const round = roundIndex + 1
                return (
                  <div key={round} className="mb-6">
                    <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">
                      Round {round}
                    </p>
                    <div className="flex flex-col gap-2">
                      {activeDraft.team_order.map((team, teamIndex) => {
                        const pickNumber = roundIndex * teamCount + teamIndex + 1
                        const pick = picksByNumber.get(pickNumber)
                        const isClock =
                          activeDraft.status === 'open' &&
                          activeDraft.next_pick_number === pickNumber
                        return (
                          <div
                            key={`${round}-${team.name}`}
                            className={`rounded-xl border px-3 py-2 flex items-center gap-3 ${
                              isClock
                                ? 'border-rise-red/50 bg-rise-red/10'
                                : 'border-white/10 bg-white/5'
                            }`}
                          >
                            <span className="text-[10px] text-white/30 w-14 flex-shrink-0">
                              {pickLabel(round, teamIndex + 1)}
                            </span>
                            <span className="text-white/60 text-xs font-semibold truncate flex-1 min-w-0">
                              {team.name}
                            </span>
                            {pick ? (
                              <span className="text-xs text-white truncate max-w-[50%] text-right">
                                {pick.player_name}
                                {pick.position && (
                                  <span className="text-white/30"> · {pick.position}</span>
                                )}
                              </span>
                            ) : isClock ? (
                              <span className="text-[10px] font-bold uppercase text-rise-red">
                                On the clock
                              </span>
                            ) : (
                              <span className="text-white/20 text-xs">—</span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}

              <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
                Picks by team
              </p>
              <div className="flex flex-col gap-2 mb-6">
                {activeDraft.team_order.map((team) => {
                  const teamPicks = activeDraft.picks
                    .filter((pick) => pick.team_name === team.name)
                    .sort((a, b) => a.pick_number - b.pick_number)
                  return (
                    <div
                      key={`summary-${team.name}`}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-white/70 text-xs font-semibold truncate flex-1 min-w-0">
                          {team.name}
                        </span>
                        <span className="text-[10px] text-white/30 flex-shrink-0">
                          {teamPicks.length} pick{teamPicks.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {teamPicks.length > 0 && (
                        <div className="mt-1 flex flex-col gap-1">
                          {teamPicks.map((pick) => (
                            <p key={pick.id} className="text-[11px] text-white/50 truncate">
                              <span className="text-white/30 font-mono">
                                {pickLabel(pick.round, pick.pick_in_round)}
                              </span>{' '}
                              {pick.player_name}
                              {pick.position && (
                                <span className="text-white/25"> · {pick.position}</span>
                              )}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </>
      )}
    </main>
  )
}

export default function SportsBossDraftPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <DraftInner />
    </Suspense>
  )
}
