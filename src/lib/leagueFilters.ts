/**
 * Leagues that exist as platform scaffolding rather than as a real
 * competition.
 *
 * `pitboss` was created by hand while the platform was being set up (single
 * test account as its only member, named after the product itself). It is
 * public and "active" like a normal league, so anything that lists leagues has
 * to filter it out explicitly — otherwise it shows up in the public directory,
 * the Join-a-League picker and the incident-report picker as if it were a
 * league people race in.
 *
 * Keep this the only place that knows about it: the directory, /api/leagues
 * and the incident picker all read from here.
 */
export const PLACEHOLDER_LEAGUE_SLUGS: readonly string[] = ['pitboss']

export function isPlaceholderLeague(slug: string | null | undefined): boolean {
  const normalized = String(slug ?? '').trim().toLowerCase()
  return normalized.length > 0 && PLACEHOLDER_LEAGUE_SLUGS.includes(normalized)
}
