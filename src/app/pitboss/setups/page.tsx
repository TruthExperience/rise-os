'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { SetupFeedbackPanel } from '@/components/setups/SetupFeedbackPanel'
import { SubmitSetupForm } from '@/components/setups/SubmitSetupForm'
import {
  COACH_SUGGESTION_KEY,
  CoachSuggestionBanner,
  SetupDiffTable,
  SetupWhyPanel,
  buildSetupText,
  downloadSetupText,
  parseCoachSuggestion,
  parseTyreChoiceInsight,
  type CoachSuggestion,
  type Rationale,
  type SetupSection,
} from '@/components/setups/SetupDisplay'
import CopyButton from '@/components/warboss/CopyButton'
import { PARC_FERME_ALLOWED_TEXT, setupParamLabel } from '@/lib/pitboss/setup-labels'
import { getTyreChoiceRule, TYRE_CHOICE_LABELS } from '@/lib/pitboss/tyre-choice'

interface CarClass {
  id: string
  code: string
  display_name: string
  category: string
  season: string
}

interface Track {
  id: string
  slug: string
  name: string
  country: string | null
  archetype: string | null
}

interface CarDriver {
  id: string
  team_id: string
  driver_name: string
  car_number: string | null
}

interface CarTeam {
  id: string
  team_name: string
  short_name: string | null
  logo_url: string | null
  drivers: CarDriver[]
}

interface CareerDriver {
  id: string
  driver_name: string
  pace: number
  racecraft: number
  awareness: number
  experience: number
  focus: number
  overall: number
}


interface Recommendation {
  id: string
  generated_setup: Record<string, number>
  rationale: Record<string, Rationale>
  confidence: number
  baseline_used: boolean
  model: string
  created_at: string
  saved_at?: string | null
  label?: string | null
  telemetry_insights?: string[] | null
  balance_diagnosis?: string | null
  test_plan?: { param_key: string; from: number; to: number; reason: string }[] | null
  test_plan_results?: { param_key: string; outcome: 'kept' | 'reverted'; marked_at: string }[] | null
  ranked_setups?: { rank: number; best_lap_seconds: number; gap_seconds: number; laps: number; setup_values: Record<string, number> }[] | null
  parc_ferme_held_back?: { param_key: string; from: number; to: number; layer: string }[] | null
}

interface SavedSetup extends Recommendation {
  car_class_id: string
  track_id: string
  conditions: string
  session_type: string
  track_name: string | null
  car_class_name: string | null
}

const CONDITIONS = ['dry', 'wet', 'mixed'] as const
const TYRE_CHOICES = ['auto', 'supersoft', 'soft', 'medium', 'hard', 'intermediate', 'wet'] as const
const SESSION_TYPES = ['race', 'qualifying', 'sprint', 'time_trial', 'practice'] as const
const DRIVER_MODES = ['league', 'career'] as const

// Remember the last car class, track, conditions and session type, so a
// returning driver does not pick them again on every visit.
const LAST_CHOICES_KEY = 'rise-os.pitboss.setups.last-choices'

interface LastSetupChoices {
  carClassId: string
  trackId: string
  conditions: string
  sessionType: string
}

function readLastChoices(): Partial<LastSetupChoices> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(LAST_CHOICES_KEY)
    return raw ? (JSON.parse(raw) as Partial<LastSetupChoices>) : null
  } catch {
    return null
  }
}

function writeLastChoices(choices: LastSetupChoices) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LAST_CHOICES_KEY, JSON.stringify(choices))
  } catch {
    // Storage full or switched off: remembering is optional.
  }
}

// The game's setup screen shows the parameters in this order. The key order
// here is also the section order; groups not listed here (e.g. fuel) keep
// their natural order after these sections. Classes without a parameter skip
// that row; engine braking only appears for the classes whose setup screen
// has it (F1 24, F1 26, and the F1 24 World car).
const SETUP_PARAM_ORDER: Record<string, readonly string[]> = {
  aerodynamics: ['front_wing_aero', 'rear_wing_aero'],
  transmission: [
    'diff_adjustment_on_throttle',
    'diff_adjustment_off_throttle',
    'engine_braking',
  ],
  suspension_geometry: [
    'front_camber',
    'rear_camber',
    'front_toe_out',
    'rear_toe_in',
  ],
  suspension: [
    'front_suspension',
    'rear_suspension',
    'front_arb',
    'rear_arb',
    'front_ride_height',
    'rear_ride_height',
  ],
  brakes: ['front_brake_bias', 'brake_pressure'],
  tyres: [
    'front_right_tyre_pressure',
    'front_left_tyre_pressure',
    'rear_right_tyre_pressure',
    'rear_left_tyre_pressure',
  ],
}

const SETUP_SECTION_ORDER = Object.keys(SETUP_PARAM_ORDER)

/**
 * Splits a generated setup into the game's setup-screen sections. param_group
 * comes from pitboss.setup_parameter_ranges (the same rows the setup engine
 * built the recommendation from), so groups never drift from the DB. If the
 * group lookup is unavailable, everything falls back to one unlabelled list.
 *
 * Params the selected class doesn't have are dropped rather than listed as
 * "Other" — a setup saved before a param was removed for that class (e.g.
 * ballast on F2 2024 cars in F1 25) must not keep showing it.
 */
function orderSectionEntries(
  group: string,
  entries: [string, number][]
): [string, number][] {
  const order = SETUP_PARAM_ORDER[group]
  if (!order) return entries

  const rank = new Map(order.map((key, index) => [key, index]))
  return [...entries].sort((a, b) => {
    const aRank = rank.get(a[0]) ?? order.length
    const bRank = rank.get(b[0]) ?? order.length
    return aRank - bRank
  })
}

function groupSetup(
  entries: [string, number][],
  groups: Record<string, string>
): SetupSection[] {
  if (Object.keys(groups).length === 0) {
    return [{ group: 'all', label: '', entries }]
  }

  const buckets = new Map<string, [string, number][]>()
  for (const entry of entries) {
    if (groups[entry[0]] === undefined) continue
    const group = groups[entry[0]]
    const bucket = buckets.get(group) ?? []
    bucket.push(entry)
    buckets.set(group, bucket)
  }

  const ordered = [
    ...SETUP_SECTION_ORDER.filter((g) => buckets.has(g)),
    ...[...buckets.keys()].filter((g) => !SETUP_SECTION_ORDER.includes(g)),
  ]

  return ordered.map((group) => ({
    group,
    label: group.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    entries: orderSectionEntries(group, buckets.get(group)!),
  }))
}

const CAREER_STAT_KEYS = ['pace', 'racecraft', 'awareness', 'experience', 'focus'] as const
type CareerStatKey = typeof CAREER_STAT_KEYS[number]
type CareerStats = Record<CareerStatKey, number>

