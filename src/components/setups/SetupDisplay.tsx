'use client'

import { useState } from 'react'
import { setupParamLabel } from '@/lib/pitboss/setup-labels'

// Shared types and small UI pieces for the F1 25 setup generator page:
// copy/export text, diff against a saved setup, the "why these values"
// breakdown and the pending coach suggestion banner.

export interface SetupSection {
  group: string
  label: string
  entries: [string, number][]
}

export interface RationaleAdjustment {
  delta: number
  reason: string
  clamped: boolean
  layer?: string
}

export interface Rationale {
  value: number
  unit: string
  origin: string
  override_applied: boolean
  contributors: { submission_id: string; source_name: string | null; value: number; weight: number }[]
  adjustment?: RationaleAdjustment
  adjustments?: RationaleAdjustment[]
  baseline_value?: number
}

export interface CoachSuggestion {
  created_at: string
  track_id: string
  track_name: string | null
  car_class_id: string | null
  conditions: string | null
  session_type: string | null
  source_session_id: string | null
  values: Record<string, number>
  notes: { param_key: string; value: number; reason?: string }[]
}

export const COACH_SUGGESTION_KEY = 'rise-os.pitboss.setups.coach-suggestion'

export interface TyreChoiceInfo {
  label: string
  reason: string
}

/**
 * Reads the tyre choice line the recommend route writes first in
 * telemetry_insights: "Tyre choice: Medium. Dry race: ...". Saved setups keep
 * telemetry_insights, so the choice comes back with them without a new column.
 */
export function parseTyreChoiceInsight(insights?: string[] | null): TyreChoiceInfo | null {
  if (!Array.isArray(insights)) return null
  for (const line of insights) {
    if (typeof line !== 'string') continue
    const match = /^Tyre choice:\s*([^.]+)\.\s*(.*)$/.exec(line.trim())
    if (match) return { label: match[1].trim(), reason: match[2].trim() }
  }
  return null
}

/** Reads the pending coach suggestion written by the coaching panel. */
export function parseCoachSuggestion(raw: string | null): CoachSuggestion | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object' || typeof data.track_id !== 'string') return null

    const values: Record<string, number> = {}
    if (data.values && typeof data.values === 'object') {
      for (const [key, value] of Object.entries(data.values)) {
        if (typeof value === 'number' && Number.isFinite(value)) values[key] = value
      }
    }

    const notes = Array.isArray(data.notes)
      ? data.notes
          .filter(
            (n: any) =>
              n && typeof n.param_key === 'string' && typeof n.value === 'number' && Number.isFinite(n.value)
          )
          .map((n: any) => ({
            param_key: n.param_key as string,
            value: n.value as number,
            reason: typeof n.reason === 'string' && n.reason ? n.reason : undefined,
          }))
      : []

    if (Object.keys(values).length === 0 && notes.length === 0) return null

    return {
      created_at: typeof data.created_at === 'string' ? data.created_at : new Date().toISOString(),
      track_id: data.track_id,
      track_name: typeof data.track_name === 'string' ? data.track_name : null,
      car_class_id: typeof data.car_class_id === 'string' ? data.car_class_id : null,
      conditions: typeof data.conditions === 'string' ? data.conditions : null,
      session_type: typeof data.session_type === 'string' ? data.session_type : null,
      source_session_id: typeof data.source_session_id === 'string' ? data.source_session_id : null,
      values,
      notes,
    }
  } catch {
    return null
  }
}

function valueWithUnit(value: number, unit?: string): string {
  if (!unit) return String(value)
  const needsSpace = /^[a-zA-Z]/.test(unit)
  return `${value}${needsSpace ? ' ' : ''}${unit}`
}

/** Plain-text setup, grouped by the same sections the table shows. */
export function buildSetupText(
  sections: SetupSection[],
  units: Record<string, string>,
  heading?: string
): string {
  const lines: string[] = []
  if (heading) lines.push(heading, '')

  for (const section of sections) {
    if (section.label) lines.push(section.label)
    for (const [key, value] of section.entries) {
      lines.push(`${setupParamLabel(key)}: ${valueWithUnit(value, units[key])}`)
    }
    lines.push('')
  }

  return `${lines.join('\n').trim()}\n`
}

