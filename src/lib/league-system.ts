// Phase 3 league system helpers (pure, testable).
// Covers subscription tiers, league sovereignty, application rules and the
// onboarding wizard steps.

export const LEAGUE_TIERS = ['free', 'pro', 'enterprise', 'white_label'] as const
export type LeagueTier = (typeof LEAGUE_TIERS)[number]

export const LEAGUE_TIER_LABELS: Record<LeagueTier, string> = {
  free: 'Free',
  pro: 'Pro',
  enterprise: 'Enterprise',
  white_label: 'White Label',
}

export function normalizeLeagueTier(value: unknown): LeagueTier | null {
  if (typeof value !== 'string') return null
  const v = value.trim().toLowerCase()
  return (LEAGUE_TIERS as readonly string[]).includes(v) ? (v as LeagueTier) : null
}

// ─── Sovereignty and QA gate ────────────────────────────────────────────────

export const REQUIRED_SOVEREIGN_SLUGS = ['trl', 'wsc'] as const

export interface LeagueSovereigntyRow {
  id?: string
  name?: string | null
  slug: string | null
  isolated: boolean | null
}

export interface LeagueSovereignty {
  ok: boolean
  trl: boolean
  wsc: boolean
  unisolated: string[]
  blockers: string[]
}

export function evaluateLeagueSovereignty(
  leagues: LeagueSovereigntyRow[]
): LeagueSovereignty {
  const slugs = new Map<string, LeagueSovereigntyRow>()
  for (const league of leagues) {
    const key = String(league.slug ?? '').trim().toLowerCase()
    if (key) slugs.set(key, league)
  }
  const trl = slugs.has('trl')
  const wsc = slugs.has('wsc')
  const unisolated = leagues
    .filter((l) => l.isolated !== true)
    .map((l) => String(l.slug || l.name || l.id || 'unknown'))
  const blockers: string[] = []
  if (!trl) blockers.push('TRL league is missing')
  if (!wsc) blockers.push('WSC league is missing')
  if (unisolated.length > 0) {
    blockers.push(`Leagues not isolated: ${unisolated.join(', ')}`)
  }
  return { ok: blockers.length === 0, trl, wsc, unisolated, blockers }
}

// ─── Applications ───────────────────────────────────────────────────────────

export const APPLICATION_STATUSES = ['pending', 'approved', 'denied'] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export type ApplicationAction = 'approve' | 'deny'

export interface ApplicationLeague {
  id: string
  slug?: string | null
  is_public?: boolean | null
  pitboss_status?: string | null
  applications_open?: boolean | null
}

export type ApplicationValidation =
  | { ok: true; message: string }
  | { ok: false; status: number; error: string }

export const MAX_APPLICATION_MESSAGE = 1000

export function validateApplicationInput(input: {
  league: ApplicationLeague | null
  isMember: boolean
  hasPending: boolean
  message?: unknown
}): ApplicationValidation {
  const league = input.league
  if (!league) {
    return { ok: false, status: 404, error: 'League not found' }
  }
  if (String(league.slug ?? '').trim().toLowerCase() === 'pitboss') {
    return { ok: false, status: 404, error: 'League not found' }
  }
  if (league.is_public !== true) {
    return { ok: false, status: 403, error: 'This league is not open for applications' }
  }
  if (league.pitboss_status === 'inactive') {
    return { ok: false, status: 403, error: 'This league is not accepting applications' }
  }
  if (league.applications_open === false) {
    return { ok: false, status: 403, error: 'Applications are closed for this league' }
  }
  if (input.isMember) {
    return { ok: false, status: 409, error: 'You are already a member of this league' }
  }
  if (input.hasPending) {
    return { ok: false, status: 409, error: 'You already have a pending application for this league' }
  }
  let message = ''
  if (typeof input.message === 'string') {
    message = input.message.trim()
    if (message.length > MAX_APPLICATION_MESSAGE) {
      return {
        ok: false,
        status: 400,
        error: `Message must be ${MAX_APPLICATION_MESSAGE} characters or less`,
      }
    }
  }
  return { ok: true, message }
}

export interface DirectJoinLeague {
  id: string
  slug?: string | null
  is_public?: boolean | null
  pitboss_status?: string | null
  requires_application?: boolean | null
}

export type DirectJoinValidation =
  | { ok: true }
  | { ok: false; status: number; error: string }

