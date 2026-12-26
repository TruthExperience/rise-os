// src/lib/sportsboss/development.ts
//
// Pure rules for SportsBoss player development. No database or request code
// lives here, so the bot and the node tests share the same checks.
//
// Growth rule (one offseason):
//   - Dev trait, when set: Elite +4, Star +3, Impact +2, Normal +1.
//   - Otherwise class year: Freshman +4, Sophomore +3, Junior +2, Senior +1.
//   - Growth stops at the player's potential ceiling and never lowers overall.

export const PLAYER_OVERALL_MIN = 40
export const PLAYER_OVERALL_MAX = 99
export const PLAYER_POTENTIAL_MIN = 40
export const PLAYER_POTENTIAL_MAX = 99
export const DEVELOPMENT_FOCUS_MAX = 60

export const DEV_TRAIT_STEPS: Record<string, number> = {
  elite: 4,
  'x-factor': 4,
  superstar: 3,
  star: 3,
  impact: 2,
  normal: 1,
}

export const CLASS_YEAR_STEPS: Record<string, number> = {
  freshman: 4,
  sophomore: 3,
  junior: 2,
  senior: 1,
  graduate: 1,
}

export const CLASS_YEAR_LABELS: Record<string, string> = {
  freshman: 'Freshman',
  sophomore: 'Sophomore',
  junior: 'Junior',
  senior: 'Senior',
  graduate: 'Graduate',
}

/** Normalises the many class-year spellings in roster data (Fr., R-So., SR, …). */
export function normalizeClassYear(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim().toLowerCase().replace(/\./g, '')
  if (!raw) return null
  const withoutRedshirt = raw.startsWith('r-') ? raw.slice(2) : raw
  const map: Record<string, string> = {
    freshman: 'freshman',
    fr: 'freshman',
    frosh: 'freshman',
    rf: 'freshman',
    sophomore: 'sophomore',
    so: 'sophomore',
    rso: 'sophomore',
    junior: 'junior',
    jr: 'junior',
    rjr: 'junior',
    senior: 'senior',
    sr: 'senior',
    rsr: 'senior',
    graduate: 'graduate',
    grad: 'graduate',
    gr: 'graduate',
  }
  return map[withoutRedshirt] ?? map[raw] ?? null
}

export function normalizeDevTrait(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const key = value.trim().toLowerCase().replace(/[_\s]+/g, '-')
  if (!key) return null
  if (key === 'x-factor' || key === 'xfactor') return 'x-factor'
  if (key === 'college-star' || key === 'collegestar') return 'star'
  return key in DEV_TRAIT_STEPS ? key : null
}

/** Offseason growth for one player: dev trait first, then class year, else +1. */
export function growthFor(player: { dev_trait?: unknown; class_year?: unknown }): number {
  const trait = normalizeDevTrait(player.dev_trait)
  if (trait) return DEV_TRAIT_STEPS[trait]
  const year = normalizeClassYear(player.class_year)
  if (year) return CLASS_YEAR_STEPS[year]
  return 1
}

/**
 * Projected overall after one offseason: overall + growth, capped at
 * potential. Never lower than the current overall. Null when either is missing.
 */
export function projectOverall(input: {
  overall: number | null | undefined
  potential: number | null | undefined
  dev_trait?: unknown
  class_year?: unknown
}): number | null {
  if (input.overall == null || input.potential == null) return null
  const growth = growthFor(input)
  return Math.max(input.overall, Math.min(input.potential, input.overall + growth))
}

export interface DevelopmentInput {
  overall?: number
  potential?: number
  focus?: string | null
}

function parseIntInRange(
  raw: unknown,
  min: number,
  max: number
): { ok: true; value: number | undefined } | { ok: false } {
  if (raw === undefined || raw === null || raw === '') return { ok: true, value: undefined }
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim())
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) return { ok: false }
  return { ok: true, value: parsed }
}

/**
 * Validates a /development set input. Only the fields sent are returned; an
 * empty focus clears it.
 */
export function validateDevelopmentInput(
  input: Record<string, unknown>
): { ok: true; value: DevelopmentInput } | { ok: false; error: string } {
  const overall = parseIntInRange(input.overall, PLAYER_OVERALL_MIN, PLAYER_OVERALL_MAX)
  if (!overall.ok) {
    return {
      ok: false,
      error: `Overall must be a whole number from ${PLAYER_OVERALL_MIN} to ${PLAYER_OVERALL_MAX}.`,
    }
  }

  const potential = parseIntInRange(input.potential, PLAYER_POTENTIAL_MIN, PLAYER_POTENTIAL_MAX)
  if (!potential.ok) {
    return {
      ok: false,
      error: `Potential must be a whole number from ${PLAYER_POTENTIAL_MIN} to ${PLAYER_POTENTIAL_MAX}.`,
    }
  }

  let focus: string | null | undefined = undefined
  if (input.focus !== undefined && input.focus !== null) {
    const text = typeof input.focus === 'string' ? input.focus.replace(/\s+/g, ' ').trim() : String(input.focus).trim()
    if (text.length > DEVELOPMENT_FOCUS_MAX) {
      return { ok: false, error: `Focus must be ${DEVELOPMENT_FOCUS_MAX} characters or fewer.` }
    }
    focus = text === '' ? null : text
  }

  if (overall.value === undefined && potential.value === undefined && focus === undefined) {
    return { ok: false, error: 'Give at least one field to change: overall, potential or focus.' }
  }

  return { ok: true, value: { overall: overall.value, potential: potential.value, focus } }
}
