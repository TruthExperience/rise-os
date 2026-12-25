'use client'

// SportsBoss — Scouting. The CFB 27 recruiting board for coaches: add a
// prospect, track status, stars, priority and notes. The Rise Dynasty bot's
// /scout commands write the same board, so the app and Discord stay in sync.
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { sportFamilyOf } from '@/lib/games/titles'
import {
  PROSPECT_STATUSES,
  PROSPECT_STATUS_LABELS,
  SCOUT_POSITIONS,
  type ProspectStatus,
} from '@/lib/sportsboss/scouting'

interface LeagueOption {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
}

interface Prospect {
  id: string
  name: string
  position: string
  recruit_class: string | null
  stars: number | null
  height: string | null
  weight: number | null
  hometown: string | null
  state: string | null
  status: ProspectStatus
  priority: number | null
  notes: string | null
  team_id: string | null
  team_name: string | null
  created_by_name: string | null
  created_at: string
  updated_at: string
}

interface ScoutingData {
  league: { id: string; name: string; sport: string | null; label: string; emoji: string }
  dynasty: { id: string; name: string } | null
  canManage: boolean
  canEdit: boolean
  viewer_team: { id: string; name: string } | null
  prospects: Prospect[]
  counts: Record<ProspectStatus, number>
}

const STATUS_STYLE: Record<ProspectStatus, string> = {
  target: 'bg-white/5 text-white/50',
  offered: 'bg-yellow-500/15 text-yellow-300',
  committed: 'bg-emerald-500/15 text-emerald-300',
  signed: 'bg-sky-500/15 text-sky-300',
  dropped: 'bg-red-500/15 text-red-300',
}

const EMPTY_FORM = {
  name: '',
  position: '',
  recruit_class: '',
  stars: '',
  height: '',
  weight: '',
  hometown: '',
  state: '',
  status: 'target' as ProspectStatus,
  priority: '',
  notes: '',
}

function starsLabel(stars: number | null) {
  if (!stars) return ''
  return '★'.repeat(stars) + '☆'.repeat(5 - stars)
}

function ScoutingInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status: authStatus } = useSession()

  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [data, setData] = useState<ScoutingData | null>(null)
  const [loading, setLoading] = useState(false)
  const [leaguesLoaded, setLeaguesLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | ProspectStatus>('all')
  const [positionFilter, setPositionFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/scouting')
  }, [authStatus, router])

  useEffect(() => {
    if (authStatus !== 'authenticated') return
    let cancelled = false
    fetch('/api/sportsboss/leagues', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { leagues: [] }))
      .then((json) => {
        if (cancelled) return
        const list: LeagueOption[] = (json?.leagues ?? []).filter(
          (l: LeagueOption) => sportFamilyOf(l.sport) === 'cfb'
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
      const res = await fetch(`/api/sportsboss/scouting?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setData(null)
        setError(json?.error ?? 'Could not load the scouting board')
        return
      }
      setData(json as ScoutingData)
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    load()
  }, [load])

  const positions = useMemo(() => {
    const seen = new Set<string>()
    data?.prospects.forEach((p) => seen.add(p.position))
    return Array.from(seen).sort()
  }, [data])

  const visible = useMemo(() => {
    if (!data) return []
    return data.prospects.filter(
      (p) =>
        (statusFilter === 'all' || p.status === statusFilter) &&
        (positionFilter === 'all' || p.position === positionFilter)
    )
  }, [data, statusFilter, positionFilter])

  function startEdit(prospect: Prospect) {
    setEditingId(prospect.id)
    setShowForm(true)
    setActionError(null)
    setForm({
      name: prospect.name,
      position: prospect.position,
      recruit_class: prospect.recruit_class ?? '',
      stars: prospect.stars ? String(prospect.stars) : '',
      height: prospect.height ?? '',
      weight: prospect.weight ? String(prospect.weight) : '',
      hometown: prospect.hometown ?? '',
      state: prospect.state ?? '',
      status: prospect.status,
      priority: prospect.priority ? String(prospect.priority) : '',
      notes: prospect.notes ?? '',
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  async function saveProspect() {
    if (!data || !leagueId) return
    if (form.name.trim().length < 2 || form.position.trim() === '') {
      setActionError('Enter the prospect name and position.')
      return
    }
    setBusy(true)
    setActionError(null)
    const payload = {
      name: form.name,
      position: form.position,
      recruit_class: form.recruit_class,
      stars: form.stars === '' ? null : Number(form.stars),
      height: form.height,
      weight: form.weight === '' ? null : Number(form.weight),
      hometown: form.hometown,
      state: form.state,
      status: form.status,
      priority: form.priority === '' ? null : Number(form.priority),
      notes: form.notes,
    }
    try {
      const res = editingId
        ? await fetch(`/api/sportsboss/scouting/${editingId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/sportsboss/scouting', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ league_id: leagueId, ...payload }),
          })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not save the prospect')
        return
      }
      resetForm()
      setShowForm(false)
      await load()
    } catch {
      setActionError('Network error — try again')
    } finally {
      setBusy(false)
    }
  }

  async function removeProspect(prospect: Prospect) {
    if (!window.confirm(`Remove ${prospect.name} from the scouting board?`)) return
    setBusy(true)
    setActionError(null)
    try {
      const res = await fetch(`/api/sportsboss/scouting/${prospect.id}`, { method: 'DELETE' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(json?.error ?? 'Could not remove the prospect')
        return
      }
      if (editingId === prospect.id) {
        resetForm()
        setShowForm(false)
      }
      await load()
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

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <Link href="/sportsboss" className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← SportsBoss
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Scout<span className="text-rise-red">ing</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          CFB 27 recruiting board
        </p>
      </div>

      {leagues.length === 0 && !error && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">🔍</p>
          <p className="text-white font-bold">No CFB 27 leagues yet</p>
          <p className="text-white/30 text-sm max-w-xs">
            Scouting is the recruiting board for College Football 27 leagues.
          </p>
        </div>
      )}

      {leagues.length > 0 && (
        <div className="mb-6">
          <label className="text-white/30 text-[10px] uppercase tracking-widest">League</label>
          <select
            value={leagueId}
            onChange={(e) => {
              setLeagueId(e.target.value)
              setEditingId(null)
              setShowForm(false)
              resetForm()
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

      {!loading && data && (
        <>
          <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-white font-bold text-sm">{data.league.name}</p>
                <p className="text-white/40 text-xs mt-1">
                  {data.prospects.length} prospect{data.prospects.length === 1 ? '' : 's'}
                  {' · '}
                  {data.counts.committed + data.counts.signed} committed
                  {data.viewer_team && ` · you coach ${data.viewer_team.name}`}
                </p>
              </div>
              {data.canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    if (showForm) {
                      resetForm()
                      setShowForm(false)
                    } else {
                      resetForm()
                      setShowForm(true)
                    }
                  }}
                  className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white flex-shrink-0"
                >
                  {showForm ? 'Cancel' : '+ Add prospect'}
                </button>
              )}
            </div>

            {!data.canEdit && (
              <p className="text-[11px] text-white/30 mt-2">
                Only a league governor or an active coach of this dynasty can change the board.
              </p>
            )}

            {showForm && data.canEdit && (
              <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4">
                <p className="text-[10px] text-white/30 uppercase tracking-widest">
                  {editingId ? 'Edit prospect' : 'New prospect'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    maxLength={60}
                    placeholder="Prospect name"
                    className="flex-1 min-w-[150px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <input
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value.toUpperCase() })}
                    maxLength={8}
                    list="scout-positions"
                    placeholder="Pos (QB)"
                    className="w-24 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <datalist id="scout-positions">
                    {SCOUT_POSITIONS.map((pos) => (
                      <option key={pos} value={pos} />
                    ))}
                  </datalist>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.recruit_class}
                    onChange={(e) => setForm({ ...form, recruit_class: e.target.value })}
                    maxLength={12}
                    placeholder="Class (2028)"
                    className="w-28 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ProspectStatus })
                    }
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-rise-red focus:outline-none"
                  >
                    {PROSPECT_STATUSES.map((status) => (
                      <option key={status} value={status} className="bg-[#111111]">
                        {PROSPECT_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.stars}
                    onChange={(e) => setForm({ ...form, stars: e.target.value })}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-rise-red focus:outline-none"
                  >
                    <option value="" className="bg-[#111111]">
                      No stars
                    </option>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={String(n)} className="bg-[#111111]">
                        {n} star{n === 1 ? '' : 's'}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-rise-red focus:outline-none"
                  >
                    <option value="" className="bg-[#111111]">
                      No priority
                    </option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={String(n)} className="bg-[#111111]">
                        Priority {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.height}
                    onChange={(e) => setForm({ ...form, height: e.target.value })}
                    maxLength={12}
                    placeholder="Height (6'2&quot;)"
                    className="w-32 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <input
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    inputMode="numeric"
                    placeholder="Weight (lbs)"
                    className="w-32 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <input
                    value={form.hometown}
                    onChange={(e) => setForm({ ...form, hometown: e.target.value })}
                    maxLength={60}
                    placeholder="Hometown"
                    className="flex-1 min-w-[140px] rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                  <input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                    maxLength={20}
                    placeholder="State"
                    className="w-24 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                  />
                </div>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  maxLength={1000}
                  rows={3}
                  placeholder="Scouting notes — strengths, offer plan, visit date"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={saveProspect}
                    disabled={busy}
                    className="rounded-full bg-rise-red px-4 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add prospect'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                statusFilter === 'all'
                  ? 'bg-rise-red/20 border-rise-red/50 text-white'
                  : 'bg-white/5 border-white/10 text-white/40'
              }`}
            >
              All ({data.prospects.length})
            </button>
            {PROSPECT_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                  statusFilter === status
                    ? 'bg-rise-red/20 border-rise-red/50 text-white'
                    : 'bg-white/5 border-white/10 text-white/40'
                }`}
              >
                {PROSPECT_STATUS_LABELS[status]} ({data.counts[status] ?? 0})
              </button>
            ))}
            {positions.length > 0 && (
              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="ml-auto rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/60 focus:outline-none"
              >
                <option value="all" className="bg-[#111111]">
                  All positions
                </option>
                {positions.map((pos) => (
                  <option key={pos} value={pos} className="bg-[#111111]">
                    {pos}
                  </option>
                ))}
              </select>
            )}
          </div>

          {data.prospects.length === 0 && (
            <div className="mt-12 flex flex-col items-center gap-3 text-center">
              <p className="text-4xl">🔍</p>
              <p className="text-white font-bold">No prospects on the board</p>
              <p className="text-white/30 text-sm max-w-xs">
                {data.canEdit
                  ? 'Add the first recruit, or use /scout add in Discord.'
                  : 'A coach or governor can add recruits from the app or with /scout add in Discord.'}
              </p>
            </div>
          )}

          {data.prospects.length > 0 && visible.length === 0 && (
            <p className="text-center text-white/30 text-sm mt-8">
              No prospects match this filter.
            </p>
          )}

          <div className="flex flex-col gap-3">
            {visible.map((prospect) => (
              <div
                key={prospect.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-white font-bold text-sm truncate">
                      {prospect.name}
                      <span className="ml-2 text-white/40 text-xs font-semibold">
                        {prospect.position}
                      </span>
                    </p>
                    <p className="text-white/40 text-xs mt-0.5">
                      {[
                        prospect.recruit_class,
                        prospect.height,
                        prospect.weight ? `${prospect.weight} lbs` : null,
                        prospect.hometown,
                        prospect.state,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${STATUS_STYLE[prospect.status]}`}
                  >
                    {PROSPECT_STATUS_LABELS[prospect.status]}
                  </span>
                </div>

                {(prospect.stars || prospect.priority) && (
                  <p className="text-xs mt-2">
                    {prospect.stars && (
                      <span className="text-yellow-300 tracking-wide">
                        {starsLabel(prospect.stars)}
                      </span>
                    )}
                    {prospect.priority && (
                      <span className="text-white/40 ml-2">Priority {prospect.priority}</span>
                    )}
                  </p>
                )}

                {prospect.notes && (
                  <p className="text-white/60 text-xs mt-2 whitespace-pre-wrap break-words">
                    {prospect.notes}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] text-white/25">
                    {prospect.team_name
                      ? `Board: ${prospect.team_name}`
                      : prospect.created_by_name
                        ? `Added by ${prospect.created_by_name}`
                        : ''}
                  </p>
                  {data.canEdit && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(prospect)}
                        disabled={busy}
                        className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-white/60 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProspect(prospect)}
                        disabled={busy}
                        className="rounded-full border border-rise-red/30 px-3 py-1 text-[11px] text-rise-red disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default function SportsBossScoutingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </main>
      }
    >
      <ScoutingInner />
    </Suspense>
  )
}
