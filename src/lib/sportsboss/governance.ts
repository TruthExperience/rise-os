// src/lib/sportsboss/governance.ts
//
// SportsBoss — the governance layer for team-sport leagues.
//
// The repo already defines what a league must publish (the governance packet in
// src/lib/games/governance.ts: constitution, bylaws, competition rules,
// roster/cap rules, draft or recruiting policy, conduct, discipline). SportsBoss
// is where the league uses those rules: members put motions (rule-change
// proposals) to a vote, and the bylaws say how they pass.
//
// This module is pure — no database, no network — so every rule can be tested
// with plain Node (`npm run test:sportsboss`). The database layer lives in
// ./data.ts.

export const MOTION_CATEGORIES = [
  'bylaws',
  'competition',
  'roster',
  'draft',
  'conduct',
  'discipline',
  'other',
] as const

export type MotionCategory = (typeof MOTION_CATEGORIES)[number]

export const MOTION_CATEGORY_LABELS: Record<MotionCategory, string> = {
  bylaws: 'Bylaws & amendments',
  competition: 'Competition rules',
  roster: 'Roster & cap rules',
  draft: 'Draft, recruiting & transfers',
  conduct: 'Code of conduct',
  discipline: 'Discipline & appeals',
  other: 'Other',
}

export const VOTE_THRESHOLDS = ['simple_majority', 'two_thirds', 'unanimous'] as const

export type VoteThreshold = (typeof VOTE_THRESHOLDS)[number]

export const VOTE_THRESHOLD_LABELS: Record<VoteThreshold, string> = {
  simple_majority: 'Simple majority',
  two_thirds: 'Two thirds',
  unanimous: 'Unanimous',
}

export const VOTE_CHOICES = ['yes', 'no', 'abstain'] as const

export type VoteChoice = (typeof VOTE_CHOICES)[number]

export const VOTE_CHOICE_LABELS: Record<VoteChoice, string> = {
  yes: 'Yes',
  no: 'No',
  abstain: 'Abstain',
}

export const MOTION_STATUSES = ['open', 'passed', 'failed', 'withdrawn'] as const

export type MotionStatus = (typeof MOTION_STATUSES)[number]

export const MOTION_STATUS_LABELS: Record<MotionStatus, string> = {
  open: 'Open for votes',
  passed: 'Passed',
  failed: 'Failed',
  withdrawn: 'Withdrawn',
}

export const MAX_TITLE = 120
export const MIN_TITLE = 4
export const MAX_BODY = 4000
export const MIN_BODY = 10

export function normalizeMotionCategory(value: unknown): MotionCategory {
  return typeof value === 'string' &&
    (MOTION_CATEGORIES as readonly string[]).includes(value)
    ? (value as MotionCategory)
    : 'other'
}

export function normalizeVoteThreshold(value: unknown): VoteThreshold {
  return typeof value === 'string' &&
    (VOTE_THRESHOLDS as readonly string[]).includes(value)
    ? (value as VoteThreshold)
    : 'simple_majority'
}

export function normalizeVoteChoice(value: unknown): VoteChoice | null {
  if (typeof value !== 'string') return null
  const choice = value.trim().toLowerCase()
  return (VOTE_CHOICES as readonly string[]).includes(choice)
    ? (choice as VoteChoice)
    : null
}

export interface MotionInput {
  title?: unknown
  body?: unknown
  category?: unknown
  threshold?: unknown
}

export type MotionValidation =
  | {
      ok: true
      title: string
      body: string
      category: MotionCategory
      threshold: VoteThreshold
    }
  | { ok: false; error: string }

export function validateMotionInput(input: MotionInput): MotionValidation {
  const title =
    typeof input.title === 'string'
      ? input.title.replace(/\s+/g, ' ').trim()
      : ''
  if (title.length < MIN_TITLE) {
    return {
      ok: false,
      error: `Give the motion a title of at least ${MIN_TITLE} characters.`,
    }
  }
  if (title.length > MAX_TITLE) {
    return {
      ok: false,
      error: `Keep the title to ${MAX_TITLE} characters or less.`,
    }
  }

  const body = typeof input.body === 'string' ? input.body.trim() : ''
  if (body.length < MIN_BODY) {
    return {
      ok: false,
      error: `Describe the motion in at least ${MIN_BODY} characters.`,
    }
  }
  if (body.length > MAX_BODY) {
    return {
      ok: false,
      error: `Keep the text to ${MAX_BODY} characters or less.`,
    }
  }

  if (
    input.category != null &&
    !(MOTION_CATEGORIES as readonly string[]).includes(String(input.category))
  ) {
    return {
      ok: false,
      error: `Category must be one of: ${MOTION_CATEGORIES.join(', ')}.`,
    }
  }

  if (
    input.threshold != null &&
    !(VOTE_THRESHOLDS as readonly string[]).includes(String(input.threshold))
  ) {
    return {
      ok: false,
      error: `Threshold must be one of: ${VOTE_THRESHOLDS.join(', ')}.`,
    }
  }

  return {
    ok: true,
    title,
    body,
    category: normalizeMotionCategory(input.category),
    threshold: normalizeVoteThreshold(input.threshold),
  }
}

