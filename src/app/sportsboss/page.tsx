'use client'

// SportsBoss — league governance. Motions (rule-change proposals), votes,
// quorum and thresholds, built on the governance packet each game title
// requires. Reads and writes /api/sportsboss/*.
import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { sportsBossModulesFor } from '@/lib/sportsboss/modules'
import { sportFamilyOf } from '@/lib/games/titles'
import { RiseLogo } from '@/components/ui/RiseLogo'
import {
  MOTION_CATEGORIES,
  MOTION_CATEGORY_LABELS,
  MOTION_STATUS_LABELS,
  VOTE_CHOICE_LABELS,
  VOTE_THRESHOLDS,
  VOTE_THRESHOLD_LABELS,
  motionNumberLabel,
  type MotionCategory,
  type MotionEvaluation,
  type MotionStatus,
  type VoteChoice,
  type VoteThreshold,
} from '@/lib/sportsboss/governance'

interface LeagueOption {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
  canManage: boolean
  eligible: boolean
}

interface MotionVote {
  id: string
  voter_id: string
  voter_name: string | null
  choice: VoteChoice
}

interface Motion {
  id: string
  motion_number: number
  title: string
  body: string
  category: MotionCategory
  threshold: VoteThreshold
  status: MotionStatus
  created_by_name: string | null
  opened_at: string
  decided_at: string | null
  tally: MotionEvaluation
  summary: string
  votes: MotionVote[]
}

interface GovernanceData {
  league: { id: string; name: string; slug: string | null; sport: string | null; label: string; emoji: string }
  viewer: { canManage: boolean; eligible: boolean; voterId: string | null }
  eligibleCount: number
  source: 'dynasty' | 'drivers' | 'none'
  motions: Motion[]
}

const STATUS_STYLE: Record<MotionStatus, string> = {
  open: 'bg-yellow-500/15 text-yellow-300',
  passed: 'bg-emerald-500/15 text-emerald-300',
  failed: 'bg-red-500/15 text-red-300',
  withdrawn: 'bg-white/5 text-white/40',
}

