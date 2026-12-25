// src/lib/sportsboss/draft.ts
//
// Pure rules for the SportsBoss Draft module: input checks and the pick order
// maths. No database or request code lives here, so the API and the page can
// both use these helpers and the rules can be tested with plain Node.

export const DRAFT_NAME_MAX = 80
export const DRAFT_NAME_MIN = 2
export const DRAFT_PLAYER_MAX = 60
export const DRAFT_PLAYER_MIN = 2
export const DRAFT_POSITION_MAX = 12
export const DRAFT_MAX_ROUNDS = 20
export const DRAFT_MIN_ROUNDS = 1
export const DEFAULT_DRAFT_ROUNDS = 3

export interface DraftTeamRef {
  id: string | null
  name: string
}

export interface DraftPickSlot {
  round: number
  pickInRound: number
  teamIndex: number
}

function cleanText(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : ''
}

export function validateDraftInput(input: {
  name?: unknown
  rounds?: unknown
}): { ok: true; name: string; rounds: number } | { ok: false; error: string } {
  const name = cleanText(input.name)
  if (name.length < DRAFT_NAME_MIN) {
    return { ok: false, error: 'Give the draft a name of at least 2 characters.' }
  }
  if (name.length > DRAFT_NAME_MAX) {
    return { ok: false, error: `Draft name must be ${DRAFT_NAME_MAX} characters or fewer.` }
  }

  let rounds = DEFAULT_DRAFT_ROUNDS
  if (input.rounds !== undefined && input.rounds !== null && input.rounds !== '') {
    const parsed =
      typeof input.rounds === 'number' ? input.rounds : Number(String(input.rounds).trim())
    if (!Number.isInteger(parsed) || parsed < DRAFT_MIN_ROUNDS || parsed > DRAFT_MAX_ROUNDS) {
      return {
        ok: false,
        error: `Rounds must be a whole number from ${DRAFT_MIN_ROUNDS} to ${DRAFT_MAX_ROUNDS}.`,
      }
    }
    rounds = parsed
  }

  return { ok: true, name, rounds }
}

export function validatePickInput(input: {
  player_name?: unknown
  position?: unknown
}): { ok: true; playerName: string; position: string | null } | { ok: false; error: string } {
  const playerName = cleanText(input.player_name)
  if (playerName.length < DRAFT_PLAYER_MIN) {
    return { ok: false, error: 'Enter the player name (at least 2 characters).' }
  }
  if (playerName.length > DRAFT_PLAYER_MAX) {
    return { ok: false, error: `Player name must be ${DRAFT_PLAYER_MAX} characters or fewer.` }
  }

  const position = cleanText(input.position).toUpperCase()
  if (position.length > DRAFT_POSITION_MAX) {
    return { ok: false, error: `Position must be ${DRAFT_POSITION_MAX} characters or fewer.` }
  }

  return { ok: true, playerName, position: position === '' ? null : position }
}

/** How many picks the whole draft has: every team picks once per round. */
export function totalPicks(teamCount: number, rounds: number): number {
  if (teamCount <= 0 || rounds <= 0) return 0
  return teamCount * rounds
}

/**
 * Which round, which pick in that round, and which team slot a pick number
 * belongs to. Pick 1 is round 1 pick 1; the order repeats every round (not a
 * snake draft). Returns null for a pick number below 1.
 */
export function pickSlot(teamCount: number, pickNumber: number): DraftPickSlot | null {
  if (teamCount <= 0 || !Number.isInteger(pickNumber) || pickNumber < 1) return null
  const index = pickNumber - 1
  return {
    round: Math.floor(index / teamCount) + 1,
    pickInRound: (index % teamCount) + 1,
    teamIndex: index % teamCount,
  }
}

/** The team on the clock for a pick number, or null when the draft is done. */
export function onClock(
  order: DraftTeamRef[],
  pickNumber: number,
  rounds: number
): DraftTeamRef | null {
  if (order.length === 0) return null
  if (pickNumber < 1 || pickNumber > totalPicks(order.length, rounds)) return null
  const slot = pickSlot(order.length, pickNumber)
  if (!slot) return null
  return order[slot.teamIndex] ?? null
}

/** "R1 · P3" label for a pick. */
export function pickLabel(round: number, pickInRound: number): string {
  return `R${round} · P${pickInRound}`
}

/** Reads team_order jsonb safely: keeps only entries with a non-empty name. */
export function readTeamOrder(raw: unknown): DraftTeamRef[] {
  if (!Array.isArray(raw)) return []
  const order: DraftTeamRef[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue
    const { id, name } = item as { id?: unknown; name?: unknown }
    if (typeof name !== 'string') continue
    const cleaned = cleanText(name)
    if (cleaned === '') continue
    order.push({ id: typeof id === 'string' && id !== '' ? id : null, name: cleaned })
  }
  return order
}
