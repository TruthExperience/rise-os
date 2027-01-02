'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

// ─── Types ────────────────────────────────────────────────────────────────

type FmSetupParamKey = 'front_wing_angle' | 'rear_wing_angle' | 'anti_roll_bar' | 'tyre_camber' | 'toe_out'
type FmBiasKey = 'oversteer' | 'braking' | 'cornering' | 'traction' | 'straights'
// Matches the in-game feedback categories exactly — F1 Manager only ever
// shows Optimal/Great/Good/Bad after a practice run. "Bad+"/"Bad-" aren't
// real in-game options and the engine no longer narrows on them (see
// fm-setup-engine.ts) — keeping them here would silently no-op.
type FmFeedbackValue = 'optimal' | 'great' | 'good' | 'bad' | 'unknown'

interface Track {
  id: string
  name: string
  slug: string
  country: string | null
}

interface ParamDef {
  param_key: FmSetupParamKey
  label: string
  characteristic: string
  min_value: number
  max_value: number
  step: number
  unit: string
  value_format: string
  display_order: number
}

interface CalculateResponse {
  session_id: string
  iteration_count: number
  lowest_rule_break: number
  possible_setups: number
  best_setup: Record<FmSetupParamKey, number> | null
  candidates: { setup: Record<FmSetupParamKey, number>; diff: number }[]
  broken_feedback?: { bias: FmBiasKey; value: number; feedback: FmFeedbackValue }[]
  next_feedback?: { bias: FmBiasKey; uncertainty: number; unrated: boolean } | null
  // Set when this call built a wet starting preset for a track with no wet setup yet.
  start_note?: string | null
  // Set when the starting setup used a known driver's preference.
  driver_preference_note?: string | null
  // Set when the starting setup used optimal setups or past ratings at similar tracks.
  similar_track_note?: string | null
  current_feedback: Record<FmBiasKey, { value: number; feedback: FmFeedbackValue }[]>
}

interface HistoryIteration {
  iteration_number: number
  feedback: Record<FmBiasKey, FmFeedbackValue> | Record<string, unknown>
  applied_deltas: Record<string, number> | null
  created_at: string
}

interface HistoryResponse {
  session_id: string
  marked_optimal_at: string | null
  iterations: HistoryIteration[]
}

const FM_BIAS_ORDER: FmBiasKey[] = ['oversteer', 'braking', 'cornering', 'traction', 'straights']
const FEEDBACK_OPTIONS: FmFeedbackValue[] = ['optimal', 'great', 'good', 'bad']

// Driver slots: 1-2 are the two main drivers, 3-12 are up to ten affiliates.
const MAIN_DRIVER_SLOTS = 2
const AFFILIATE_SLOTS = 10
const TOTAL_DRIVER_SLOTS = MAIN_DRIVER_SLOTS + AFFILIATE_SLOTS

function driverSlotLabel(slot: number): string {
  return slot <= MAIN_DRIVER_SLOTS ? `Driver ${slot}` : `Affiliate ${slot - MAIN_DRIVER_SLOTS}`
}

const FEEDBACK_LABELS: Record<FmFeedbackValue, string> = {
  optimal: 'Optimal',
  great: 'Great',
  good: 'Good',
  bad: 'Bad',
  unknown: 'Unknown',
}

const BIAS_LABELS: Record<FmBiasKey, string> = {
  oversteer: 'Oversteer',
  braking: 'Braking',
  cornering: 'Cornering',
  traction: 'Traction',
  straights: 'Straights',
}

// Rounds away JS floating-point drift (e.g. 3.1500000000000004) that appears
// when a slider's step (like 0.05) is repeatedly added via Number(e.target.value).
function roundToStep(v: number, step: number) {
  const decimals = (step.toString().split('.')[1] || '').length
  return Number(v.toFixed(decimals))
}

// Tyre camber is stored as its size on the slider grid (2.7 to 3.5).
// The game shows it as a negative number, so flip the sign for display.
function isNegativeCamber(p: ParamDef) {
  return p.param_key === 'tyre_camber'
}