// Direct self-service join is refused when a league uses applications.
export function validateDirectJoin(league: DirectJoinLeague | null): DirectJoinValidation {
  if (!league) {
    return { ok: false, status: 404, error: 'League not found' }
  }
  if (String(league.slug ?? '').trim().toLowerCase() === 'pitboss') {
    return { ok: false, status: 404, error: 'League not found' }
  }
  if (league.is_public !== true) {
    return { ok: false, status: 403, error: 'This league is not open for self-service joining' }
  }
  if (league.pitboss_status === 'inactive') {
    return { ok: false, status: 403, error: 'This league is not active' }
  }
  if (league.requires_application !== false) {
    return {
      ok: false,
      status: 403,
      error: 'This league uses applications. Apply from the league registry for commissioner approval.',
    }
  }
  return { ok: true }
}

export function canReviewApplication(
  status: ApplicationStatus | string,
  action: ApplicationAction | string
): boolean {
  if (status !== 'pending') return false
  return action === 'approve' || action === 'deny'
}

export function nextApplicationStatus(action: ApplicationAction): ApplicationStatus {
  return action === 'approve' ? 'approved' : 'denied'
}

// ─── Onboarding wizard ──────────────────────────────────────────────────────

export type SetupCheckStatus = 'done' | 'partial' | 'todo'

export interface SetupCheckLike {
  id: string
  group: string
  status: SetupCheckStatus
  detail?: string
}

export interface OnboardingStepDefinition {
  id: string
  title: string
  description: string
  checkIds: string[]
  checkPrefix?: string
  href?: string
}

export const ONBOARDING_STEPS: OnboardingStepDefinition[] = [
  {
    id: 'profile',
    title: 'League profile',
    description: 'Name, sport, logo and currency.',
    checkIds: ['basics', 'currency'],
    href: '/pitboss/admin/setup?league_id={leagueId}',
  },
  {
    id: 'discord',
    title: 'Discord server, roles and drivers',
    description: 'Link the Discord server, map roles and import drivers.',
    checkIds: ['discord_server', 'discord_channels', 'guardian', 'role_map', 'drivers'],
    href: '/pitboss/admin/setup?league_id={leagueId}',
  },
  {
    id: 'people',
    title: 'League leadership',
    description: 'At least one commissioner, owner or co-owner.',
    checkIds: ['admins'],
    href: '/pitboss/admin/setup?league_id={leagueId}',
  },
  {
    id: 'rulebook',
    title: 'Rulebook and exam',
    description: 'Upload the rulebook and generate certification questions.',
    checkIds: ['rulebook', 'cert_roles'],
    href: '/pitboss/cert/admin?league_id={leagueId}',
  },
  {
    id: 'competition',
    title: 'Competition setup',
    description: 'Teams, points or schedule, and sign-up rounds.',
    checkIds: ['teams', 'points', 'finance', 'schedule', 'signups'],
    href: '/pitboss/admin/setup?league_id={leagueId}',
  },
  {
    id: 'governance',
    title: 'Governance packet',
    description: 'Upload the required governance documents for this game.',
    checkIds: [],
    checkPrefix: 'packet_',
    href: '/league/{leagueId}/rules',
  },
  {
    id: 'live',
    title: 'Go live',
    description: 'Set status to Active and make the league public.',
    checkIds: ['live'],
    href: '/pitboss/admin/setup?league_id={leagueId}',
  },
]

export interface OnboardingStepState {
  id: string
  title: string
  description: string
  href: string | null
  status: SetupCheckStatus
  detail: string
  checksDone: number
  checksTotal: number
}

export function deriveOnboardingSteps(checks: SetupCheckLike[]): {
  steps: OnboardingStepState[]
  percent: number
} {
  const steps = ONBOARDING_STEPS.map((def) => {
    const matched = checks.filter((c) =>
      def.checkPrefix ? c.id.startsWith(def.checkPrefix) : def.checkIds.includes(c.id)
    )
    const done = matched.filter((c) => c.status === 'done').length
    const partial = matched.filter((c) => c.status === 'partial').length
    const total = matched.length
    let status: SetupCheckStatus = 'todo'
    if (total > 0 && done === total) status = 'done'
    else if (done > 0 || partial > 0) status = 'partial'
    const detail =
      total === 0
        ? 'No checks found'
        : `${done} of ${total} check${total === 1 ? '' : 's'} done`
    return {
      id: def.id,
      title: def.title,
      description: def.description,
      href: def.href ?? null,
      status,
      detail,
      checksDone: done,
      checksTotal: total,
    }
  })
  const score = steps.reduce(
    (sum, s) => sum + (s.status === 'done' ? 1 : s.status === 'partial' ? 0.5 : 0),
    0
  )
  const percent = steps.length === 0 ? 0 : Math.round((score / steps.length) * 100)
  return { steps, percent }
}
