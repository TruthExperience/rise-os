// src/lib/sportsboss/league-audit-data.ts
//
// Server data access for the Rise Dynasty `/league` audit commands:
//
//   /league roster-audit         active roster players and the recruiting board
//   /league player-history-audit drafts and picks, applied development and
//                                league history records
//
// Read-only: every function returns the rows the pure audit helpers in
// src/lib/dynasty/league-tools.ts count. Nothing is changed here.

import { createAdminClient } from '@/lib/supabase/server'
import { sportFamilyOf } from '@/lib/games/titles'
import type { Result } from '@/lib/dynasty/store'
import type { AuditPlayer } from '@/lib/dynasty/league-tools'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

const PAGE = 1000

export interface AuditProspectRow {
  id: string
  name: string
  position: string
  stars: number | null
  status: string
  team_id: string | null
  recruit_class: string | null
}

export interface RosterAuditLoad {
  players: AuditPlayer[]
  /** The recruiting board rows for CFB leagues, or null for other sports. */
  prospects: AuditProspectRow[] | null
}

/**
 * Active players for the league (or one franchise), with the columns the
 * roster audit checks, plus the recruiting board for CFB leagues.
 */
export async function loadRosterAudit(
  leagueId: string,
  scope: { franchiseId: string | null; teamId: string | null } | null
): Promise<Result<RosterAuditLoad>> {
  const players: AuditPlayer[] = []

  if (!scope || scope.franchiseId) {
    for (let from = 0; ; from += PAGE) {
      let query = db()
        .from('players')
        .select('name, position, ovr, dev_trait, class_year, franchise_id, status')
        .eq('league_id', leagueId)
      if (scope?.franchiseId) query = query.eq('franchise_id', scope.franchiseId)
      const { data, error } = await query
        .order('name', { ascending: true })
        .range(from, from + PAGE - 1)
      if (error) {
        console.error('[league audit] roster read failed:', error)
        return { ok: false, error: `Couldn't read the roster (${error.message}).` }
      }
      const page = (data ?? []) as (AuditPlayer & { status: string | null })[]
      for (const row of page) {
        if (row.status && row.status !== 'active') continue
        players.push({
          name: row.name ?? '',
          position: row.position ?? null,
          ovr: row.ovr ?? null,
          dev_trait: row.dev_trait ?? null,
          class_year: row.class_year ?? null,
          franchise_id: row.franchise_id ?? null,
        })
      }
      if (page.length < PAGE) break
    }
  }

  const { data: league, error: leagueError } = await db()
    .from('leagues')
    .select('sport')
    .eq('id', leagueId)
    .maybeSingle()
  if (leagueError) {
    console.error('[league audit] league read failed:', leagueError)
    return { ok: false, error: `Couldn't read the league (${leagueError.message}).` }
  }

  let prospects: AuditProspectRow[] | null = null
  if (sportFamilyOf(league?.sport ?? null) === 'cfb') {
    let query = db()
      .from('sportsboss_prospects')
      .select('id, name, position, stars, status, team_id, recruit_class')
      .eq('league_id', leagueId)
    if (scope?.teamId) query = query.eq('team_id', scope.teamId)
    const { data, error } = await query.order('name', { ascending: true })
    if (error) {
      console.error('[league audit] recruiting board read failed:', error)
      return { ok: false, error: `Couldn't read the recruiting board (${error.message}).` }
    }
    prospects = (data ?? []) as AuditProspectRow[]
  }

  return { ok: true, value: { players, prospects } }
}

export interface HistoryAuditLoad {
  drafts: { id: string; season_number: number; status: string }[]
  picks: { player_name: string; position: string | null }[]
  developmentRows: number
  devAppliedBySeason: Record<string, number>
}

/** Drafts, picks and applied player development for one league. */
export async function loadPlayerHistoryAudit(leagueId: string): Promise<Result<HistoryAuditLoad>> {
  const { data: draftRows, error: draftError } = await db()
    .from('sportsboss_drafts')
    .select('id, season_number, status')
    .eq('league_id', leagueId)
    .order('season_number', { ascending: true })
  if (draftError) {
    console.error('[league audit] draft read failed:', draftError)
    return { ok: false, error: `Couldn't read the drafts (${draftError.message}).` }
  }
  const drafts = (draftRows ?? []) as HistoryAuditLoad['drafts']

  let picks: HistoryAuditLoad['picks'] = []
  if (drafts.length > 0) {
    const { data: pickRows, error: pickError } = await db()
      .from('sportsboss_draft_picks')
      .select('player_name, position')
      .in(
        'draft_id',
        drafts.map((draft) => draft.id)
      )
    if (pickError) {
      console.error('[league audit] draft pick read failed:', pickError)
      return { ok: false, error: `Couldn't read the draft picks (${pickError.message}).` }
    }
    picks = (pickRows ?? []) as HistoryAuditLoad['picks']
  }

  const appliedSeasons: (number | null)[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from('sportsboss_player_development')
      .select('applied_season')
      .eq('league_id', leagueId)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) {
      console.error('[league audit] development read failed:', error)
      return { ok: false, error: `Couldn't read player development (${error.message}).` }
    }
    const page = (data ?? []) as { applied_season: number | null }[]
    for (const row of page) appliedSeasons.push(row.applied_season ?? null)
    if (page.length < PAGE) break
  }

  const devAppliedBySeason: Record<string, number> = {}
  for (const season of appliedSeasons) {
    if (season == null) continue
    const key = String(season)
    devAppliedBySeason[key] = (devAppliedBySeason[key] ?? 0) + 1
  }

  return {
    ok: true,
    value: {
      drafts,
      picks,
      developmentRows: appliedSeasons.length,
      devAppliedBySeason,
    },
  }
}