function formatValue(v: number, p: ParamDef) {
  const rounded = roundToStep(v, p.step)
  // Anti-Roll is stored as the rear share (1-9), the same scale the setup
  // engine uses. The game shows front:rear, so the ratio is (10 - value):value.
  if (p.value_format === 'ratio_out_of_10') return `${10 - rounded}:${rounded}`
  if (isNegativeCamber(p)) return `-${Math.abs(rounded)}${p.unit}`
  return `${rounded}${p.unit}`
}

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Signed difference between driver B and driver A for one slider, in the
// slider's own units. '—' when both drivers have the same value.
function signedDiffText(a: number, b: number, p: ParamDef) {
  // Camber shows as negative, so a larger stored size is a smaller shown value.
  const d = roundToStep(isNegativeCamber(p) ? a - b : b - a, p.step)
  if (d === 0) return '—'
  const decimals = (p.step.toString().split('.')[1] || '').length
  const sign = d > 0 ? '+' : ''
  if (p.value_format === 'ratio_out_of_10') return `${sign}${d.toFixed(decimals)}`
  return `${sign}${d.toFixed(decimals)}${p.unit}`
}

// Small copy button for a lane's setup text, with a short 'Copied' state.
function CopySetupButton({ text, className = '' }: { text: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.top = '0'
        area.style.left = '0'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(area)
        if (!ok) throw new Error('Copy command failed')
      }
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`rounded-xl border px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition ${
        state === 'copied'
          ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300'
          : state === 'failed'
            ? 'border-red-400/40 bg-red-400/10 text-red-300'
            : 'border-white/10 bg-white/5 text-white/70 hover:border-white/25 hover:text-white'
      } ${className}`}
    >
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}
    </button>
  )
}

// ─── Per-driver lane state ──────────────────────────────────────────────

interface LaneState {
  slot: number
  driverName: string
  started: boolean
  calculating: boolean
  error: string
  result: CalculateResponse | null
  currentValues: Record<FmSetupParamKey, number> | null
  feedbackSelections: Partial<Record<FmBiasKey, FmFeedbackValue>>
  expanded: boolean
  // History panel
  historyOpen: boolean
  historyLoading: boolean
  historyError: string
  history: HistoryResponse | null
  // Mark-as-optimal
  markingOptimal: boolean
  markOptimalError: string
  // Reset feedback
  resetting: boolean
  resetError: string
}

function emptyLane(slot: number): LaneState {
  return {
    slot,
    driverName: '',
    started: false,
    calculating: false,
    error: '',
    result: null,
    currentValues: null,
    feedbackSelections: {},
    expanded: true,
    historyOpen: false,
    historyLoading: false,
    historyError: '',
    history: null,
    markingOptimal: false,
    markOptimalError: '',
    resetting: false,
    resetError: '',
  }
}

// Track deep links. The page can be opened as:
//   /pitboss/fm-setups?track=<slug>
//   /pitboss/fm-setups/<slug>
//   /api/pitboss/fm/setups/<slug>   (legacy location, kept as an alias)
// Read straight from the URL (no useSearchParams) so the page doesn't need a
// Suspense boundary just for this.
function trackSlugFromUrl(): string | null {
  if (typeof window === 'undefined') return null
  const fromQuery = new URLSearchParams(window.location.search).get('track')
  if (fromQuery) return fromQuery
  const match = window.location.pathname.match(
    /^\/(?:pitboss\/fm-setups|api\/pitboss\/fm\/setups)\/([^/]+)\/?$/
  )
  return match ? decodeURIComponent(match[1]) : null
}