// Mirrors computeOverall in the career-drivers API routes (live preview only —
// the server recomputes and stores the real overall on save).
function previewOverall(s: CareerStats): number {
  return Math.round(
    s.pace * 0.35 + s.racecraft * 0.2 + s.awareness * 0.2 + s.experience * 0.15 + s.focus * 0.1
  )
}

interface StatSnapshot extends CareerStats {
  id: string
  overall: number
  recorded_at: string
}

function ProgressChart({ history }: { history: StatSnapshot[] }) {
  if (history.length < 2) {
    return (
      <p className="text-gray-500 text-xs">
        Save an update after your next race or season to start tracking progress.
      </p>
    )
  }
  const W = 300
  const H = 70
  const PAD = 6
  const vals = history.map((h) => h.overall)
  const min = Math.min(...vals) - 1
  const max = Math.max(...vals) + 1
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / (history.length - 1)
  const y = (v: number) => H - PAD - ((v - min) * (H - PAD * 2)) / (max - min)
  const points = history.map((h, i) => `${x(i)},${y(h.overall)}`).join(' ')
  const first = history[0]
  const last = history[history.length - 1]
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-xs uppercase tracking-wide">OVR progress</span>
        <span className="text-white text-xs font-mono">
          {first.overall} → {last.overall}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-16">
        <polyline points={points} fill="none" stroke="#E8284A" strokeWidth={2} />
        {history.map((h, i) => (
          <circle key={h.id} cx={x(i)} cy={y(h.overall)} r={2.5} fill="#E8284A" />
        ))}
      </svg>
      <div className="grid grid-cols-5 gap-1 text-center">
        {CAREER_STAT_KEYS.map((k) => {
          const diff = last[k] - first[k]
          return (
            <div key={k}>
              <p className="text-gray-500 text-[10px] uppercase">{k.slice(0, 4)}</p>
              <p className="text-white text-xs font-mono">{last[k]}</p>
              <p
                className={`text-[10px] font-mono ${
                  diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : 'text-gray-600'
                }`}
              >
                {diff > 0 ? '+' : ''}{diff}
              </p>
            </div>
          )
        })}
      </div>
      <p className="text-gray-600 text-[10px]">
        {history.length} updates since {new Date(first.recorded_at).toLocaleDateString()}
      </p>
    </div>
  )
}

function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <h2 className="text-white font-bold text-base uppercase tracking-widest">{title}</h2>
      {count !== undefined && (
        <span className="bg-gray-800 text-gray-400 text-xs px-2 py-0.5 rounded-full">{count}</span>
      )}
    </div>
  )
}

function StatSlider({
  label,
  value,
  onChange,
  saved,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  saved?: number
}) {
  const diff = saved !== undefined ? value - saved : 0
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-gray-400 text-xs uppercase tracking-wide">{label}</span>
        <span className="text-white text-xs font-mono">
          {value}
          {diff !== 0 && (
            <span className={diff > 0 ? 'text-green-400' : 'text-red-400'}>
              {' '}({diff > 0 ? '+' : ''}{diff})
            </span>
          )}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={99}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#E8284A]"
      />
    </div>
  )
}