export function downloadSetupText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Collapsible list of every slider a layer moved, with each layer's reason. */
export function SetupWhyPanel({
  rationale,
  sections,
}: {
  rationale: Record<string, Rationale>
  sections: SetupSection[]
}) {
  const [open, setOpen] = useState(false)

  const rows: {
    key: string
    label: string
    baseline: number
    finalValue: number
    adjustments: RationaleAdjustment[]
  }[] = []

  for (const section of sections) {
    for (const [key, finalValue] of section.entries) {
      const r = rationale[key]
      if (!r) continue
      const adjustments =
        r.adjustments && r.adjustments.length > 0
          ? r.adjustments
          : r.adjustment
            ? [r.adjustment]
            : []
      if (adjustments.length === 0) continue

      const baseline =
        typeof r.baseline_value === 'number'
          ? r.baseline_value
          : finalValue - adjustments.reduce((sum, a) => sum + a.delta, 0)

      rows.push({ key, label: setupParamLabel(key), baseline, finalValue, adjustments })
    }
  }

  if (rows.length === 0) return null

  return (
    <div className="mt-2 rounded-xl border border-gray-800 bg-gray-900 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <div>
          <p className="text-white text-sm font-semibold">Why these values</p>
          <p className="text-gray-500 text-xs mt-0.5">
            {rows.length} slider{rows.length === 1 ? '' : 's'} moved from the base setup
          </p>
        </div>
        <span className="text-[#E8284A] text-lg">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <ul className="divide-y divide-gray-800 border-t border-gray-800">
          {rows.map((row) => (
            <li key={row.key} className="px-4 py-3">
              <p className="text-xs text-white font-semibold">
                {row.label}:{' '}
                <span className="font-mono text-gray-400">
                  {row.baseline} → {row.finalValue}
                </span>
              </p>
              <ul className="mt-1 space-y-1.5">
                {row.adjustments.map((a, i) => (
                  <li key={i} className="text-xs text-gray-400">
                    <span className="text-gray-300">{a.layer ? a.layer.replace(/_/g, ' ') : 'Adjustment'}</span>
                    <span className="font-mono text-gray-300">
                      {' '}
                      {a.delta > 0 ? '+' : ''}
                      {a.delta}
                    </span>
                    {a.clamped && <span className="text-yellow-500"> (limit reached)</span>}
                    <span className="block text-gray-500">{a.reason}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Table of slider differences between the current setup and a saved one. */
export function SetupDiffTable({
  current,
  saved,
  units,
  savedLabel,
}: {
  current: Record<string, number>
  saved: Record<string, number>
  units: Record<string, string>
  savedLabel: string
}) {
  const keys = Array.from(new Set([...Object.keys(saved), ...Object.keys(current)]))
  const rows = keys.map((key) => {
    const hasCurrent = typeof current[key] === 'number'
    const hasSaved = typeof saved[key] === 'number'
    const changed = !(hasCurrent && hasSaved && current[key] === saved[key])
    return {
      key,
      label: setupParamLabel(key),
      unit: units[key],
      hasCurrent,
      hasSaved,
      currentValue: current[key] as number | undefined,
      savedValue: saved[key] as number | undefined,
      changed,
    }
  })
  const changedCount = rows.filter((r) => r.changed).length
  const sorted = [...rows].sort((a, b) => Number(b.changed) - Number(a.changed))

  return (
    <div className="mt-2 rounded-xl border border-gray-800 overflow-hidden">
      <div className="px-4 py-3 bg-gray-900 flex items-center justify-between gap-2">
        <p className="text-white text-sm font-semibold truncate">Vs {savedLabel}</p>
        <p className="text-xs text-gray-500 shrink-0">
          {changedCount === 0
            ? 'No differences'
            : `${changedCount} difference${changedCount === 1 ? '' : 's'}`}
        </p>
      </div>
      {changedCount > 0 && (
        <table className="w-full text-xs">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-2 text-left font-medium">Slider</th>
              <th className="px-3 py-2 text-right font-medium">Saved</th>
              <th className="px-3 py-2 text-right font-medium">Current</th>
              <th className="px-4 py-2 text-right font-medium">Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {sorted.map((r) => {
              const change =
                r.changed && r.hasCurrent && r.hasSaved ? r.currentValue! - r.savedValue! : null
              return (
                <tr key={r.key} className={r.changed ? '' : 'opacity-40'}>
                  <td className="px-4 py-2 text-gray-400">
                    {r.label}
                    {r.unit && <span className="text-gray-600 ml-1">{r.unit}</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-gray-400 font-mono">
                    {r.hasSaved ? r.savedValue : '—'}
                  </td>
                  <td className="px-3 py-2 text-right text-white font-mono">
                    {r.hasCurrent ? r.currentValue : '—'}
                  </td>
                  <td
                    className={`px-4 py-2 text-right font-mono ${
                      change === null
                        ? 'text-gray-500'
                        : change > 0
                          ? 'text-green-400'
                          : 'text-red-400'
                    }`}
                  >
                    {change === null ? (r.changed ? 'new' : '—') : `${change > 0 ? '+' : ''}${change}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

/** Banner shown when the coaching panel left a setup suggestion. */
export function CoachSuggestionBanner({
  suggestion,
  onUse,
  onDismiss,
}: {
  suggestion: CoachSuggestion
  onUse: () => void
  onDismiss: () => void
}) {
  const items =
    suggestion.notes.length > 0
      ? suggestion.notes.map((n) => ({ key: n.param_key, value: n.value, reason: n.reason }))
      : Object.entries(suggestion.values).map(([key, value]) => ({
          key,
          value,
          reason: undefined as string | undefined,
        }))

  return (
    <div className="rounded-xl border border-[#E8284A]/40 bg-[#E8284A]/5 px-4 py-3 space-y-2.5">
      <div>
        <p className="text-white text-sm font-semibold">Coach suggestion ready from your faster laps</p>
        {suggestion.track_name && <p className="text-gray-500 text-xs mt-0.5">{suggestion.track_name}</p>}
      </div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.key} className="text-xs text-gray-300">
            <span className="text-gray-400">{setupParamLabel(item.key)}</span> →{' '}
            <span className="font-mono text-white">{item.value}</span>
            {item.reason && <span className="block text-gray-500">{item.reason}</span>}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onUse}
          className="flex-1 rounded-lg bg-[#E8284A] py-2 text-xs font-bold text-white"
        >
          Use in setup
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="flex-1 rounded-lg border border-gray-800 py-2 text-xs font-semibold text-gray-400"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