export interface VoteLike {
  choice: VoteChoice | string
}

export interface VoteTally {
  yes: number
  no: number
  abstain: number
  /** Every ballot cast, including abstentions — what quorum counts. */
  total: number
  /** Yes + no — the votes the threshold is decided on. */
  decided: number
}

export function tallyVotes(votes: VoteLike[]): VoteTally {
  let yes = 0
  let no = 0
  let abstain = 0
  for (const vote of votes) {
    if (vote.choice === 'yes') yes += 1
    else if (vote.choice === 'no') no += 1
    else if (vote.choice === 'abstain') abstain += 1
  }
  return { yes, no, abstain, total: yes + no + abstain, decided: yes + no }
}

/**
 * Ballots needed for quorum: a simple majority of eligible voters, and never
 * fewer than one. A league with no eligible voters has no quorum at all.
 */
export function quorumRequired(eligibleCount: number): number {
  const eligible = Number.isFinite(eligibleCount)
    ? Math.max(0, Math.floor(eligibleCount))
    : 0
  if (eligible === 0) return 0
  return Math.max(1, Math.ceil(eligible / 2))
}

/**
 * Does yes carry the threshold against the decided votes (yes + no)?
 * Abstentions count toward quorum, not toward the threshold.
 *   simple_majority  yes > no
 *   two_thirds       yes >= 2/3 of (yes + no)
 *   unanimous        no === 0 and at least one yes
 */
export function thresholdMet(
  threshold: VoteThreshold,
  yes: number,
  no: number
): boolean {
  if (yes <= 0) return false
  switch (threshold) {
    case 'two_thirds':
      return yes * 3 >= (yes + no) * 2
    case 'unanimous':
      return no === 0
    case 'simple_majority':
    default:
      return yes > no
  }
}

export interface MotionEvaluation {
  yes: number
  no: number
  abstain: number
  ballotsCast: number
  decided: number
  eligibleCount: number
  quorumRequired: number
  quorumMet: boolean
  thresholdMet: boolean
  /** What closing the motion now would record. */
  outcome: 'passed' | 'failed'
  /** Yes as a share of the decided votes, 0–100. */
  percentYes: number
}

export function evaluateMotion(input: {
  threshold: VoteThreshold
  eligibleCount: number
  votes: VoteLike[]
}): MotionEvaluation {
  const tally = tallyVotes(input.votes)
  const quorum = quorumRequired(input.eligibleCount)
  const quorumMet = quorum > 0 && tally.total >= quorum
  const met = thresholdMet(input.threshold, tally.yes, tally.no)
  return {
    yes: tally.yes,
    no: tally.no,
    abstain: tally.abstain,
    ballotsCast: tally.total,
    decided: tally.decided,
    eligibleCount: Math.max(0, Math.floor(input.eligibleCount)),
    quorumRequired: quorum,
    quorumMet,
    thresholdMet: met,
    outcome: quorumMet && met ? 'passed' : 'failed',
    percentYes:
      tally.decided === 0
        ? 0
        : Math.round((tally.yes / tally.decided) * 100),
  }
}

/** One line a list, a Discord reply or an API response can show. */
export function describeEvaluation(
  evaluation: MotionEvaluation,
  threshold: VoteThreshold
): string {
  const parts = [
    `Yes ${evaluation.yes} · No ${evaluation.no} · Abstain ${evaluation.abstain}`,
    `Quorum ${evaluation.ballotsCast}/${evaluation.quorumRequired} ${evaluation.quorumMet ? 'met' : 'not met'}`,
    `${VOTE_THRESHOLD_LABELS[threshold]} ${evaluation.thresholdMet ? 'met' : 'not met'}`,
  ]
  if (evaluation.outcome === 'passed') parts.push('Passes')
  else if (!evaluation.quorumMet) parts.push('Fails — no quorum')
  else parts.push('Fails')
  return parts.join(' · ')
}

