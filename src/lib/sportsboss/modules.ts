// SportsBoss team-sport modules. The dashboard and the SportsBoss page both
// read this list so the two stay in sync. A module with no href has no page
// yet and opens its "Soon" tile on the SportsBoss page.
export interface SportsBossModule {
  id: string
  name: string
  icon: string
  status: string
  description: string
  /** Short extra line shown on the tile, e.g. the Discord bot names. */
  details?: string
  href?: string
  /** True when the page takes a league_id in the query string. */
  leagueScoped?: boolean
}

export const SPORTSBOSS_MODULES: SportsBossModule[] = [
  {
    id: 'season-ops',
    name: 'Season Ops',
    icon: '📅',
    status: 'Calendar',
    description: 'Team season schedules and weeks',
    href: '/sportsboss/calendar',
    leagueScoped: true,
  },
  {
    id: 'franchise',
    name: 'Franchise',
    icon: '🏟️',
    status: 'Open',
    description: 'Team franchises and rosters',
    href: '/sportsboss/franchise',
    leagueScoped: true,
  },
  {
    id: 'draft',
    name: 'Draft',
    icon: '📋',
    status: 'Open',
    description: 'Rookie and free-agent drafts',
    href: '/sportsboss/draft',
    leagueScoped: true,
  },
  {
    id: 'discord',
    name: 'Discord',
    icon: '💬',
    status: 'Open',
    description: 'Discord bots and commands for the league',
    details: 'PitBoss · Rise Dynasty',
    href: '/sportsboss/discord',
  },
  {
    id: 'coaching',
    name: 'Coaching',
    icon: '🎯',
    status: 'Open',
    description: 'Coach tools and staff',
    href: '/sportsboss/coaching',
    leagueScoped: true,
  },
]

/** Link target for a module. Modules without a page open their SportsBoss tile. */
export function sportsBossModuleHref(module: SportsBossModule) {
  return module.href ?? `/sportsboss#${module.id}`
}
