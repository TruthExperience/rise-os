// src/lib/sportsboss/disputes.ts
//
// Pure rules for SportsBoss league disputes (rise_os.sportsboss_disputes).
// A coach opens a case; staff assign it and record a decision. No database or
// request code lives here, so the bot and the node tests share the same checks.

export const DISPUTE_CATEGORIES = ['game', 'roster', 'rules', 'conduct', 'other'] as const
export type DisputeCategory = (typeof DISPUTE_CATEGORIES)[number]

export const DISPUTE_CATEGORY_LABELS: Record<DisputeCategory, string> = {
  game: 'Game result',
  roster: 'Roster',
  rules: 'Rules',
  conduct: 'Conduct',
  other: 'Other',
}

export const DISPUTE_STATUSES = ['open', 'assigned', 'resolved', 'dismissed'] as const
export type DisputeStatus = (typeof DISPUTE_STATUSES)[number]

export const DISPUTE_STATUS_LABELS: Record<DisputeStatus, string> = {
  open: 'Open',
  assigned: 'Assigned',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
}

export const DISPUTE_OUTCOMES = ['resolved', 'dismissed'] as const
export type DisputeOutcome = (typeof DISPUTE_OUTCOMES)[number]

export const DISPUTE_TITLE_MIN = 4
export const DISPUTE_TITLE_MAX = 120
export const DISPUTE_BODY_MIN = 4
export const DISPUTE_BODY_MAX = 2000
export const DISPUTE_DECISION_MIN = 2
export const DISPUTE_DECISION_MAX = 1000

function cleanText(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/[ \t]+/g, ' ').trim() : ''
}

function cleanBody(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function normalizeDisputeCategory(value: unknown): DisputeCategory {
  const key = cleanText(value).toLowerCase()
  return (DISPUTE_CATEGORIES as readonly string[]).includes(key)
    ? (key as DisputeCategory)
    : 'other'
}

export function normalizeDisputeStatus(value: unknown): DisputeStatus | null {
  const key = cleanText(value).toLowerCase()
  return (DISPUTE_STATUSES as readonly string[]).includes(key) ? (key as DisputeStatus) : null
}

export function normalizeDisputeOutcome(value: unknown): DisputeOutcome | null {
  const key = cleanText(value).toLowerCase()
  return (DISPUTE_OUTCOMES as readonly string[]).includes(key) ? (key as DisputeOutcome) : null
}

export function disputeNumberLabel(n: number): string {
  return `D-${String(n).padStart(3, '0')}`
}

/** Accepts D-001, d12, 001 or 7. */
export function parseDisputeNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null
  }
  if (typeof value !== 'string') return null
  const match = value.trim().toLowerCase().match(/^d?[-\s]?0*(\d{1,6})$/)
  if (!match) return null
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function validateDisputeInput(input: {
  title?: unknown
  body?: unknown
  category?: unknown
}): { ok: true; value: { title: string; body: string; category: DisputeCategory } } | { ok: false; error: string } {
  const title = cleanText(input.title)
  if (title.length < DISPUTE_TITLE_MIN) {
    return { ok: false, error: `Give a title (${DISPUTE_TITLE_MIN}–${DISPUTE_TITLE_MAX} characters).` }
  }
  if (title.length > DISPUTE_TITLE_MAX) {
    return { ok: false, error: `Title must be ${DISPUTE_TITLE_MAX} characters or fewer.` }
  }

  const body = cleanBody(input.body)
  if (body.length < DISPUTE_BODY_MIN) {
    return {
      ok: false,
      error: `Describe the dispute (${DISPUTE_BODY_MIN}–${DISPUTE_BODY_MAX} characters).`,
    }
  }
  if (body.length > DISPUTE_BODY_MAX) {
    return { ok: false, error: `Details must be ${DISPUTE_BODY_MAX} characters or fewer.` }
  }

  return {
    ok: true,
    value: { title, body, category: normalizeDisputeCategory(input.category) },
  }
}

/** A case only takes a decision while it is still open or assigned. */
export function canDecideDispute(status: DisputeStatus): boolean {
  return status === 'open' || status === 'assigned'
}

export function validateDisputeDecision(input: {
  decision?: unknown
  outcome?: unknown
}): { ok: true; value: { decision: string; outcome: DisputeOutcome } } | { ok: false; error: string } {
  const decision = cleanText(input.decision)
  if (decision.length < DISPUTE_DECISION_MIN) {
    return {
      ok: false,
      error: `Give the decision (${DISPUTE_DECISION_MIN}–${DISPUTE_DECISION_MAX} characters).`,
    }
  }
  if (decision.length > DISPUTE_DECISION_MAX) {
    return { ok: false, error: `Decision must be ${DISPUTE_DECISION_MAX} characters or fewer.` }
  }

  let outcome: DisputeOutcome = 'resolved'
  if (input.outcome !== undefined && input.outcome !== null && input.outcome !== '') {
    const normalized = normalizeDisputeOutcome(input.outcome)
    if (!normalized) {
      return { ok: false, error: 'Outcome must be resolved or dismissed.' }
    }
    outcome = normalized
  }

  return { ok: true, value: { decision, outcome } }
}
