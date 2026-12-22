// Phase 2 bidirectional role sync. Platform admins only.
//
// POST { league_id, direction: "to_discord" | "from_discord" | "both", apply }
// - to_discord: push PitBoss role flags to Discord roles.
// - from_discord: pull Discord roles into PitBoss role flags.
// - both: push first, then pull.
// Preview (apply:false) writes nothing to Discord or PitBoss, and every run
// is recorded in pitboss.role_sync_runs.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import {
  pullLeagueRolesFromDiscord,
  pushLeagueRolesToDiscord,
  recordRoleSyncRun,
  type PullRoleSyncResult,
  type PushRoleSyncResult,
} from '@/lib/pitboss/role-sync'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 60

const noStore = { 'Cache-Control': 'no-store' }

type Direction = 'to_discord' | 'from_discord' | 'both'
const DIRECTIONS: Direction[] = ['to_discord', 'from_discord', 'both']

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  const direction = body?.direction as Direction
  const apply = body?.apply === true

  if (!leagueId) {
    return NextResponse.json({ error: 'league_id is required' }, { status: 400, headers: noStore })
  }
  if (!DIRECTIONS.includes(direction)) {
    return NextResponse.json(
      { error: 'direction must be to_discord, from_discord or both' },
      { status: 400, headers: noStore }
    )
  }

  let pushResult: PushRoleSyncResult | undefined
  let pullResult: PullRoleSyncResult | undefined
  let errorMessage: string | null = null

  try {
    if (direction === 'to_discord' || direction === 'both') {
      pushResult = await pushLeagueRolesToDiscord(leagueId, apply)
    }
    if (direction === 'from_discord' || direction === 'both') {
      pullResult = await pullLeagueRolesFromDiscord(leagueId, apply)
    }
  } catch (error: any) {
    errorMessage = String(error?.message ?? 'Role sync failed')
    const notFound = /not found/i.test(errorMessage)
    const badRequest = /required|not linked|token|Discord|must be|could not/i.test(errorMessage)
    if (errorMessage && !notFound && !badRequest) {
      console.error('[roles/sync] failed:', errorMessage)
    }
    return NextResponse.json(
      { error: errorMessage },
      { status: notFound ? 404 : badRequest ? 400 : 500, headers: noStore }
    )
  }

  const failed =
    (pushResult?.summary.failed ?? 0) + (pullResult?.summary.failed ?? 0)
  const ok = failed === 0

  const summary = {
    direction,
    apply,
    preview: !apply,
    push: pushResult
      ? {
          grants: pushResult.summary.grants,
          removals: pushResult.summary.removals,
          appliedGrants: pushResult.summary.appliedGrants,
          appliedRemovals: pushResult.summary.appliedRemovals,
          failed: pushResult.summary.failed,
          outsideGuild: pushResult.summary.outsideGuild,
          protectedMembers: pushResult.summary.protectedMembers,
          managedFlags: pushResult.summary.managedFlags,
          skippedFlags: pushResult.summary.skippedFlags,
        }
      : null,
    pull: pullResult
      ? {
          changes: pullResult.summary.changes,
          additions: pullResult.summary.additions,
          applied: pullResult.summary.applied,
          added: pullResult.summary.added,
          failed: pullResult.summary.failed,
        }
      : null,
  }

  const runId = await recordRoleSyncRun({
    leagueId,
    direction,
    apply,
    actorUserId: driver.id,
    actorDiscordId: driver.discordId,
    ok,
    summary,
    error: ok ? null : `${failed} role sync action${failed === 1 ? '' : 's'} failed`,
  })

  return NextResponse.json(
    { ok, direction, apply, push: pushResult, pull: pullResult, runId },
    { headers: noStore }
  )
}
