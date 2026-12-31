// src/lib/sportsboss/scouting.ts
//
// Pure rules for the SportsBoss Scouting board (CFB 27): position list,
// recruiting status list and input cleaning/validation. No database or request
// code lives here, so the API, the Discord bot and the node tests share the
// same checks.

export const SCOUT_POSITIONS = [
  'QB',
  'RB',
  'WR',
  'TE',
  'OL',
  'DL',
  'LB',
  'CB',
  'S',
  'K',
  'P',
  'ATH',
] as const

export const PROSPECT_STATUSES = [
  'target',
  'offered',
  'committed',
  'signed',
  'dropped',
] as const

export type ProspectStatus = (typeof PROSPECT_STATUSES)[number]

export const PROSPECT_STATUS_LABELS: Record<ProspectStatus, string> = {
  target: 'Target',
  offered: 'Offered',
  committed: 'Committed',
  signed: 'Signed',
  dropped: 'Dropped',
}

export const PROSPECT_NAME_MIN = 2
export const PROSPECT_NAME_MAX = 60
export const PROSPECT_POSITION_MAX = 8
export const PROSPECT_CLASS_MAX = 12
export const PROSPECT_HEIGHT_MAX = 12
export const PROSPECT_PLACE_MAX = 60
export const PROSPECT_NOTES_MAX = 1000
export const PROSPECT_STARS_MIN = 1
export const PROSPECT_STARS_MAX = 5
export const PROSPECT_PRIORITY_MIN = 1
export const PROSPECT_PRIORITY_MAX = 5
export const PROSPECT_WEIGHT_MIN = 100
export const PROSPECT_WEIGHT_MAX = 500

export interface ProspectFields {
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
}

export type ProspectPatch = Partial<ProspectFields>

function cleanText(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : ''
}

function optionalText(raw: unknown, max: number): string | null {
  const text = cleanText(raw)
  if (text === '') return null
  return text.length > max ? text.slice(0, max) : text
}

export function normalizeProspectStatus(value: unknown): ProspectStatus | null {
  if (typeof value !== 'string') return null
  const key = value.trim().toLowerCase() as ProspectStatus
  return (PROSPECT_STATUSES as readonly string[]).includes(key) ? key : null
}

function parseIntInRange(
  raw: unknown,
  min: number,
  max: number
): { ok: true; value: number | null } | { ok: false } {
  if (raw === undefined || raw === null || raw === '') return { ok: true, value: null }
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim())
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) return { ok: false }
  return { ok: true, value: parsed }
}

/**
 * Full input for a new prospect. Name and position are required; every other
 * field is optional and comes back clean (null when empty).
 */
export function validateProspectInput(
  input: Record<string, unknown>
): { ok: true; value: ProspectFields } | { ok: false; error: string } {
  return validateProspect(input, { requireName: true })
}

/**
 * Partial input for an edit. Only the keys the caller sent are changed, so a
 * Discord `/scout update status:committed` does not clear the notes.
 */
export function validateProspectPatch(
  input: Record<string, unknown>
): { ok: true; value: ProspectPatch } | { ok: false; error: string } {
  const result = validateProspect(input, { requireName: false })
  if (!result.ok) return result

  const patch: ProspectPatch = {}
  const fields = result.value
  if (input.name !== undefined) patch.name = fields.name
  if (input.position !== undefined) patch.position = fields.position
  if (input.recruit_class !== undefined) patch.recruit_class = fields.recruit_class
  if (input.stars !== undefined) patch.stars = fields.stars
  if (input.height !== undefined) patch.height = fields.height
  if (input.weight !== undefined) patch.weight = fields.weight
  if (input.hometown !== undefined) patch.hometown = fields.hometown
  if (input.state !== undefined) patch.state = fields.state
  if (input.status !== undefined) patch.status = fields.status
  if (input.priority !== undefined) patch.priority = fields.priority
  if (input.notes !== undefined) patch.notes = fields.notes

  if (Object.keys(patch).length === 0) {
    return { ok: false, error: 'Give at least one field to change (status, stars, notes, …).' }
  }
  return { ok: true, value: patch }
}

function validateProspect(
  input: Record<string, unknown>,
  options: { requireName: boolean }
): { ok: true; value: ProspectFields } | { ok: false; error: string } {
  const name = cleanText(input.name)
  if (options.requireName) {
    if (name.length < PROSPECT_NAME_MIN) {
      return { ok: false, error: 'Enter the prospect name (at least 2 characters).' }
    }
    if (name.length > PROSPECT_NAME_MAX) {
      return { ok: false, error: `Prospect name must be ${PROSPECT_NAME_MAX} characters or fewer.` }
    }
  } else if (name !== '') {
    if (name.length < PROSPECT_NAME_MIN) {
      return { ok: false, error: 'Prospect name must be at least 2 characters.' }
    }
    if (name.length > PROSPECT_NAME_MAX) {
      return { ok: false, error: `Prospect name must be ${PROSPECT_NAME_MAX} characters or fewer.` }
    }
  }

  const position = cleanText(input.position).toUpperCase()
  if (options.requireName || input.position !== undefined) {
    if (position === '') {
      return { ok: false, error: 'Enter the prospect position, e.g. QB or EDGE.' }
    }
    if (position.length > PROSPECT_POSITION_MAX) {
      return { ok: false, error: `Position must be ${PROSPECT_POSITION_MAX} characters or fewer.` }
    }
  }

  const statusRaw = input.status
  let status: ProspectStatus = 'target'
  if (statusRaw !== undefined && statusRaw !== null && statusRaw !== '') {
    const normalized = normalizeProspectStatus(statusRaw)
    if (!normalized) {
      return {
        ok: false,
        error: `Status must be one of: ${PROSPECT_STATUSES.join(', ')}.`,
      }
    }
    status = normalized
  }

  const stars = parseIntInRange(input.stars, PROSPECT_STARS_MIN, PROSPECT_STARS_MAX)
  if (!stars.ok) {
    return {
      ok: false,
      error: `Stars must be a whole number from ${PROSPECT_STARS_MIN} to ${PROSPECT_STARS_MAX}.`,
    }
  }

  const priority = parseIntInRange(input.priority, PROSPECT_PRIORITY_MIN, PROSPECT_PRIORITY_MAX)
  if (!priority.ok) {
    return {
      ok: false,
      error: `Priority must be a whole number from ${PROSPECT_PRIORITY_MIN} to ${PROSPECT_PRIORITY_MAX}.`,
    }
  }

  const weight = parseIntInRange(input.weight, PROSPECT_WEIGHT_MIN, PROSPECT_WEIGHT_MAX)
  if (!weight.ok) {
    return {
      ok: false,
      error: `Weight must be a whole number from ${PROSPECT_WEIGHT_MIN} to ${PROSPECT_WEIGHT_MAX} pounds.`,
    }
  }

  return {
    ok: true,
    value: {
      name,
      position,
      recruit_class: optionalText(input.recruit_class, PROSPECT_CLASS_MAX),
      stars: stars.value,
      height: optionalText(input.height, PROSPECT_HEIGHT_MAX),
      weight: weight.value,
      hometown: optionalText(input.hometown, PROSPECT_PLACE_MAX),
      state: optionalText(input.state, PROSPECT_PLACE_MAX),
      status,
      priority: priority.value,
      notes: optionalText(input.notes, PROSPECT_NOTES_MAX),
    },
  }
}
