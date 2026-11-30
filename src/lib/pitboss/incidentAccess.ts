/**
 * Who may file an incident report.
 *
 * Every league accepts a report from any of its members, except the ones that
 * restrict submissions to privileged roles. That rule is enforced by
 * POST /api/pitboss/incidents, and this module is the single source of truth so
 * the league picker on /pitboss/incidents can't offer a league the API would
 * reject — or hide one it would accept.
 *
 * Only the restriction itself is league-specific. Names, membership and roles
 * all come from the database (see /api/pitboss/me/leagues), so adding a league
 * needs no edit here.
 */

import { isPlaceholderLeague } from '@/lib/leagueFilters'

// Truth Racing League. Its charter limits incident reports to the roles below.
export const INCIDENT_RESTRICTED_LEAGUE_IDS: readonly string[] = [
  '3a005e8d-c35f-4a57-aa27-c59c0c3812e2',
]

// Incident reports are a racing-league process — dynasty leagues (sport
// 'cfb') don't run one here, so they're never offered as a place to file.
export const INCIDENT_LEAGUE_SPORT = 'sim_racing'

/**
 * Whether a league runs incident reports at all.
 *
 * Racing leagues only, and never platform scaffolding: the "pitboss"
 * placeholder league is filtered out just like it is everywhere else.
 */
export function isIncidentLeague(league: {
  sport?: string | null
  slug?: string | null
}): boolean {
  if (league.sport !== INCIDENT_LEAGUE_SPORT) return false
  return !isPlaceholderLeague(league.slug)
}

export const INCIDENT_PRIVILEGED_ROLES: readonly string[] = [
  'team_principal',
  'sporting_director',
  'commissioner',
  'head_steward',
]

/** True when the league only accepts reports from privileged roles. */
export function isIncidentSubmissionRestricted(leagueId: string): boolean {
  return INCIDENT_RESTRICTED_LEAGUE_IDS.includes(leagueId)
}

/**
 * Whether a member with this role may file a report in this league.
 *
 * `role` is the raw `pitboss.driver_leagues.role` value, which can be a
 * comma-separated list (e.g. "commissioner, head_steward").
 */
export function canFileIncidentReport(
  leagueId: string,
  role: string | null | undefined,
): boolean {
  if (!isIncidentSubmissionRestricted(leagueId)) return true

  const roles = String(role ?? '')
    .split(',')
    .map((r) => r.trim().toLowerCase())

  return roles.some((r) => INCIDENT_PRIVILEGED_ROLES.includes(r))
}