export default function SetupsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [carClasses, setCarClasses] = useState<CarClass[]>([])
  const [tracks, setTracks]         = useState<Track[]>([])
  const [loadingOptions, setLoadingOptions] = useState(true)

  const [carClassId, setCarClassId]   = useState('')
  const [trackId, setTrackId]         = useState('')
  const [conditions, setConditions]   = useState<typeof CONDITIONS[number]>('dry')
  const [sessionType, setSessionType] = useState<typeof SESSION_TYPES[number]>('race')
  // Tyre compound the setup is tuned for. Auto lets the generator pick one
  // from the conditions, session type and track.
  const [tyreChoice, setTyreChoice] = useState<typeof TYRE_CHOICES[number]>('auto')
  // Explicit balance ask for this setup. Neutral is the default (no change).
  const [balanceTarget, setBalanceTarget] = useState<
    | 'neutral'
    | 'more_front_grip'
    | 'more_rear_grip'
    | 'maximum_downforce'
    | 'increased_downforce'
    | 'increased_top_speed'
    | 'maximum_top_speed'
  >('neutral')
  // Race with parc fermé on: after qualifying, only front wing aero, the
  // on/off-throttle differential, front brake bias and the four tyre
  // pressures may change. Every other move is held back and listed.
  const [parcFerme, setParcFerme] = useState(false)

  // Team picker — independent of driver mode. Team traits nudge the setup
  // regardless of whether the driver is a League Driver or Career Mode Driver.
  const [teams, setTeams]                 = useState<CarTeam[]>([])
  const [loadingTeams, setLoadingTeams]     = useState(false)
  const [teamId, setTeamId]                 = useState('')

  // Driver mode: League Driver (existing roster picker) vs Career Mode
  // Driver (Pace/Racecraft/Awareness/Experience stat input).
  const [driverMode, setDriverMode] = useState<typeof DRIVER_MODES[number]>('league')

  // League Driver state
  const [driverId, setDriverId]             = useState('')
  const [driverFreetext, setDriverFreetext] = useState('')

  // Career Mode Driver state
  const [careerDrivers, setCareerDrivers]         = useState<CareerDriver[]>([])
  const [loadingCareerDrivers, setLoadingCareerDrivers] = useState(false)
  const [careerDriverId, setCareerDriverId]       = useState('')
  const [creatingCareerDriver, setCreatingCareerDriver] = useState(false)
  const [newCareerDriverName, setNewCareerDriverName]   = useState('')
    const [newPace, setNewPace]             = useState(70)
  const [newRacecraft, setNewRacecraft]   = useState(70)
  const [newAwareness, setNewAwareness]   = useState(70)
  const [newExperience, setNewExperience] = useState(70)
  const [newFocus, setNewFocus]           = useState(70)
  const [savingCareerDriver, setSavingCareerDriver] = useState(false)

  // Editable copy of the selected career driver's attributes, so the user can
  // update the sliders as the career progresses and save them back.
  const [editStats, setEditStats]           = useState<CareerStats | null>(null)
  const [savingStats, setSavingStats]       = useState(false)
  const [statsSaved, setStatsSaved]         = useState(false)
  const [statHistory, setStatHistory]       = useState<StatSnapshot[]>([])


  // param_key -> param_group for the selected car class/session, used to
  // present the generated setup in the game's setup-screen sections.
  const [paramGroups, setParamGroups] = useState<Record<string, string>>({})

  const [generating, setGenerating]   = useState(false)
  const [error, setError]             = useState('')
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null)
  const [savedSetups, setSavedSetups] = useState<SavedSetup[]>([])
  const [showSaved, setShowSaved]     = useState(false)
  const [saveLabel, setSaveLabel]     = useState('')
  const [savingSetup, setSavingSetup] = useState(false)
  const [markingTestPlan, setMarkingTestPlan] = useState<string | null>(null)
  // Saved setup the current setup is compared with, and a pending coach
  // suggestion (with the values that will be sent on the next generate).
  const [compareSavedId, setCompareSavedId] = useState('')
  const [coachSuggestion, setCoachSuggestion] = useState<CoachSuggestion | null>(null)
  const [coachValues, setCoachValues] = useState<Record<string, number> | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    loadOptions()
  }, [])

  useEffect(() => {
    if (status !== 'authenticated') return
    loadSaved()
  }, [status])

  // Save the choices only after the options have loaded. Before that the ids
  // are empty and would overwrite the saved values.
  useEffect(() => {
    if (loadingOptions || carClasses.length === 0 || tracks.length === 0) return
    writeLastChoices({ carClassId, trackId, conditions, sessionType })
  }, [loadingOptions, carClasses.length, tracks.length, carClassId, trackId, conditions, sessionType])

  // Pick up a suggestion left by the coaching panel, now and when the user
  // comes back to this tab.
  useEffect(() => {
    function refresh() {
      try {
        setCoachSuggestion(parseCoachSuggestion(window.localStorage.getItem(COACH_SUGGESTION_KEY)))
      } catch {
        setCoachSuggestion(null)
      }
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  // Reload teams whenever the car class changes, and reset any picked
  // team/driver since they belong to the previous car class's roster.
  useEffect(() => {
    setTeamId('')
    setDriverId('')
    setDriverFreetext('')
    setTeams([])
    if (!carClassId) return

    setLoadingTeams(true)
    fetch(`/api/pitboss/setups/teams?car_class_id=${carClassId}`)
      .then((res) => res.json())
      .then((data) => setTeams(data.teams ?? []))
      .catch(() => setTeams([]))
      .finally(() => setLoadingTeams(false))
  }, [carClassId])

  // Load the param groupings used to section the generated setup. Best-effort:
  // on failure the setup still renders as one flat list.
  useEffect(() => {
    setParamGroups({})
    if (!carClassId || !sessionType) return

    fetch(`/api/pitboss/setups/params?car_class_id=${carClassId}&session_type=${sessionType}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error)
        const params: { param_key: string; param_group: string }[] = data.params ?? []
        setParamGroups(Object.fromEntries(params.map((p) => [p.param_key, p.param_group])))
      })
      .catch(() => setParamGroups({}))
  }, [carClassId, sessionType])

  // Load career mode drivers once, when the mode is first switched to career.
  useEffect(() => {
    if (driverMode !== 'career' || careerDrivers.length > 0) return
    setLoadingCareerDrivers(true)
    fetch('/api/pitboss/setups/career-drivers')
      .then((res) => res.json())
      .then((data) => setCareerDrivers(data.career_drivers ?? []))
      .catch(() => setCareerDrivers([]))
      .finally(() => setLoadingCareerDrivers(false))
  }, [driverMode, careerDrivers.length])

  // Whenever a career driver is picked, load its saved attributes into the
  // editable sliders.
  useEffect(() => {
    const d = careerDrivers.find((c) => c.id === careerDriverId)
    setStatsSaved(false)
    setEditStats(
      d
        ? { pace: d.pace, racecraft: d.racecraft, awareness: d.awareness, experience: d.experience, focus: d.focus }
        : null
    )
  }, [careerDriverId, careerDrivers])

  async function loadStatHistory(id: string) {
    try {
      const res = await fetch(`/api/pitboss/setups/career-drivers/${id}/history`)
      const data = await res.json()
      setStatHistory(res.ok ? (data.history ?? []) : [])
    } catch {
      setStatHistory([])
    }
  }

  // Load the progress history whenever a different career driver is picked.
  useEffect(() => {
    setStatHistory([])
    if (careerDriverId) loadStatHistory(careerDriverId)
  }, [careerDriverId])

  async function loadOptions() {
    setLoadingOptions(true)
    try {
      const res = await fetch('/api/pitboss/setups/options')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load options')
      setCarClasses(data.car_classes)
      setTracks(data.tracks)

      // Restore the last choices that still exist in the option lists.
      const saved = readLastChoices()
      if (saved) {
        if (saved.carClassId && data.car_classes.some((c: CarClass) => c.id === saved.carClassId)) {
          setCarClassId(saved.carClassId)
        }
        if (saved.trackId && data.tracks.some((t: Track) => t.id === saved.trackId)) {
          setTrackId(saved.trackId)
        }
        if (saved.conditions && (CONDITIONS as readonly string[]).includes(saved.conditions)) {
          setConditions(saved.conditions as typeof CONDITIONS[number])
        }
        if (saved.sessionType && (SESSION_TYPES as readonly string[]).includes(saved.sessionType)) {
          setSessionType(saved.sessionType as typeof SESSION_TYPES[number])
        }
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoadingOptions(false)
    }
  }

  function switchDriverMode(mode: typeof DRIVER_MODES[number]) {
    setDriverMode(mode)
    // Clear the other mode's selection so a stale id can't get sent alongside it.
    if (mode === 'league') {
      setCareerDriverId('')
      setCreatingCareerDriver(false)
    } else {
      setDriverId('')
      setDriverFreetext('')
    }
  }

  async function saveNewCareerDriver() {
    if (!newCareerDriverName.trim()) {
      setError('Enter a driver name before saving.')
      return
    }
    setSavingCareerDriver(true)
    setError('')
    try {
      const res = await fetch('/api/pitboss/setups/career-drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
          driver_name: newCareerDriverName.trim(),
          pace: newPace,
          racecraft: newRacecraft,
          awareness: newAwareness,
          experience: newExperience,
          focus: newFocus,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save career driver')
      setCareerDrivers((prev) => [...prev, data])
      setCareerDriverId(data.id)
      setCreatingCareerDriver(false)
      setNewCareerDriverName('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSavingCareerDriver(false)
    }
  }

  async function saveCareerStats() {
    if (!careerDriverId || !editStats) return
    setSavingStats(true)
    setError('')
    setStatsSaved(false)
    try {
      const res = await fetch(`/api/pitboss/setups/career-drivers/${careerDriverId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editStats),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to update career driver')
      setCareerDrivers((prev) =>
        prev.map((c) =>
          c.id === careerDriverId
            ? {
                ...c,
                pace: data.pace,
                racecraft: data.racecraft,
                awareness: data.awareness,
                experience: data.experience,
                focus: data.focus,
                overall: data.overall,
              }
            : c
        )
      )
      setStatsSaved(true)
      loadStatHistory(careerDriverId)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSavingStats(false)
    }
  }

  async function loadSaved() {
    try {
      const res = await fetch('/api/pitboss/setups/saved')
      const data = await res.json()
      if (res.ok) setSavedSetups(data.saved ?? [])
    } catch {
      // Saved list is a convenience; ignore load failures.
    }
  }

  async function saveCurrentSetup() {
    if (!recommendation) return
    setSavingSetup(true)
    setError('')
    try {
      const res = await fetch('/api/pitboss/setups/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendation_id: recommendation.id, label: saveLabel.trim() || null }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save setup')
      setRecommendation({ ...recommendation, saved_at: data.saved_at, label: data.label })
      setSaveLabel('')
      await loadSaved()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSavingSetup(false)
    }
  }

  async function unsaveSetup(id: string) {
    setError('')
    try {
      const res = await fetch(`/api/pitboss/setups/saved/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to remove saved setup')
      setSavedSetups((prev) => prev.filter((x) => x.id !== id))
      if (recommendation?.id === id) setRecommendation({ ...recommendation, saved_at: null, label: null })
    } catch (err: any) {
      setError(err.message)
    }
  }

  function openSaved(item: SavedSetup) {
    setCarClassId(item.car_class_id)
    setTrackId(item.track_id)
    if ((CONDITIONS as readonly string[]).includes(item.conditions)) {
      setConditions(item.conditions as typeof CONDITIONS[number])
    }
    if ((SESSION_TYPES as readonly string[]).includes(item.session_type)) {
      setSessionType(item.session_type as typeof SESSION_TYPES[number])
    }
    setRecommendation({
      id: item.id,
      generated_setup: item.generated_setup,
      rationale: item.rationale ?? {},
      confidence: Number(item.confidence ?? 0),
      baseline_used: item.baseline_used,
      model: item.model,
      created_at: item.created_at,
      saved_at: item.saved_at,
      label: item.label,
      telemetry_insights: item.telemetry_insights ?? null,
      balance_diagnosis: item.balance_diagnosis ?? null,
      test_plan: item.test_plan ?? null,
      test_plan_results: item.test_plan_results ?? null,
    })
    setCoachValues(null)
    setTyreChoice('auto')
    setCompareSavedId('')
    setShowSaved(false)
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  function clearCoachValues() {
    setCoachValues(null)
  }

  function applyCoachSuggestion() {
    if (!coachSuggestion) return
    if (coachSuggestion.car_class_id && carClasses.some((c) => c.id === coachSuggestion.car_class_id)) {
      setCarClassId(coachSuggestion.car_class_id)
    }
    const trackOk = tracks.some((t) => t.id === coachSuggestion.track_id)
    if (trackOk) setTrackId(coachSuggestion.track_id)
    if (
      coachSuggestion.conditions &&
      (CONDITIONS as readonly string[]).includes(coachSuggestion.conditions)
    ) {
      setConditions(coachSuggestion.conditions as typeof CONDITIONS[number])
    }
    if (
      coachSuggestion.session_type &&
      (SESSION_TYPES as readonly string[]).includes(coachSuggestion.session_type)
    ) {
      setSessionType(coachSuggestion.session_type as typeof SESSION_TYPES[number])
    }
    // Only arm the values when the suggestion's track is in the option list,
    // so a setup for another track is never changed by them.
    if (trackOk) setCoachValues(coachSuggestion.values)
    setCoachSuggestion(null)
    try {
      window.localStorage.removeItem(COACH_SUGGESTION_KEY)
    } catch {
      // Ignore storage errors.
    }
  }

  function dismissCoachSuggestion() {
    setCoachSuggestion(null)
    setCoachValues(null)
    try {
      window.localStorage.removeItem(COACH_SUGGESTION_KEY)
    } catch {
      // Ignore storage errors.
    }
  }

  async function generateRecommendation() {
    if (!carClassId || !trackId) return
    setGenerating(true)
    setError('')
    setRecommendation(null)

    try {
      // Driver identity is now resolved server-side from the authenticated
      // session (see getAuthedDriver in lib/pitbossAuth.ts) — discord_id is
      // no longer sent from the client, since a client-supplied value could
      // be spoofed to attribute the recommendation to an arbitrary driver.
      const res = await fetch('/api/pitboss/setups/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          car_class_id: carClassId,
          track_id:     trackId,
          conditions,
          session_type: sessionType,
          car_team_id: teamId || null,
          car_driver_id: driverMode === 'league' ? (driverId || null) : null,
          car_driver_name_freetext:
            driverMode === 'league' && !driverId ? (driverFreetext.trim() || null) : null,
          career_driver_id: driverMode === 'career' ? (careerDriverId || null) : null,
          balance_target: balanceTarget,
          parc_ferme: parcFerme,
          tyre_compound: shownTyreChoice === 'auto' ? null : shownTyreChoice,
          ...(coachValues && Object.keys(coachValues).length > 0
            ? { coach_values: coachValues }
            : {}),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to generate recommendation')
      setRecommendation(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  function handleAdjusted(newRecommendationId: string, adjustedSetup: Record<string, number>) {
    if (!recommendation) return
    setRecommendation({
      ...recommendation,
      id: newRecommendationId,
      generated_setup: adjustedSetup,
      saved_at: null,
      label: null,
      // The adjusted recommendation has no test plan yet; the old plan and its
      // marks belong to the previous setup.
      test_plan: null,
      test_plan_results: null,
    })
  }

  async function markTestPlanStep(paramKey: string, outcome: 'kept' | 'reverted') {
    if (!recommendation || markingTestPlan !== null) return
    const recId = recommendation.id
    const current = recommendation.test_plan_results?.find((r) => r.param_key === paramKey)?.outcome
    // Clicking the active mark again clears it.
    const nextOutcome = current === outcome ? null : outcome
    setMarkingTestPlan(paramKey)
    setError('')
    try {
      const res = await fetch(`/api/setups/recommendations/${recId}/test-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ param_key: paramKey, outcome: nextOutcome }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save test plan result')
      setRecommendation((prev) =>
        prev && prev.id === recId ? { ...prev, test_plan_results: data.test_plan_results ?? null } : prev
      )
    } catch (err: any) {
      setError(err.message)
    } finally {
      setMarkingTestPlan(null)
    }
  }

  if (status === 'loading' || loadingOptions) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-white animate-pulse">Loading…</p>
      </div>
    )
  }

  const selectedCarClass = carClasses.find((c) => c.id === carClassId)
  // Compounds the chosen class can run: F2 has no intermediate and career mode
  // locks the tyres to the set the game gives; F1 offers every compound.
  const tyreRule = getTyreChoiceRule({
    carClassCode: selectedCarClass?.code,
    category: selectedCarClass?.category,
  })
  const tyreButtons: string[] = ['auto', ...tyreRule.compounds]
  // A saved car class can hide the picked tyre when the class changes.
  const shownTyreChoice = tyreButtons.includes(tyreChoice) ? tyreChoice : 'auto'
  const selectedTrack = tracks.find((t) => t.id === trackId)
  const selectedTeam = teams.find((t) => t.id === teamId)
  const selectedTeamDrivers = selectedTeam?.drivers ?? []
  const selectedCareerDriver = careerDrivers.find((c) => c.id === careerDriverId)
  const statsDirty =
    !!selectedCareerDriver &&
    !!editStats &&
    CAREER_STAT_KEYS.some((k) => editStats[k] !== selectedCareerDriver[k])

  // Grouped setup rows, text for copy/export, diff target and the saved
  // setups that share this car class and track.
  const setupSections = recommendation
    ? groupSetup(Object.entries(recommendation.generated_setup), paramGroups)
    : []
  const setupUnits: Record<string, string> = Object.fromEntries(
    Object.entries(recommendation?.rationale ?? {}).map(([key, r]) => [key, r.unit])
  )
  const tyreChoiceInfo = recommendation
    ? parseTyreChoiceInsight(recommendation.telemetry_insights)
    : null
  const setupText = recommendation
    ? buildSetupText(
        setupSections,
        setupUnits,
        [
          `Setup${selectedTrack ? `: ${selectedTrack.name}` : ''} · ${conditions} · ${sessionType.replace('_', ' ')}`,
          ...(tyreChoiceInfo ? [`Tyre choice: ${tyreChoiceInfo.label}`] : []),
          'Generated by RISE OS',
        ].join('\n')
      )
    : ''
  const exportFileName = `setup-${(selectedTrack?.name ?? 'track')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${conditions}.txt`
  const compareCandidates = recommendation
    ? savedSetups.filter(
        (s) => s.id !== recommendation.id && s.car_class_id === carClassId && s.track_id === trackId
      )
    : []
  const compareSaved = compareCandidates.find((s) => s.id === compareSavedId) ?? null
  const coachValueCount = coachValues ? Object.keys(coachValues).length : 0

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="px-4 pt-8 pb-4">
        <button onClick={() => router.back()} className="text-white/40 text-sm mb-4">
          ← Back
        </button>
        <h1 className="text-white font-black text-2xl">Setup Generator</h1>
        <p className="text-gray-500 text-sm mt-1">Community-weighted baseline, tuned by your feedback.</p>
      </div>

            <div className="px-4 space-y-6">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-white text-sm font-semibold">Setup Marketplace</p>
              <p className="text-gray-500 text-xs mt-0.5">
                Buy setups from other drivers, or sell one of yours.
              </p>
            </div>
            <span className="text-lg" aria-hidden="true">
              🛒
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/pitboss/marketplace"
              className="rounded-lg border border-gray-800 bg-[#1A1A1A] px-3 py-2 text-center text-xs font-semibold text-white"
            >
              Browse setups
            </Link>
            <Link
              href="/pitboss/marketplace/sell"
              className="rounded-lg bg-[#E8284A] px-3 py-2 text-center text-xs font-semibold text-white"
            >
              Sell a setup
            </Link>
          </div>
        </div>

        <div>
          <button
            onClick={() => setShowSaved((v) => !v)}
            className="w-full rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-left flex items-center justify-between"
          >
            <div>
              <p className="text-white text-sm font-semibold">Saved Setups</p>
              <p className="text-gray-500 text-xs mt-0.5">
                {savedSetups.length ? `${savedSetups.length} saved` : 'Save a generated setup to pull it back up later'}
              </p>
            </div>
            <span className="text-[#E8284A] text-lg">{showSaved ? '−' : '+'}</span>
          </button>
          {showSaved && (
            <div className="mt-2 rounded-xl border border-gray-800 overflow-hidden">
              {savedSetups.length === 0 ? (
                <p className="px-4 py-3 text-gray-500 text-xs">Nothing saved yet.</p>
              ) : (
                savedSetups.map((item, i) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-gray-800' : ''}`}
                  >
                    <button onClick={() => openSaved(item)} className="flex-1 text-left min-w-0">
                      <p className="text-white text-sm font-semibold truncate">
                        {item.label || item.track_name || 'Setup'}
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5 truncate">
                        {[item.track_name, item.car_class_name, item.conditions, item.session_type.replace('_', ' ')]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </button>
                    <button
                      onClick={() => unsaveSetup(item.id)}
                      className="text-xs text-red-400/80 hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => router.push('/pitboss/setups/driver-style-profile')}
          className="w-full rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-left flex items-center justify-between"
        >
          <div>
            <p className="text-white text-sm font-semibold">Driving Style</p>
            <p className="text-gray-500 text-xs mt-0.5">Car feel, race length, and assists — tunes every generated setup</p>
          </div>
          <span className="text-[#E8284A] text-lg">→</span>
        </button>

        <div>
          <SectionHeader title="Car Class" />

          <div className="grid grid-cols-2 gap-2">
            {carClasses.map((cc) => (
              <button
                key={cc.id}
                onClick={() => {
                  setCarClassId(cc.id)
                  setTyreChoice('auto')
                  clearCoachValues()
                }}
                className={`rounded-xl px-4 py-3 text-left border transition-colors ${
                  carClassId === cc.id
                    ? 'border-[#E8284A] bg-[#E8284A]/10'
                    : 'border-gray-800 bg-gray-900'
                }`}
              >
                <p className="text-white text-sm font-semibold">{cc.display_name}</p>
                <p className="text-gray-500 text-xs">{cc.season}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <SectionHeader title="Track" />
          <select
            value={trackId}
            onChange={(e) => {
              setTrackId(e.target.value)
              clearCoachValues()
            }}
            className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm focus:outline-none focus:border-[#E8284A]"
          >
            <option value="">Select a track…</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}{t.country ? ` — ${t.country}` : ''}
              </option>
            ))}
          </select>
          {selectedTrack?.archetype && (
            <p className="text-gray-500 text-xs mt-1.5 capitalize">{selectedTrack.archetype.replace(/_/g, ' ')}</p>
          )}
        </div>

        <div>
          <SectionHeader title="Team" />
          {!carClassId ? (
            <p className="text-gray-500 text-xs">Select a car class to see teams.</p>
          ) : loadingTeams ? (
            <p className="text-gray-500 text-xs">Loading teams…</p>
          ) : teams.length === 0 ? (
            <p className="text-gray-500 text-xs">No teams found for this car class.</p>
          ) : (
            <select
              value={teamId}
              onChange={(e) => {
                setTeamId(e.target.value)
                setDriverId('')
                setDriverFreetext('')
              }}
              className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm focus:outline-none focus:border-[#E8284A]"
            >
              <option value="">Select a team…</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.team_name}</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <SectionHeader title="Driver" />

          <div className="flex gap-2 mb-3">
            {DRIVER_MODES.map((mode) => (
              <button
                key={mode}
                onClick={() => switchDriverMode(mode)}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold border transition-colors ${
                  driverMode === mode
                    ? 'border-[#E8284A] bg-[#E8284A]/10 text-white'
                    : 'border-gray-800 bg-gray-900 text-gray-500'
                }`}
              >
                {mode === 'league' ? 'League Driver' : 'Career Mode Driver'}
              </button>
            ))}
          </div>

          {driverMode === 'league' && (
            teamId ? (
              selectedTeamDrivers.length > 0 ? (
                <select
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm focus:outline-none focus:border-[#E8284A]"
                >
                  <option value="">Select a driver…</option>
                  {selectedTeamDrivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.driver_name}{d.car_number ? ` (#${d.car_number})` : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={driverFreetext}
                  onChange={(e) => setDriverFreetext(e.target.value)}
                  placeholder="Driver name (no roster on file for this team)"
                  className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#E8284A]"
                />
              )
            ) : (
              <p className="text-gray-500 text-xs">Select a team to see its drivers.</p>
            )
          )}

          {driverMode === 'career' && (
            <div className="space-y-3">
              {loadingCareerDrivers ? (
                <p className="text-gray-500 text-xs">Loading career drivers…</p>
              ) : (
                <select
                  value={careerDriverId}
                  onChange={(e) => setCareerDriverId(e.target.value)}
                  className="w-full rounded-xl bg-gray-900 border border-gray-800 px-4 py-3 text-white text-sm focus:outline-none focus:border-[#E8284A]"
                >
                  <option value="">Select a career mode driver…</option>
                  {careerDrivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.driver_name} — {d.overall} OVR
                    </option>
                  ))}
                </select>
              )}

              {selectedCareerDriver && editStats && (
                <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-white text-sm font-semibold">Career attributes</p>
                    <p className="text-xs font-mono text-gray-400">
                      OVR {previewOverall(editStats)}
                      {previewOverall(editStats) !== selectedCareerDriver.overall && (
                        <span
                          className={
                            previewOverall(editStats) > selectedCareerDriver.overall
                              ? 'text-green-400'
                              : 'text-red-400'
                          }
                        >
                          {' '}({previewOverall(editStats) > selectedCareerDriver.overall ? '+' : ''}
                          {previewOverall(editStats) - selectedCareerDriver.overall})
                        </span>
                      )}
                    </p>
                  </div>
                  {CAREER_STAT_KEYS.map((k) => (
                    <StatSlider
                      key={k}
                      label={k.charAt(0).toUpperCase() + k.slice(1)}
                      value={editStats[k]}
                      saved={selectedCareerDriver[k]}
                      onChange={(v) => {
                        setStatsSaved(false)
                        setEditStats((prev) => (prev ? { ...prev, [k]: v } : prev))
                      }}
                    />
                  ))}
                  <p className="text-gray-500 text-xs">
                    Update these as your career progresses. Saved values feed straight into your setup recommendation.
                  </p>
                  <div className="border-t border-gray-800 pt-3">
                    <ProgressChart history={statHistory} />
                  </div>
                  <button
                    onClick={() => router.push(`/pitboss/career?driver=${selectedCareerDriver.id}`)}
                    className="w-full rounded-lg border border-gray-800 py-2 text-xs font-semibold text-[#E8284A]"
                  >
                    Career tracker: qualifying &amp; race results →
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={saveCareerStats}
                      disabled={!statsDirty || savingStats}
                      className="flex-1 rounded-lg bg-[#E8284A] py-2 text-xs font-bold text-white disabled:opacity-40"
                    >
                      {savingStats ? 'Saving…' : statsSaved && !statsDirty ? 'Saved ✓' : 'Save progress'}
                    </button>
                    <button
                      onClick={() =>
                        setEditStats({
                          pace: selectedCareerDriver.pace,
                          racecraft: selectedCareerDriver.racecraft,
                          awareness: selectedCareerDriver.awareness,
                          experience: selectedCareerDriver.experience,
                          focus: selectedCareerDriver.focus,
                        })
                      }
                      disabled={!statsDirty || savingStats}
                      className="flex-1 rounded-lg border border-gray-800 py-2 text-xs font-semibold text-gray-400 disabled:opacity-40"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {!creatingCareerDriver ? (
                <button
                  onClick={() => setCreatingCareerDriver(true)}
                  className="text-[#E8284A] text-xs font-semibold"
                >
                  + New career mode driver
                </button>
              ) : (
                <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 space-y-3">
                  <input
                    value={newCareerDriverName}
                    onChange={(e) => setNewCareerDriverName(e.target.value)}
                    placeholder="Driver name"
                    className="w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#E8284A]"
                  />
                                    <StatSlider label="Pace" value={newPace} onChange={setNewPace} />
                  <StatSlider label="Racecraft" value={newRacecraft} onChange={setNewRacecraft} />
                  <StatSlider label="Awareness" value={newAwareness} onChange={setNewAwareness} />
                  <StatSlider label="Experience" value={newExperience} onChange={setNewExperience} />
                  <StatSlider label="Focus" value={newFocus} onChange={setNewFocus} />

                  <div className="flex gap-2">
                    <button
                      onClick={saveNewCareerDriver}
                      disabled={savingCareerDriver}
                      className="flex-1 rounded-lg bg-[#E8284A] py-2 text-xs font-bold text-white disabled:opacity-40"
                    >
                      {savingCareerDriver ? 'Saving…' : 'Save & Use'}
                    </button>
                    <button
                      onClick={() => setCreatingCareerDriver(false)}
                      className="flex-1 rounded-lg border border-gray-800 py-2 text-xs font-semibold text-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <SectionHeader title="Conditions" />
            <div className="flex gap-2">
              {CONDITIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setConditions(c)
                    clearCoachValues()
                  }}
                  className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold capitalize border transition-colors ${
                    conditions === c
                      ? 'border-[#E8284A] bg-[#E8284A]/10 text-white'
                      : 'border-gray-800 bg-gray-900 text-gray-500'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader title="Session" />
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value as typeof SESSION_TYPES[number])}
              className="w-full rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 text-white text-xs focus:outline-none focus:border-[#E8284A]"
            >
              {SESSION_TYPES.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            <label className="mt-2 flex items-start gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={parcFerme}
                onChange={(e) => setParcFerme(e.target.checked)}
                className="mt-0.5 accent-[#E8284A]"
              />
              <span className="text-xs text-gray-300">
                Parc fermé is on
                <span className="block text-gray-500 mt-0.5">
                  Only {PARC_FERME_ALLOWED_TEXT} can change after the base setup. Other moves are held back and listed.
                </span>
              </span>
            </label>
          </div>
        </div>

        <div>
          <SectionHeader title="Tyre Choice" />
          <div className="flex flex-wrap gap-2">
            {tyreButtons.map((compound) => (
              <button
                key={compound}
                type="button"
                onClick={() => setTyreChoice(compound as typeof TYRE_CHOICES[number])}
                className={`rounded-lg px-3 py-2 text-xs font-semibold border transition-colors ${
                  shownTyreChoice === compound
                    ? 'border-[#E8284A] bg-[#E8284A]/10 text-white'
                    : 'border-gray-800 bg-gray-900 text-gray-500'
                }`}
              >
                {compound === 'auto' ? 'Auto' : TYRE_CHOICE_LABELS[compound as keyof typeof TYRE_CHOICE_LABELS]}
              </button>
            ))}
          </div>
          <p className="text-gray-500 text-xs mt-1.5">
            Auto picks a compound from the conditions, session and track. The setup is tuned for the compound you pick.
          </p>
          {tyreRule.note && (
            <p className="text-yellow-500/80 text-xs mt-1">{tyreRule.note}</p>
          )}
          {driverMode === 'career' && !tyreRule.dryCompoundLocked && (
            <p className="text-yellow-500/80 text-xs mt-1">
              In career mode you pick a weekend tyre allocation (Softer, Balanced or Harder). The allocation sets how many sets of each compound you get, not which compounds exist. Pick the compound you are running, or leave Auto.
            </p>
          )}
        </div>

        <div>
          <SectionHeader title="Balance Target" />
          <div className="flex flex-wrap gap-2">
            {([
              ['neutral', 'Balanced'],
              ['more_front_grip', 'More Front Grip'],
              ['more_rear_grip', 'More Rear Grip'],
              ['maximum_downforce', 'Maximum Downforce'],
              ['increased_downforce', 'Increased Downforce'],
              ['increased_top_speed', 'Increased Top Speed'],
              ['maximum_top_speed', 'Maximum Top Speed'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setBalanceTarget(value)}
                className={`flex-1 basis-[calc(33.333%-0.34rem)] rounded-lg px-2 py-2 text-xs font-semibold border transition-colors ${
                  balanceTarget === value
                    ? 'border-[#E8284A] bg-[#E8284A]/10 text-white'
                    : 'border-gray-800 bg-gray-900 text-gray-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-gray-500 text-xs mt-1.5">
            Use the grip targets when the car understeers or oversteers. Use the downforce targets for slow, high-grip tracks and the top speed targets for long straights.
          </p>
        </div>

        {coachSuggestion && (
          <CoachSuggestionBanner
            suggestion={coachSuggestion}
            onUse={applyCoachSuggestion}
            onDismiss={dismissCoachSuggestion}
          />
        )}

        {coachValueCount > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8284A]/40 bg-[#E8284A]/5 px-4 py-2.5">
            <p className="text-xs text-gray-300">
              {coachValueCount} coach values will be applied to the next setup.
            </p>
            <button
              type="button"
              onClick={clearCoachValues}
              className="text-xs text-gray-400 hover:text-white shrink-0"
            >
              Clear
            </button>
          </div>
        )}

        <button
          onClick={generateRecommendation}
          disabled={!carClassId || !trackId || generating}
          className="w-full rounded-xl bg-[#E8284A] py-3 text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {generating ? 'Generating…' : 'Generate Setup'}
        </button>

        {error && (
          <div className="rounded-xl border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {carClassId && trackId && (
          <SubmitSetupForm
            carClassId={carClassId}
            trackId={trackId}
            conditions={conditions}
            sessionType={sessionType}
            discordId={session?.user?.discordId}
          />
        )}

        {recommendation && (
          <>
            <div>
              <div className="mb-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <SectionHeader title="Generated Setup" />
                  <div className="flex items-center gap-2 shrink-0">
                    <CopyButton
                      text={setupText}
                      label="Copy setup"
                      copiedLabel="Copied"
                      className="!rounded-lg !px-3 !py-2"
                    />
                    <button
                      type="button"
                      onClick={() => downloadSetupText(exportFileName, setupText)}
                      className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-[11px] font-semibold text-gray-300 hover:border-[#E8284A]/60 hover:text-white"
                    >
                      Export
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {recommendation.baseline_used
                      ? recommendation.model.includes('track-archetype')
                        ? 'Track-type default'
                        : 'Class default'
                      : `${Math.round(recommendation.confidence * 100)}% confidence`}
                  </p>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    {recommendation.baseline_used
                      ? 'This is a default baseline; there are not enough of your own setups on file yet.'
                      : 'Based on the community setups on file and how close they agree.'}
                  </p>
                </div>
              </div>

              {tyreChoiceInfo && (
                <div className="mb-2 rounded-xl border border-gray-800 bg-gray-900 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-widest text-gray-500">Tyre Choice</p>
                  <p className="text-white text-sm font-semibold mt-0.5">{tyreChoiceInfo.label}</p>
                  {tyreChoiceInfo.reason && (
                    <p className="text-gray-500 text-xs mt-0.5">{tyreChoiceInfo.reason}</p>
                  )}
                </div>
              )}

              {recommendation.parc_ferme_held_back && recommendation.parc_ferme_held_back.length > 0 && (
                <div className="mb-2 rounded-xl border border-yellow-800/60 bg-yellow-950/20 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-widest text-yellow-500/80">Parc fermé: held back</p>
                  <ul className="mt-1 space-y-0.5">
                    {recommendation.parc_ferme_held_back.map((m) => (
                      <li key={m.param_key} className="text-xs text-gray-300">
                        <span className="text-white">{setupParamLabel(m.param_key)}</span> {m.from} → {m.to}
                        {m.layer ? <span className="text-gray-500"> ({m.layer})</span> : null}
                      </li>
                    ))}
                  </ul>
                  <p className="text-gray-500 text-xs mt-1">
                    These sliders keep the base setup value because parc fermé does not allow them to change.
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-gray-800 overflow-hidden">
                {setupSections.map(
                  (section) => (
                    <div key={section.group}>
                      {section.label && (
                        <p className="px-4 pt-3 pb-1.5 bg-gray-900 text-gray-300 text-xs font-semibold uppercase tracking-widest">
                          {section.label}
                        </p>
                      )}
                      <table className="w-full text-sm">
                        <tbody>
                          {section.entries.map(([key, value]) => (
                            <tr key={key} className="border-t border-gray-800">
                              <td className="px-4 py-2.5 text-gray-400 text-xs">{setupParamLabel(key)}</td>
                              <td className="px-4 py-2.5 text-right text-white font-mono text-xs">
                                {value}
                                {recommendation.rationale[key]?.unit && (
                                  <span className="text-gray-600 ml-1">
                                    {recommendation.rationale[key].unit}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </div>

              {compareCandidates.length > 0 && (
                <select
                  value={compareSavedId}
                  onChange={(e) => setCompareSavedId(e.target.value)}
                  className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E8284A]"
                >
                  <option value="">Compare with saved setup…</option>
                  {compareCandidates.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label || `${s.track_name ?? 'Saved setup'} · ${s.conditions} · ${s.session_type.replace('_', ' ')}`}
                    </option>
                  ))}
                </select>
              )}

              {compareSaved && (
                <SetupDiffTable
                  current={recommendation.generated_setup}
                  saved={compareSaved.generated_setup}
                  units={setupUnits}
                  savedLabel={compareSaved.label || compareSaved.track_name || 'Saved setup'}
                />
              )}

              <SetupWhyPanel rationale={recommendation.rationale ?? {}} sections={setupSections} />
            </div>

            {(recommendation.balance_diagnosis || (recommendation.test_plan && recommendation.test_plan.length > 0)) && (
              <div className="space-y-3">
                <SectionHeader title="What Your Telemetry Says" />
                {recommendation.balance_diagnosis && (
                  <div className="rounded-xl border border-[#E8284A]/40 bg-[#E8284A]/5 px-4 py-3 text-sm text-white leading-relaxed">
                    {recommendation.balance_diagnosis}
                  </div>
                )}
                {recommendation.test_plan && recommendation.test_plan.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1.5">Test plan — change these on your next run, one at a time. After the run, mark each change as kept or reverted:</p>
                    <ol className="rounded-xl border border-gray-800 bg-gray-900 divide-y divide-gray-800">
                      {recommendation.test_plan.map((step, i) => {
                        const mark = recommendation.test_plan_results?.find((r) => r.param_key === step.param_key)?.outcome
                        return (
                          <li key={step.param_key} className="px-4 py-2.5 text-xs text-gray-300">
                            <span className="text-white font-semibold">{i + 1}. {setupParamLabel(step.param_key)}: {step.from} → {step.to}</span>
                            <span className="block text-gray-500 mt-0.5">{step.reason}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void markTestPlanStep(step.param_key, 'kept')}
                                disabled={markingTestPlan !== null}
                                aria-pressed={mark === 'kept'}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40 ${
                                  mark === 'kept'
                                    ? 'border-green-800 bg-green-950 text-green-400'
                                    : 'border-gray-700 bg-gray-950 text-gray-300 hover:border-green-800'
                                }`}
                              >
                                Kept
                              </button>
                              <button
                                type="button"
                                onClick={() => void markTestPlanStep(step.param_key, 'reverted')}
                                disabled={markingTestPlan !== null}
                                aria-pressed={mark === 'reverted'}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40 ${
                                  mark === 'reverted'
                                    ? 'border-red-800 bg-red-950 text-red-300'
                                    : 'border-gray-700 bg-gray-950 text-gray-300 hover:border-red-800'
                                }`}
                              >
                                Reverted
                              </button>
                              {mark && (
                                <span className="text-[11px] text-gray-500">
                                  Marked {mark} after the last run. Send feedback to use it.
                                </span>
                              )}
                            </span>
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {recommendation.ranked_setups && recommendation.ranked_setups.length > 1 && (
              <div>
                <SectionHeader title="Telemetry Setups Ranked" />
                <table className="w-full rounded-xl border border-gray-800 overflow-hidden text-xs">
                  <thead className="bg-gray-900 text-gray-400">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">#</th>
                      <th className="px-3 py-2 text-left font-medium">Best lap</th>
                      <th className="px-3 py-2 text-left font-medium">Gap</th>
                      <th className="px-3 py-2 text-left font-medium">Laps</th>
                      <th className="px-3 py-2 text-left font-medium">Front / rear wing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {recommendation.ranked_setups.map((r) => (
                      <tr key={r.rank}>
                        <td className="px-3 py-2 text-gray-300">{r.rank}</td>
                        <td className="px-3 py-2 text-white font-mono">{r.best_lap_seconds.toFixed(3)} s</td>
                        <td className="px-3 py-2 text-gray-300 font-mono">{r.gap_seconds === 0 ? '—' : `+${r.gap_seconds.toFixed(3)} s`}</td>
                        <td className="px-3 py-2 text-gray-400">{r.laps}</td>
                        <td className="px-3 py-2 text-gray-300 font-mono">{r.setup_values.front_wing_aero ?? '—'} / {r.setup_values.rear_wing_aero ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {recommendation.telemetry_insights &&
              recommendation.telemetry_insights.filter((line) => !line.startsWith('Tyre choice:')).length > 0 && (
              <div>
                <SectionHeader title="Telemetry Insights" />
                <ul className="rounded-xl border border-gray-800 bg-gray-900 divide-y divide-gray-800">
                  {recommendation.telemetry_insights
                    .filter((line) => !line.startsWith('Tyre choice:'))
                    .map((line, i) => (
                    <li key={i} className="px-4 py-2.5 text-xs text-gray-300 leading-relaxed">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3">
              {recommendation.saved_at ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-gray-300 truncate">
                    Saved{recommendation.label ? ` as "${recommendation.label}"` : ''}
                  </p>
                  <button
                    onClick={() => unsaveSetup(recommendation.id)}
                    className="text-xs text-red-400/80 hover:text-red-300 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={saveLabel}
                    onChange={(e) => setSaveLabel(e.target.value)}
                    maxLength={80}
                    placeholder="Name (optional)"
                    className="flex-1 min-w-0 rounded-lg bg-gray-950 border border-gray-800 px-3 py-2 text-white text-sm focus:outline-none focus:border-[#E8284A]"
                  />
                  <button
                    onClick={saveCurrentSetup}
                    disabled={savingSetup}
                    className="rounded-lg bg-[#E8284A] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                  >
                    {savingSetup ? 'Saving…' : 'Save'}
                  </button>
                </div>
              )}
            </div>

            <SetupFeedbackPanel
              recommendationId={recommendation.id}
              currentSetup={recommendation.generated_setup}
              discordId={session?.user?.discordId}
              parcFerme={parcFerme}
              onAdjusted={handleAdjusted}
            />
          </>
        )}
      </div>
    </div>
  )
}