export function motionNumberLabel(motionNumber: number): string {
  return `M-${String(motionNumber).padStart(3, '0')}`
}

/** "M-003", "m3" or "3" into 3, or null when it is not a motion number. */
export function parseMotionNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
    return value
  }
  if (typeof value !== 'string') return null
  const match = value.trim().match(/^(?:m-?)?0*(\d+)$/i)
  if (!match) return null
  const n = Number(match[1])
  return Number.isInteger(n) && n > 0 ? n : null
}

export type VotePermission = { ok: true } | { ok: false; error: string }

export function canCastVote(input: {
  status: MotionStatus | string
  eligible: boolean
}): VotePermission {
  if (input.status !== 'open') {
    return {
      ok: false,
      error: `This motion is ${input.status} and no longer takes votes.`,
    }
  }
  if (!input.eligible) {
    return {
      ok: false,
      error: 'Only active coaches of this league can vote on its motions.',
    }
  }
  return { ok: true }
}

// ─── Governance packet cross-reference ────────────────────────────────────

/** A governance packet document, reduced to the code motions link to. */
export interface PacketDocumentLike {
  code: string
  /** When the league's PDF for this document was last uploaded, ISO time. */
  uploadedAt?: string | null
}

/**
 * Packet document codes that carry each motion category, in order of
 * preference. The first code the league's packet actually has wins, so one
 * mapping covers every sport family (CFB's RECRUIT and soccer's TRANSFER are
 * both the draft category; racing's SPORT and STWD stand in for competition
 * and discipline).
 */
const CATEGORY_PACKET_CODES: Record<MotionCategory, string[]> = {
  bylaws: ['BYLAW'],
  competition: ['COMP', 'SPORT'],
  roster: ['ROSTER', 'SQUAD'],
  draft: ['DRAFT', 'RECRUIT', 'TRANSFER'],
  conduct: ['COND'],
  discipline: ['DISC', 'STWD'],
  other: [],
}

/** The document code a passed motion of this category changes, or null. */
export function packetCodeForCategory(
  category: MotionCategory,
  documents: PacketDocumentLike[]
): string | null {
  const present = new Set(documents.map((doc) => doc.code.trim().toUpperCase()))
  for (const code of CATEGORY_PACKET_CODES[category] ?? []) {
    if (present.has(code)) return code
  }
  return null
}

/**
 * Is the "update this PDF" notice still due? It shows when the document has no
 * PDF yet, or its PDF was uploaded before the motion passed. A re-upload after
 * the motion passed clears it.
 */
export function packetUpdateDue(
  uploadedAt: string | null | undefined,
  decidedAt: string | null | undefined
): boolean {
  if (!uploadedAt || !decidedAt) return true
  const uploaded = Date.parse(uploadedAt)
  const decided = Date.parse(decidedAt)
  if (Number.isNaN(uploaded) || Number.isNaN(decided)) return true
  return uploaded < decided
}

export interface PassedMotionLike {
  motion_number: number
  title: string
  category: MotionCategory
  decided_at: string | null
}

export interface PacketUpdateNotice {
  motion_number: number
  title: string
  decided_at: string | null
}

/**
 * Groups passed motions under the packet document code each one changes.
 * Motions with no matching document (category `other`, or a code this packet
 * does not carry) are left out rather than shown against the wrong PDF.
 */
export function groupPassedMotionsByDocument(
  motions: PassedMotionLike[],
  documents: PacketDocumentLike[]
): Record<string, PacketUpdateNotice[]> {
  const uploadedByCode = new Map<string, string | null>()
  for (const doc of documents) {
    uploadedByCode.set(doc.code.trim().toUpperCase(), doc.uploadedAt ?? null)
  }
  const updates: Record<string, PacketUpdateNotice[]> = {}
  for (const motion of motions) {
    const code = packetCodeForCategory(motion.category, documents)
    if (!code) continue
    // A PDF uploaded after the motion passed already carries the change.
    if (!packetUpdateDue(uploadedByCode.get(code), motion.decided_at)) continue
    const list = updates[code] ?? []
    list.push({
      motion_number: motion.motion_number,
      title: motion.title,
      decided_at: motion.decided_at,
    })
    updates[code] = list
  }
  return updates
}

export type MotionAction = 'close' | 'withdraw'

export function canDecideMotion(
  status: MotionStatus | string,
  action: MotionAction | string
): boolean {
  if (status !== 'open') return false
  return action === 'close' || action === 'withdraw'
}
