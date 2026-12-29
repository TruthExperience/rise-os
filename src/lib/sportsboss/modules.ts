// SportsBoss team-sport modules. The dashboard and the SportsBoss page both
// read this list so the two stay in sync. A module with no href has no page
// yet and opens its "Soon" tile on the SportsBoss page.
import type { SportFamily } from '@/lib/games/titles'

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
  /** Only show for these sport families. No list means every team sport. */
  families?: SportFamily[]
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
    id: 'standings',
    name: 'Standings',
    icon: '🏆',
    status: 'Open',
    description: 'Season standings from recorded results',
    href: '/sportsboss/standings',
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
    id: 'scouting',
    name: 'Scouting',
    icon: '🔍',
    status: 'Open',
    description: 'CFB 27 recruiting board for coaches',
    href: '/sportsboss/scouting',
    leagueScoped: true,
    families: ['cfb'],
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

/**
 * Modules to show for one sport family (or every module when the family is
 * not known yet). CFB-only modules such as Scouting drop out for other sports.
 */
export function sportsBossModulesFor(family?: SportFamily | null): SportsBossModule[] {
  if (!family) return SPORTSBOSS_MODULES
  return SPORTSBOSS_MODULES.filter(
    (module) => !module.families || module.families.includes(family)
  )
}

/** Link target for a module. Modules without a page open their SportsBoss tile. */
export function sportsBossModuleHref(module: SportsBossModule) {
  return module.href ?? `/sportsboss#${module.id}`
}