export default function FmSetupsPage() {
  // Self-contained Supabase Auth check rather than next-auth/react's
  // useSession() (always empty — the app's real login flow at
  // src/app/login/page.tsx signs in via Supabase Auth, never next-auth,
  // so that session is permanently unpopulated) or the compat module's
  // useSession() from @/lib/compat/next-auth-react (structurally correct,
  // but its SessionProvider is never mounted anywhere in the tree —
  // layout.tsx wraps the app in the real next-auth SessionProvider
  // instead — so components using it, e.g. CertPageClient.tsx, are stuck
  // reading the context's default {status:"loading"} forever). This is
  // only used to gate the page UI; the API routes underneath independently
  // verify identity server-side via getAuthedDriver(), so a stale client
  // check here can't grant access to anything real.
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading')
  const router = useRouter()

  const [loadingMeta, setLoadingMeta] = useState(true)
  const [metaError, setMetaError] = useState('')
  const [tracks, setTracks] = useState<Track[]>([])
  const [params, setParams] = useState<ParamDef[]>([])
  const [drivers, setDrivers] = useState<string[]>([])

  // Shared session config — both drivers are setting up for the same event
  const [circuitId, setCircuitId] = useState('')
  const [conditions, setConditions] = useState<'dry' | 'wet'>('dry')
  const [sessionStarted, setSessionStarted] = useState(false)

  // Config slots for the two main drivers plus ten affiliates. On Start
  // Session only the slots with a driver name become active lanes.
  const [lanes, setLanes] = useState<LaneState[]>(() =>
    Array.from({ length: TOTAL_DRIVER_SLOTS }, (_, i) => emptyLane(i + 1)),
  )
  const [startError, setStartError] = useState('')
  // Side-by-side compare of the first two active drivers' recommended setups.
  const [compareOpen, setCompareOpen] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let mounted = true

    async function checkAuth() {
      const { data, error } = await supabase.auth.getClaims()
      if (!mounted) return
      setAuthStatus(error || !data?.claims?.sub ? 'unauthenticated' : 'authenticated')
    }
    checkAuth()

    const { data: listener } = supabase.auth.onAuthStateChange(() => checkAuth())
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login')
  }, [authStatus, router])

  useEffect(() => {
    loadMeta()
  }, [])

  async function loadMeta() {
    setLoadingMeta(true)
    try {
      const res = await fetch('/api/pitboss/fm/setups/meta')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load setup data')
      setTracks(data.tracks ?? [])
      setParams(data.params ?? [])
      setDrivers(data.drivers ?? [])
      // Preselect the track named in the URL, if it matches a known slug.
      const wanted = trackSlugFromUrl()
      if (wanted) {
        const match = (data.tracks ?? []).find((t: Track) => t.slug === wanted)
        if (match) setCircuitId(match.id)
      }
    } catch (err: any) {
      setMetaError(err.message)
    } finally {
      setLoadingMeta(false)
    }
  }

  function updateLane(idx: number, patch: Partial<LaneState>) {
    setLanes((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], ...patch }
      return next
    })
  }

  async function runCalculate(idx: number, body: Record<string, any>, laneArg?: LaneState) {
    // laneArg lets handleStartSession pass a lane whose index in the active
    // lanes array differs from its index in the pre-start config array.
    const lane = laneArg ?? lanes[idx]
    updateLane(idx, { calculating: true, error: '' })
    try {
      const res = await fetch('/api/pitboss/fm/setups/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circuit_id: circuitId,
          conditions,
          driver_slot: lane.slot,
          driver_slot_name: lane.driverName || null,
          ...body,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Calculation failed')

      let rounded: Record<FmSetupParamKey, number> | null = null
      if (data.best_setup) {
        rounded = Object.fromEntries(
          params.map((p) => [p.param_key, roundToStep(data.best_setup[p.param_key], p.step)])
        ) as Record<FmSetupParamKey, number>
      }
      updateLane(idx, {
        result: data,
        currentValues: rounded,
        feedbackSelections: {},
        // A new calculation supersedes whatever history/optimal state was
        // showing for the previous session on this lane.
        history: null,
        historyOpen: false,
        markOptimalError: '',
      })
      return data as CalculateResponse
    } catch (err: any) {
      updateLane(idx, { error: err.message })
      return null
    } finally {
      updateLane(idx, { calculating: false })
    }
  }

  async function handleStartSession() {
    if (!circuitId) {
      setStartError('Select a track first')
      return
    }
    // Only drivers whose name was filled out get a setup and show on screen.
    const active = lanes.filter((lane) => lane.driverName.trim().length > 0)
    if (active.length === 0) {
      setStartError('Enter at least one driver name to start a session')
      return
    }
    setStartError('')
    setSessionStarted(true)
    setLanes(active.map((lane) => ({ ...lane, started: true, error: '' })))
    await Promise.all(active.map((lane, i) => runCalculate(i, {}, { ...lane, started: true })))
  }

  async function handleSubmitFeedback(idx: number) {
    const lane = lanes[idx]
    if (!lane.currentValues) return
    const newFeedback = Object.fromEntries(
      Object.entries(lane.feedbackSelections).filter(([, v]) => !!v)
    )
    if (Object.keys(newFeedback).length === 0) {
      updateLane(idx, { error: 'Select at least one feedback rating before submitting' })
      return
    }
    await runCalculate(idx, { current_values: lane.currentValues, new_feedback: newFeedback })
  }

  function updateCurrentValue(idx: number, key: FmSetupParamKey, value: number) {
    const paramDef = params.find((p) => p.param_key === key)
    const clean = paramDef ? roundToStep(value, paramDef.step) : value
    const lane = lanes[idx]
    updateLane(idx, {
      currentValues: { ...(lane.currentValues ?? ({} as Record<FmSetupParamKey, number>)), [key]: clean },
    })
  }

  function resetSession() {
    setSessionStarted(false)
    setStartError('')
    setLanes(Array.from({ length: TOTAL_DRIVER_SLOTS }, (_, i) => emptyLane(i + 1)))
    setCompareOpen(true)
  }

  // ── Copy / download a lane's setup ─────────────────────────────────────

  function laneSetupText(lane: LaneState): string {
    const values = lane.result?.best_setup ?? lane.currentValues
    if (!values) return ''
    const driver = lane.driverName.trim() || `Driver ${lane.slot}`
    const trackName = tracks.find((t) => t.id === circuitId)?.name ?? 'Track'
    const lines = [`FM Setup — ${trackName} · ${conditions} · ${driver}`]
    for (const p of params) {
      lines.push(`${p.label}: ${formatValue(values[p.param_key], p)}`)
    }
    return lines.join('\n')
  }

  function downloadLaneSetup(lane: LaneState) {
    const text = laneSetupText(lane)
    if (!text) return
    const slug = (s: string) =>
      s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'setup'
    const driver = slug(lane.driverName.trim() || `driver-${lane.slot}`)
    const track = slug(tracks.find((t) => t.id === circuitId)?.name ?? 'track')
    const blob = new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fm-setup-${driver}-${track}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // ── History panel ──────────────────────────────────────────────────────

  async function toggleHistory(idx: number) {
    const lane = lanes[idx]
    if (!lane.result) return

    // Collapsing just hides it — don't refetch on every reopen unless stale.
    if (lane.historyOpen) {
      updateLane(idx, { historyOpen: false })
      return
    }

    updateLane(idx, { historyOpen: true, historyLoading: true, historyError: '' })
    try {
      const qs = new URLSearchParams({
        session_id: lane.result.session_id,
      })
      const res = await fetch(`/api/pitboss/fm/setups/history?${qs.toString()}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load history')
      updateLane(idx, { history: data })
    } catch (err: any) {
      updateLane(idx, { historyError: err.message })
    } finally {
      updateLane(idx, { historyLoading: false })
    }
  }

  // ── Mark as optimal ────────────────────────────────────────────────────
  // `valuesOverride` lets this be called two ways:
  //  - from the Recommended Setup panel, with no override → confirms
  //    lane.result.best_setup (the algorithm's recommendation)
  //  - from the Report Back sliders, passing lane.currentValues → confirms
  //    whatever the driver has actually dialed in, which may have drifted
  //    from the recommendation after manual tweaks
  // Either way this hits the same mark-optimal endpoint, which merges
  // partial values onto the session's current setup server-side.
  async function handleMarkOptimal(idx: number, valuesOverride?: Record<FmSetupParamKey, number>) {
    const lane = lanes[idx]
    const valuesToConfirm = valuesOverride ?? lane.result?.best_setup
    if (!lane.result || !valuesToConfirm) return

    const confirmed = window.confirm(
      'Confirm this setup worked in-game? This promotes it to the verified setup for this track and conditions, overriding any previous best.'
    )
    if (!confirmed) return

    updateLane(idx, { markingOptimal: true, markOptimalError: '' })
    try {
      const res = await fetch('/api/pitboss/fm/setups/mark-optimal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: lane.result.session_id,
          setup_values: valuesToConfirm,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to mark setup as optimal')

      // Reflect the confirmation immediately without a full refetch —
      // if the history panel is open, its own state gets the same stamp.
      // Also sync currentValues to whatever the server actually confirmed
      // (it merges onto session.current_values, so this keeps the sliders
      // showing exactly what's now marked optimal).
      setLanes((prev) => {
        const next = [...prev]
        const prevLane = next[idx]
        next[idx] = {
          ...prevLane,
          currentValues: data.setup_values ?? valuesToConfirm,
          history: prevLane.history
            ? { ...prevLane.history, marked_optimal_at: new Date().toISOString() }
            : {
                session_id: prevLane.result!.session_id,
                marked_optimal_at: new Date().toISOString(),
                iterations: [],
              },
        }
        return next
      })
    } catch (err: any) {
      updateLane(idx, { markOptimalError: err.message })
    } finally {
      updateLane(idx, { markingOptimal: false })
    }
  }

  // ── Reset feedback ─────────────────────────────────────────────────────
  // Clears this lane's session feedback history and iteration count via the
  // /calculate route's `action: "reset"` branch. Does NOT touch
  // currentValues (the driver's slider position stays put) and does NOT
  // re-run the solver — the Recommended Setup panel keeps showing whatever
  // it last showed until the driver submits new feedback. This is
  // deliberately a "forget what I've told the search" action, not
  // "start the whole session over" (that's what the top-level "Change"
  // button / resetSession() does).
  async function handleResetFeedback(idx: number) {
    const lane = lanes[idx]
    if (!lane.result) return

    const confirmed = window.confirm(
      'Clear all feedback given this session for this driver? This cannot be undone — the solver will treat this setup as having no prior ratings.'
    )
    if (!confirmed) return

    updateLane(idx, { resetting: true, resetError: '' })
    try {
      const res = await fetch('/api/pitboss/fm/setups/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circuit_id: circuitId,
          conditions,
          driver_slot: lane.slot,
          driver_slot_name: lane.driverName || null,
          action: 'reset',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to reset feedback')

      updateLane(idx, {
        result: lane.result
          ? {
              ...lane.result,
              iteration_count: data.iteration_count,
              current_feedback: data.current_feedback,
            }
          : lane.result,
        history: null,
        historyOpen: false,
      })
    } catch (err: any) {
      updateLane(idx, { resetError: err.message })
    } finally {
      updateLane(idx, { resetting: false })
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (authStatus === 'loading' || loadingMeta) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <button onClick={() => router.back()} className="text-white/40 text-sm mb-4 block">← Back</button>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">FM Setup Generator</h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          F1 Manager setup solver · both drivers
        </p>
      </div>

      {metaError && (
        <div className="bg-red-400/10 border border-red-400/30 rounded-xl px-4 py-3 mb-4">
          <p className="text-red-400 text-sm">{metaError}</p>
        </div>
      )}

      {/* ── Shared session config ──────────────────────────────────────── */}
      {!sessionStarted && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Track</p>
            <select
              value={circuitId}
              onChange={(e) => setCircuitId(e.target.value)}
              className="w-full bg-white/5 text-white text-sm px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-rise-red"
            >
              <option value="">Select a track…</option>
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}{t.country ? ` (${t.country})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Conditions</p>
            <div className="flex gap-2">
              {(['dry', 'wet'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setConditions(c)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold uppercase tracking-widest ${
                    conditions === c ? 'bg-rise-red text-white' : 'bg-white/5 text-white/40 border border-white/10'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Main Drivers</p>
            <div className="grid grid-cols-2 gap-3">
              {lanes.slice(0, MAIN_DRIVER_SLOTS).map((lane, idx) => (
                <div key={lane.slot}>
                  <p className="text-white/40 text-xs uppercase tracking-widest mb-2">
                    Driver {lane.slot} Name (optional)
                  </p>
                  <input
                    value={lane.driverName}
                    onChange={(e) => updateLane(idx, { driverName: e.target.value })}
                    list="fm-driver-names"
                    autoComplete="off"
                    placeholder="Select or type driver name"
                    className="w-full bg-white/5 text-white text-sm px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-rise-red placeholder-white/20"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-white/40 text-xs uppercase tracking-widest mb-2">
              Affiliates (up to {AFFILIATE_SLOTS})
            </p>
            <div className="grid grid-cols-2 gap-3">
              {lanes.slice(MAIN_DRIVER_SLOTS).map((lane, affIdx) => (
                <div key={lane.slot}>
                  <p className="text-white/40 text-xs uppercase tracking-widest mb-2">
                    Affiliate {affIdx + 1} Name (optional)
                  </p>
                  <input
                    value={lane.driverName}
                    onChange={(e) =>
                      updateLane(MAIN_DRIVER_SLOTS + affIdx, { driverName: e.target.value })
                    }
                    list="fm-driver-names"
                    autoComplete="off"
                    placeholder="Select or type driver name"
                    className="w-full bg-white/5 text-white text-sm px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-rise-red placeholder-white/20"
                  />
                </div>
              ))}
            </div>
          </div>
          <datalist id="fm-driver-names">
            {drivers.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>

          {startError && <p className="text-red-400 text-xs">{startError}</p>}

          <button
            onClick={handleStartSession}
            disabled={!circuitId}
            className="w-full bg-rise-red disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm"
          >
            Start Session
          </button>
        </div>
      )}

      {/* ── Two parallel driver lanes ──────────────────────────────────── */}
      {sessionStarted && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white font-bold text-sm">
                {tracks.find((t) => t.id === circuitId)?.name} · {conditions}
              </p>
              <button onClick={resetSession} className="text-white/30 text-xs underline">
                Change
              </button>
            </div>
          </div>

          {/* ── Side-by-side compare of the two drivers' setups ─────────── */}
          {(() => {
            if (lanes.length < 2) return null
            const setupA = lanes[0].result?.best_setup
            const setupB = lanes[1].result?.best_setup
            if (!setupA || !setupB) return null
            const nameA = lanes[0].driverName.trim() || driverSlotLabel(lanes[0].slot)
            const nameB = lanes[1].driverName.trim() || driverSlotLabel(lanes[1].slot)
            const rows = params
              .map((p) => {
                const a = setupA[p.param_key]
                const b = setupB[p.param_key]
                return { p, a, b, diff: roundToStep(b - a, p.step) }
              })
              // Differing sliders first; equal sliders keep the game's order.
              .sort((x, y) => Number(y.diff !== 0) - Number(x.diff !== 0))
            const diffCount = rows.filter((r) => r.diff !== 0).length
            return (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <button
                  onClick={() => setCompareOpen((v) => !v)}
                  className="w-full flex items-center justify-between"
                >
                  <div className="text-left">
                    <p className="text-white font-bold text-sm">Compare setups</p>
                    <p className="text-white/40 text-[11px] mt-0.5">
                      {diffCount === 0
                        ? 'Both drivers have the same values.'
                        : `${diffCount} slider${diffCount === 1 ? '' : 's'} differ${diffCount === 1 ? 's' : ''} between drivers.`}
                    </p>
                  </div>
                  <span className={`text-white/40 text-xs transition-transform ${compareOpen ? 'rotate-180' : ''}`}>
                    ▾
                  </span>
                </button>

                {compareOpen && (
                  <table className="w-full mt-3 text-xs">
                    <thead>
                      <tr className="text-white/40 uppercase tracking-widest text-[10px]">
                        <th className="text-left pb-2 font-medium">Slider</th>
                        <th className="text-right pb-2 font-medium max-w-[90px] truncate">{nameA}</th>
                        <th className="text-right pb-2 font-medium max-w-[90px] truncate">{nameB}</th>
                        <th className="text-right pb-2 font-medium">Diff (B − A)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {rows.map(({ p, a, b, diff }) => (
                        <tr key={p.param_key} className={diff !== 0 ? 'bg-rise-red/10' : ''}>
                          <td className="py-2 text-white/60">{p.label}</td>
                          <td className="py-2 text-right text-white font-mono">{formatValue(a, p)}</td>
                          <td className="py-2 text-right text-white font-mono">{formatValue(b, p)}</td>
                          <td
                            className={`py-2 text-right font-mono font-bold ${
                              diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-white/30'
                            }`}
                          >
                            {signedDiffText(a, b, p)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )
          })()}

          <div className="grid grid-cols-1 gap-4">
            {lanes.map((lane, idx) => {
              const isMarkedOptimal = !!lane.history?.marked_optimal_at
              return (
                <div key={lane.slot} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
                  <button
                    onClick={() => updateLane(idx, { expanded: !lane.expanded })}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="text-left">
                      <p className="text-white font-bold text-sm">
                        {driverSlotLabel(lane.slot)}{lane.driverName ? ` · ${lane.driverName}` : ''}
                      </p>
                      {!lane.expanded && lane.result?.best_setup && (
                        <p className="text-white/40 text-[11px] mt-0.5">
                          FW {formatValue(lane.result.best_setup.front_wing_angle, params.find((p) => p.param_key === 'front_wing_angle')!)}
                          {' · '}
                          RW {formatValue(lane.result.best_setup.rear_wing_angle, params.find((p) => p.param_key === 'rear_wing_angle')!)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {lane.result && (
                        <p className="text-white/30 text-[11px]">
                          Iter {lane.result.iteration_count} · {lane.result.possible_setups} match
                          {lane.result.lowest_rule_break > 0 ? ` (${lane.result.lowest_rule_break} break${lane.result.lowest_rule_break === 1 ? '' : 's'})` : ''}
                        </p>
                      )}
                      <span className={`text-white/40 text-xs transition-transform ${lane.expanded ? 'rotate-180' : ''}`}>
                        ▾
                      </span>
                    </div>
                  </button>

                  {lane.expanded && lane.error && (
                    <div className="bg-red-400/10 border border-red-400/30 rounded-xl px-4 py-3">
                      <p className="text-red-400 text-sm">{lane.error}</p>
                    </div>
                  )}

                  {lane.expanded && lane.result?.best_setup && (
                    <div className="rounded-2xl border border-rise-red/30 bg-rise-red/5 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-white/40 text-xs uppercase tracking-widest">Recommended Setup</p>
                        {isMarkedOptimal ? (
                          <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                            ✓ Confirmed Optimal
                          </span>
                        ) : (
                          <button
                            onClick={() => handleMarkOptimal(idx)}
                            disabled={lane.markingOptimal}
                            className="text-[11px] font-bold uppercase tracking-wide text-rise-red disabled:opacity-40"
                          >
                            {lane.markingOptimal ? 'Saving…' : 'Mark as Optimal'}
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {params.map((p) => (
                          <div key={p.param_key}>
                            <p className="text-white/30 text-[10px] uppercase tracking-widest">{p.label}</p>
                            <p className="text-white font-bold text-base">
                              {formatValue(lane.result!.best_setup![p.param_key], p)}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <CopySetupButton text={laneSetupText(lane)} className="flex-1" />
                        <button
                          type="button"
                          onClick={() => downloadLaneSetup(lane)}
                          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white/70 hover:border-white/25 hover:text-white"
                        >
                          Download .txt
                        </button>
                      </div>
                      {lane.result.start_note && (
                        <p className="text-sky-300/80 text-[11px] mt-3 leading-relaxed">{lane.result.start_note}</p>
                      )}
                      {lane.result.driver_preference_note && (
                        <p className="text-violet-300/80 text-[11px] mt-2 leading-relaxed">
                          {lane.result.driver_preference_note}
                        </p>
                      )}
                      {lane.result.similar_track_note && (
                        <p className="text-emerald-300/80 text-[11px] mt-2 leading-relaxed">
                          {lane.result.similar_track_note}
                        </p>
                      )}
                      {lane.result.broken_feedback && lane.result.broken_feedback.length > 0 && (
                        <p className="text-amber-300/80 text-[11px] mt-3 leading-relaxed">
                          This setup conflicts with {lane.result.broken_feedback.length} past rating
                          {lane.result.broken_feedback.length === 1 ? '' : 's'}:{' '}
                          {lane.result.broken_feedback
                            .map((b) => `${BIAS_LABELS[b.bias] ?? b.bias} ${FEEDBACK_LABELS[b.feedback] ?? b.feedback}`)
                            .join(', ')}
                          . If a rating was wrong or is out of date, use Reset Feedback.
                        </p>
                      )}
                      {lane.result.next_feedback && (
                        <p className="text-white/40 text-[11px] mt-3 leading-relaxed">
                          Next rating that narrows the search most:{' '}
                          <span className="text-white/70">
                            {BIAS_LABELS[lane.result.next_feedback.bias] ?? lane.result.next_feedback.bias}
                          </span>
                          {lane.result.next_feedback.unrated ? ' (not rated yet).' : ' (still has the widest allowed range).'}
                        </p>
                      )}
                      {lane.markOptimalError && (
                        <p className="text-red-400 text-[11px] mt-2">{lane.markOptimalError}</p>
                      )}
                    </div>
                  )}

                  {lane.expanded && lane.result && (
                    <div>
                      <button
                        onClick={() => toggleHistory(idx)}
                        className="w-full flex items-center justify-between text-white/40 text-xs uppercase tracking-widest py-1"
                      >
                        <span>Past Tried Setups This Session</span>
                        <span className={`transition-transform ${lane.historyOpen ? 'rotate-180' : ''}`}>▾</span>
                      </button>

                      {lane.historyOpen && (
                        <div className="mt-2 space-y-2">
                          {lane.historyLoading && (
                            <p className="text-white/30 text-xs">Loading…</p>
                          )}
                          {lane.historyError && (
                            <p className="text-red-400 text-xs">{lane.historyError}</p>
                          )}
                          {lane.history && lane.history.iterations.length === 0 && !lane.historyLoading && (
                            <p className="text-white/30 text-xs">No feedback submitted yet this session.</p>
                          )}
                          {lane.history?.iterations.map((it) => (
                            <div
                              key={it.iteration_number}
                              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-white/50 text-[11px] font-bold">
                                  Iteration {it.iteration_number}
                                </p>
                                <p className="text-white/30 text-[10px]">{formatTimestamp(it.created_at)}</p>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(it.feedback ?? {}).map(([bias, fb]) => (
                                  <span
                                    key={bias}
                                    className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/50 border border-white/10"
                                  >
                                    {BIAS_LABELS[bias as FmBiasKey] ?? bias}: {String(fb)}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {lane.expanded && lane.result && (
                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={() => handleResetFeedback(idx)}
                        disabled={lane.resetting || lane.calculating}
                        className="text-white/30 text-[11px] uppercase tracking-widest underline disabled:opacity-40"
                      >
                        {lane.resetting ? 'Resetting…' : 'Reset Feedback'}
                      </button>
                      {lane.resetError && <p className="text-red-400 text-[11px]">{lane.resetError}</p>}
                    </div>
                  )}

                  {lane.expanded && lane.currentValues && (() => {
                    const currentValues = lane.currentValues!
                    return (
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <p className="text-white/70 font-bold text-xs">Report Back From The Sim</p>
                        {isMarkedOptimal ? (
                          <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                            ✓ Confirmed Optimal
                          </span>
                        ) : (
                          <button
                            onClick={() => handleMarkOptimal(idx, currentValues)}
                            disabled={lane.markingOptimal}
                            className="text-[11px] font-bold uppercase tracking-wide text-rise-red disabled:opacity-40"
                          >
                            {lane.markingOptimal ? 'Saving…' : 'Mark as Optimal'}
                          </button>
                        )}
                      </div>
                      <div className="space-y-3">
                        {params.map((p) => (
                          <div key={p.param_key}>
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-white/40 text-xs uppercase tracking-widest">{p.label}</p>
                              <p className="text-white text-xs font-bold">
                                {formatValue(currentValues[p.param_key], p)}
                              </p>
                            </div>
                            <input
                              type="range"
                              min={isNegativeCamber(p) ? -p.max_value : p.min_value}
                              max={isNegativeCamber(p) ? -p.min_value : p.max_value}
                              step={p.step}
                              value={isNegativeCamber(p) ? -currentValues[p.param_key] : currentValues[p.param_key]}
                              onChange={(e) =>
                                updateCurrentValue(
                                  idx,
                                  p.param_key,
                                  isNegativeCamber(p) ? -Number(e.target.value) : Number(e.target.value)
                                )
                              }
                              className="w-full accent-rise-red"
                            />
                          </div>
                        ))}
                      </div>
                      {lane.markOptimalError && (
                        <p className="text-red-400 text-[11px]">{lane.markOptimalError}</p>
                      )}

                      <div className="space-y-3 pt-2 border-t border-white/10">
                        {FM_BIAS_ORDER.map((biasKey) => (
                          <div key={biasKey}>
                            <p className="text-white/40 text-xs uppercase tracking-widest mb-2">{BIAS_LABELS[biasKey]}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {FEEDBACK_OPTIONS.map((fb) => (
                                <button
                                  key={fb}
                                  onClick={() =>
                                    updateLane(idx, {
                                      feedbackSelections: {
                                        ...lane.feedbackSelections,
                                        [biasKey]: lane.feedbackSelections[biasKey] === fb ? undefined : fb,
                                      },
                                    })
                                  }
                                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                                    lane.feedbackSelections[biasKey] === fb
                                      ? 'bg-rise-red text-white'
                                      : 'bg-white/5 text-white/40 border border-white/10'
                                  }`}
                                >
                                  {FEEDBACK_LABELS[fb]}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => handleSubmitFeedback(idx)}
                        disabled={lane.calculating}
                        className="w-full bg-rise-red disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm"
                      >
                        {lane.calculating ? 'Recalculating…' : 'Submit Feedback & Recalculate'}
                      </button>
                    </div>
                    )
                  })()}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </main>
  )
}