const VOTE_STYLE: Record<VoteChoice, string> = {
  yes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  no: 'bg-red-500/15 text-red-300 border-red-500/30',
  abstain: 'bg-white/5 text-white/50 border-white/10',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function SportsBossInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [data, setData] = useState<GovernanceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState<MotionCategory>('bylaws')
  const [threshold, setThreshold] = useState<VoteThreshold>('simple_majority')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss')
  }, [authStatus, router])

  useEffect(() => {
    if (authStatus !== 'authenticated') return
    let cancelled = false
    fetch('/api/sportsboss/leagues', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { leagues: [] }))
      .then((json) => {
        if (cancelled) return
        const list: LeagueOption[] = json?.leagues ?? []
        setLeagues(list)
        const param = searchParams.get('league_id')
        if (param && list.some((l) => l.id === param)) setLeagueId(param)
        else if (list.length > 0) setLeagueId(list[0].id)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your leagues')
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
      const res = await fetch(`/api/sportsboss/motions?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok) {
        setData(null)
        setError(json?.error ?? 'Could not load motions')
        return
      }
      setData(json)
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    load()
  }, [load])

  function replaceMotion(motion: Motion) {
    setData((prev) =>
      prev
        ? {
            ...prev,
            motions: prev.motions.map((m) => (m.id === motion.id ? motion : m)),
          }
        : prev
    )
  }

  async function vote(motion: Motion, choice: VoteChoice) {
    setBusyId(motion.id)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/motions/${motion.id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not record your vote')
        return
      }
      replaceMotion(json.motion)
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusyId(null)
    }
  }

  async function decide(motion: Motion, action: 'close' | 'withdraw') {
    setBusyId(motion.id)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/motions/${motion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not update the motion')
        return
      }
      replaceMotion(json.motion)
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusyId(null)
    }
  }

  async function create() {
    if (!leagueId) return
    setCreating(true)
    setActionError(null)
    try {
      const res = await fetch('/api/sportsboss/motions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ league_id: leagueId, title, body, category, threshold }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not open the motion')
        return
      }
      setData((prev) =>
        prev ? { ...prev, motions: [json.motion, ...prev.motions] } : prev
      )
      setTitle('')
      setBody('')
      setShowForm(false)
    } catch {
      setActionError('Network error — try again')
    } finally {
      setCreating(false)
    }
  }

  if (authStatus === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  const viewerVoteFor = (motion: Motion): VoteChoice | null => {
    const voterId = data?.viewer.voterId
    if (!voterId) return null
    return motion.votes.find((v) => v.voter_id === voterId)?.choice ?? null
  }

  const selectedLeague = leagues.find((l) => l.id === leagueId) ?? null
  const selectedFamily = sportFamilyOf(selectedLeague?.sport ?? data?.league.sport ?? null)
  const scoutingHref = `/sportsboss/scouting${leagueId ? `?league_id=${leagueId}` : ''}`

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <div className="mb-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link href="/dashboard" aria-label="Rise OS dashboard" className="inline-flex">
            <RiseLogo size="sm" />
          </Link>
          <Link
            href="/dashboard"
            className="whitespace-nowrap flex-shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50 hover:text-white"
          >
            Dashboard
          </Link>
        </div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">
              Sports<span className="text-rise-red">Boss</span>
            </h1>
            <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
              League Governance
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {selectedFamily === 'cfb' && (
              <Link
                href={scoutingHref}
                className="whitespace-nowrap flex-shrink-0 rounded-xl border border-rise-red/50 bg-rise-red/15 px-3 py-2 text-xs font-semibold text-white hover:bg-rise-red/25"
              >
                🔍 Scouting
              </Link>
            )}
            <Link
              href={`/sportsboss/calendar${leagueId ? `?league_id=${leagueId}` : ''}`}
              className="whitespace-nowrap flex-shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50 hover:text-white"
            >
              📅 Calendar
            </Link>
          </div>
        </div>
      </div>

      {leagues.length === 0 && !error && authStatus === 'authenticated' && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">⚖️</p>
          <p className="text-white font-bold">No leagues to govern yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            SportsBoss lists leagues where you coach a dynasty team, commission the
            league, or hold a seat.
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

      {data && selectedFamily === 'cfb' && (
        <Link
          href={`/sportsboss/scouting?league_id=${data.league.id}`}
          className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-rise-red/40 bg-rise-red/10 p-4 active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl">🔍</span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white">Scouting board</p>
              <p className="text-xs text-white/50">
                CFB 27 recruits for coaches — track targets, offers and commits.
              </p>
            </div>
          </div>
          <span className="text-rise-red text-lg">→</span>
        </Link>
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

      {loading && !data && (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </div>
      )}

      {data && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-white/40">
              <span className="text-white/70 font-semibold">
                {data.eligibleCount} eligible voter{data.eligibleCount === 1 ? '' : 's'}
              </span>
              {' · '}
              {data.source === 'dynasty'
                ? 'active dynasty coaches'
                : data.source === 'drivers'
                ? 'driver members'
                : 'no voters yet'}
              {' · '}
              <Link
                href={`/league/${data.league.id}/rules`}
                className="text-rise-red hover:underline"
              >
                Governance packet
              </Link>
            </div>
            {data.viewer.canManage && (
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white"
              >
                {showForm ? 'Cancel' : '+ New motion'}
              </button>
            )}
          </div>

          {showForm && data.viewer.canManage && (
            <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Motion title, e.g. Adopt a two-thirds rule for roster changes"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                maxLength={4000}
                placeholder="What changes, and from when?"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MotionCategory)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-rise-red focus:outline-none"
                >
                  {MOTION_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#111111]">
                      {MOTION_CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
                <select
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value as VoteThreshold)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-rise-red focus:outline-none"
                >
                  {VOTE_THRESHOLDS.map((t) => (
                    <option key={t} value={t} className="bg-[#111111]">
                      {VOTE_THRESHOLD_LABELS[t]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={create}
                  disabled={creating}
                  className="ml-auto rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {creating ? 'Opening…' : 'Open for votes'}
                </button>
              </div>
              <p className="text-[11px] text-white/30">
                Quorum is a majority of eligible voters. Abstentions count toward
                quorum, not toward the threshold.
              </p>
            </div>
          )}

          {data.motions.length === 0 ? (
            <div className="mt-16 flex flex-col items-center gap-3 text-center">
              <p className="text-4xl">🗳️</p>
              <p className="text-white font-bold">No motions yet</p>
              <p className="text-white/30 text-sm max-w-xs">
                {data.viewer.canManage
                  ? 'Open the first motion to change a rule in this league.'
                  : 'A commissioner can open a motion to change a rule in this league.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.motions.map((motion) => {
                const myVote = viewerVoteFor(motion)
                const busy = busyId === motion.id
                const decidedTotal =
                  motion.tally.yes + motion.tally.no + motion.tally.abstain
                const share = (n: number) =>
                  decidedTotal === 0 ? 0 : Math.round((n / decidedTotal) * 100)
                return (
                  <div
                    key={motion.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-white/30 text-[10px] uppercase tracking-widest">
                          {motionNumberLabel(motion.motion_number)} ·{' '}
                          {MOTION_CATEGORY_LABELS[motion.category] ?? motion.category}
                        </p>
                        <p className="text-white font-bold text-sm leading-tight mt-0.5">
                          {motion.title}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${STATUS_STYLE[motion.status]}`}
                      >
                        {MOTION_STATUS_LABELS[motion.status]}
                      </span>
                    </div>

                    {motion.body && (
                      <p className="text-white/50 text-xs mt-2 whitespace-pre-line">
                        {motion.body}
                      </p>
                    )}

                    <div className="mt-3">
                      <div className="flex h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="bg-emerald-400"
                          style={{ width: `${share(motion.tally.yes)}%` }}
                        />
                        <div
                          className="bg-red-400"
                          style={{ width: `${share(motion.tally.no)}%` }}
                        />
                        <div
                          className="bg-white/30"
                          style={{ width: `${share(motion.tally.abstain)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-white/40 mt-2">
                        {motion.summary}
                      </p>
                      <p className="text-[10px] text-white/25 mt-1">
                        {VOTE_THRESHOLD_LABELS[motion.threshold]} · quorum{' '}
                        {motion.tally.quorumRequired} of {motion.tally.eligibleCount}
                        {motion.decided_at
                          ? ` · decided ${formatDate(motion.decided_at)}`
                          : ` · opened ${formatDate(motion.opened_at)}`}
                        {motion.created_by_name ? ` by ${motion.created_by_name}` : ''}
                      </p>
                    </div>

                    {motion.votes.length > 0 && (
                      <p className="text-[10px] text-white/30 mt-2">
                        {motion.votes
                          .slice(0, 12)
                          .map(
                            (v) =>
                              `${v.voter_name ?? 'Voter'}: ${VOTE_CHOICE_LABELS[v.choice]}`
                          )
                          .join(' · ')}
                        {motion.votes.length > 12
                          ? ` · +${motion.votes.length - 12} more`
                          : ''}
                      </p>
                    )}

                    {motion.status === 'open' && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {data.viewer.eligible ? (
                          <>
                            {(['yes', 'no', 'abstain'] as VoteChoice[]).map((choice) => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => vote(motion, choice)}
                                disabled={busy}
                                className={`rounded-full border px-4 py-1.5 text-xs font-bold disabled:opacity-50 ${
                                  myVote === choice
                                    ? VOTE_STYLE[choice]
                                    : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
                                }`}
                              >
                                {VOTE_CHOICE_LABELS[choice]}
                              </button>
                            ))}
                            {myVote && (
                              <span className="text-[10px] text-white/30">
                                Your vote: {VOTE_CHOICE_LABELS[myVote]}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[11px] text-white/30">
                            {data.viewer.voterId
                              ? 'Only active coaches of this league can vote.'
                              : 'Link Discord to vote, or ask a coach to vote in Discord with /motion.'}
                          </span>
                        )}

                        {data.viewer.canManage && (
                          <div className="ml-auto flex gap-2">
                            <button
                              type="button"
                              onClick={() => decide(motion, 'close')}
                              disabled={busy}
                              className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                            >
                              {busy ? 'Working…' : 'Close & count'}
                            </button>
                            <button
                              type="button"
                              onClick={() => decide(motion, 'withdraw')}
                              disabled={busy}
                              className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-white/50 disabled:opacity-50"
                            >
                              Withdraw
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      <div className="mt-10">
        <p className="text-xs text-white/40 uppercase tracking-widest mb-3">
          Modules
        </p>
        <div className="grid grid-cols-2 gap-3">
          {sportsBossModulesFor(selectedFamily).map((module) => {
            const href = module.href
              ? module.leagueScoped && leagueId
                ? `${module.href}?league_id=${leagueId}`
                : module.href
              : null
            return href ? (
              <Link
                key={module.id}
                id={module.id}
                href={href}
                className="scroll-mt-4 rounded-xl border border-rise-red/40 bg-rise-red/10 p-4 flex flex-col gap-2 text-left active:scale-[0.98] transition-transform"
              >
                <span className="text-2xl">{module.icon}</span>
                <p className="text-sm font-semibold text-white">{module.name}</p>
                {module.details && (
                  <p className="text-[11px] text-white/40">{module.details}</p>
                )}
                <span className="text-xs text-rise-red font-medium">{module.status}</span>
              </Link>
            ) : (
              <div
                key={module.id}
                id={module.id}
                className="scroll-mt-4 rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-2"
              >
                <span className="text-2xl">{module.icon}</span>
                <p className="text-sm font-semibold text-white">{module.name}</p>
                {module.details && (
                  <p className="text-[11px] text-white/40">{module.details}</p>
                )}
                <span className="text-xs text-white/30">{module.status}</span>
              </div>
            )
          })}
        </div>
      </div>
    </main>
  )
}

export default function SportsBossPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <SportsBossInner />
    </Suspense>
  )
}
