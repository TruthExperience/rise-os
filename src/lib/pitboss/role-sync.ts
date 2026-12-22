// Bidirectional Discord role sync (server-only).
//
// from_discord: reuses the existing Discord -> PitBoss sync in
//   src/lib/discord/commands/roles.ts (syncLeagueRoles). Flags follow mapped
//   Discord roles; preview writes nothing.
// to_discord: new reverse push. Plans changes with planDiscordRoleSync (pure)
//   and grants/removes mapped Discord roles through the bot API when applied.
//
// The push never touches unmapped flags, never touches is_owner, and skips
// flags mapped to more than one Discord role unless the league sets
// rise_os.leagues.discord_driver_role_id.

import { createAdminClient } from '@/lib/supabase/server'
import { syncLeagueRoles } from '@/lib/discord/commands/roles'
import {
  ROLE_SYNC_FLAGS,
  planDiscordRoleSync,
  type AmbiguousFlag,
  type RoleMapping,
  type RoleSyncFlag,
} from './role-sync-plan'

const DISCORD_API = 'https://discord.com/api/v10'
const MAX_PAGES = 50
const MEMBER_PAGE = 1000

export interface SyncLeagueInfo {
  id: string
  name: string
  slug: string | null
  guildId: string | null
  driverRoleId: string | null
}

export interface PushRoleSyncResult {
  ok: true
  direction: 'to_discord'
  league: SyncLeagueInfo
  apply: boolean
  preview: boolean
  summary: {
    membersChecked: number
    grants: number
    removals: number
    appliedGrants: number
    appliedRemovals: number
    failed: number
    outsideGuild: number
    protectedMembers: number
    managedFlags: RoleSyncFlag[]
    skippedFlags: AmbiguousFlag[]
  }
  actions: { discordId: string; name: string; grant: string[]; remove: string[] }[]
  skippedMembers: { name: string; reason: string }[]
  failures: { discordId: string; name: string; action: string; roleId: string; error: string }[]
}

export interface PullRoleSyncResult {
  ok: true
  direction: 'from_discord'
  league: SyncLeagueInfo
  apply: boolean
  preview: boolean
  summary: {
    changes: number
    additions: number
    applied: number
    added: number
    failed: number
    lines: string[]
  }
  changes: { name: string; notes: string[] }[]
  additions: string[]
  footer: string[]
}

type AnyRow = Record<string, any>

async function loadLeague(leagueId: string): Promise<SyncLeagueInfo> {
  if (!leagueId || typeof leagueId !== 'string') throw new Error('league_id is required')
  const admin = createAdminClient() as any
  const { data, error } = await admin
    .schema('rise_os')
    .from('leagues')
    .select('id, name, slug, discord_server_id, discord_driver_role_id')
    .eq('id', leagueId)
    .maybeSingle()
  if (error) throw new Error(`Could not load league: ${error.message}`)
  if (!data) throw new Error('League not found')
  return {
    id: data.id,
    name: data.name ?? data.slug ?? data.id,
    slug: data.slug ?? null,
    guildId: data.discord_server_id ?? null,
    driverRoleId: data.discord_driver_role_id ?? null,
  }
}

function requireGuild(league: SyncLeagueInfo): string {
  if (!league.guildId) throw new Error('League is not linked to a Discord server')
  return league.guildId
}

function botToken(): string {
  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN
  if (!token) throw new Error('PITBOSS_DISCORD_BOT_TOKEN is not set')
  return token
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchGuildMemberRoles(
  guildId: string,
  token: string
): Promise<Map<string, string[]>> {
  const members = new Map<string, string[]>()
  let after = '0'

  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await fetch(
      `${DISCORD_API}/guilds/${guildId}/members?limit=${MEMBER_PAGE}&after=${after}`,
      {
        headers: { Authorization: `Bot ${token}` },
        cache: 'no-store',
      }
    )

    if (res.status === 429) {
      const json = await res.json().catch(() => ({}))
      await sleep(Math.ceil((json.retry_after ?? 1) * 1000) + 250)
      page -= 1
      continue
    }
    if (res.status === 403) {
      throw new Error(
        'Discord refused the member list (403). Turn on Server Members Intent for the PitBoss bot, then try again.'
      )
    }
    if (!res.ok) {
      throw new Error(`Discord returned HTTP ${res.status} while reading the member list.`)
    }

    const batch = (await res.json()) as AnyRow[]
    for (const m of batch) {
      if (!m?.user?.id || m.user.bot) continue
      members.set(String(m.user.id), Array.isArray(m.roles) ? m.roles.map(String) : [])
    }
    if (!Array.isArray(batch) || batch.length < MEMBER_PAGE) break
    const lastId = batch[batch.length - 1]?.user?.id
    if (!lastId || lastId === after) break
    after = String(lastId)
  }

  return members
}

async function fetchGuildOwnerId(guildId: string, token: string): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}`, {
      headers: { Authorization: `Bot ${token}` },
      cache: 'no-store',
    })
    if (res.status === 429 && attempt === 0) {
      const json = await res.json().catch(() => ({}))
      await sleep(Math.ceil((json.retry_after ?? 1) * 1000) + 250)
      continue
    }
    if (res.status === 403) {
      throw new Error('Discord refused reading the server (403). Check the PitBoss bot permissions.')
    }
    if (!res.ok) {
      throw new Error(`Discord returned HTTP ${res.status} while reading the server.`)
    }
    const json = (await res.json()) as AnyRow
    const ownerId = json?.owner_id ? String(json.owner_id) : ''
    if (!ownerId) {
      throw new Error(
        'Could not read the Discord server owner. Push stopped so the server owner cannot lose roles.'
      )
    }
    return ownerId
  }
  throw new Error('Discord rate limit was not cleared while reading the server owner.')
}

async function changeDiscordRole(
  method: 'PUT' | 'DELETE',
  guildId: string,
  discordId: string,
  roleId: string,
  token: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const url = `${DISCORD_API}/guilds/${guildId}/members/${discordId}/roles/${roleId}`
  for (let attempt = 0; attempt < 2; attempt++) {
    let res: Response
    try {
      res = await fetch(url, {
        method,
        headers: { Authorization: `Bot ${token}` },
        cache: 'no-store',
      })
    } catch (err) {
      return { ok: false, error: `Network error: ${err instanceof Error ? err.message : String(err)}` }
    }
    if (res.status === 429 && attempt === 0) {
      const json = await res.json().catch(() => ({}))
      await sleep(Math.ceil((json.retry_after ?? 1) * 1000) + 250)
      continue
    }
    if (res.ok) return { ok: true }
    if (res.status === 403) {
      return {
        ok: false,
        error:
          'Discord refused (403). The bot needs Manage Roles, and its role must sit above the role it changes.',
      }
    }
    if (res.status === 404) {
      return { ok: false, error: 'Member or role not found in this Discord server (404).' }
    }
    return { ok: false, error: `Discord returned HTTP ${res.status}.` }
  }
  return { ok: false, error: 'Discord rate limit was not cleared after retry.' }
}

/**
 * Push PitBoss role flags to Discord roles. Preview computes the plan without
 * changing anything in Discord. Apply grants/removes the planned roles.
 */
export async function pushLeagueRolesToDiscord(
  leagueId: string,
  apply: boolean
): Promise<PushRoleSyncResult> {
  const league = await loadLeague(leagueId)
  const guildId = requireGuild(league)
  const token = botToken()
  const admin = createAdminClient() as any

  const [guildRolesRes, guildOwnerId, mappingRes, memberRes] = await Promise.all([
    fetchGuildMemberRoles(guildId, token),
    fetchGuildOwnerId(guildId, token),
    admin
      .schema('pitboss')
      .from('league_role_map')
      .select('discord_role_id, flag')
      .eq('league_id', leagueId),
    admin
      .schema('pitboss')
      .from('driver_leagues')
      .select(
        `driver_id, is_owner, ${ROLE_SYNC_FLAGS.join(', ')}, drivers:driver_id(discord_id, display_name, discord_username)`
      )
      .eq('league_id', leagueId),
  ])

  if (mappingRes.error) {
    throw new Error(`Could not load role mappings: ${mappingRes.error.message}`)
  }
  if (memberRes.error) {
    throw new Error(`Could not load league members: ${memberRes.error.message}`)
  }

  const mappings = (mappingRes.data ?? []) as RoleMapping[]
  const rows = (memberRes.data ?? []) as AnyRow[]
  const guildMembers = guildRolesRes

  const membersInGuild: {
    id: string
    name: string
    discordId: string
    isOwner: boolean
    flags: Partial<Record<RoleSyncFlag, boolean>>
    currentRoles: string[]
  }[] = []
  const outsideGuild: { name: string }[] = []
  const unlinked: { name: string; reason: string }[] = []

  for (const row of rows) {
    const driver = Array.isArray(row.drivers) ? row.drivers[0] : row.drivers
    const discordId: string | null = driver?.discord_id ? String(driver.discord_id) : null
    const name =
      driver?.display_name || driver?.discord_username || discordId || String(row.driver_id)
    if (!discordId) {
      unlinked.push({ name, reason: 'No Discord account linked' })
      continue
    }
    const roles = guildMembers.get(discordId)
    if (!roles) {
      outsideGuild.push({ name })
      continue
    }
    const flags: Partial<Record<RoleSyncFlag, boolean>> = {}
    for (const flag of ROLE_SYNC_FLAGS) flags[flag] = row[flag] === true
    membersInGuild.push({
      id: row.driver_id,
      name,
      discordId,
      isOwner: row.is_owner === true,
      flags,
      currentRoles: roles,
    })
  }

  const plan = planDiscordRoleSync({
    mappings,
    members: membersInGuild,
    driverRoleId: league.driverRoleId,
    everyoneRoleId: guildId,
    protectedDiscordIds: [guildOwnerId],
  })

  let appliedGrants = 0
  let appliedRemovals = 0
  let failed = 0
  const failures: PushRoleSyncResult['failures'] = []

  if (apply) {
    for (const action of plan.actions) {
      for (const roleId of action.grant) {
        const res = await changeDiscordRole('PUT', guildId, action.discordId, roleId, token)
        if (res.ok) appliedGrants += 1
        else {
          failed += 1
          if (failures.length < 10) {
            failures.push({ discordId: action.discordId, name: action.name, action: 'grant', roleId, error: res.error })
          }
        }
      }
      for (const roleId of action.remove) {
        const res = await changeDiscordRole('DELETE', guildId, action.discordId, roleId, token)
        if (res.ok) appliedRemovals += 1
        else {
          failed += 1
          if (failures.length < 10) {
            failures.push({ discordId: action.discordId, name: action.name, action: 'remove', roleId, error: res.error })
          }
        }
      }
    }
  }

  return {
    ok: true,
    direction: 'to_discord',
    league,
    apply,
    preview: !apply,
    summary: {
      membersChecked: plan.membersChecked,
      grants: plan.grantCount,
      removals: plan.removeCount,
      appliedGrants,
      appliedRemovals,
      failed,
      outsideGuild: outsideGuild.length,
      protectedMembers: plan.protectedMembers,
      managedFlags: plan.managedFlags,
      skippedFlags: plan.skippedFlags,
    },
    actions: plan.actions.slice(0, 100),
    skippedMembers: [...unlinked, ...outsideGuild.map((m) => ({ name: m.name, reason: 'Not in the Discord server' }))].slice(0, 100),
    failures,
  }
}

/**
 * Pull Discord roles into PitBoss permission flags (existing syncLeagueRoles).
 * Never removes members who left; use the Discord /roles sync apply command
 * for that.
 */
export async function pullLeagueRolesFromDiscord(
  leagueId: string,
  apply: boolean
): Promise<PullRoleSyncResult> {
  const league = await loadLeague(leagueId)
  const guildId = requireGuild(league)

  const result = await syncLeagueRoles(leagueId, guildId, apply, { removeLeavers: false })
  if (!result.ok) throw new Error(result.error)

  return {
    ok: true,
    direction: 'from_discord',
    league,
    apply,
    preview: !apply,
    summary: {
      changes: result.changes.length,
      additions: result.additions.length,
      applied: result.applied,
      added: result.added,
      failed: result.failed,
      lines: result.summary,
    },
    changes: result.changes.slice(0, 100).map((c) => ({ name: c.name, notes: c.notes })),
    additions: result.additions.slice(0, 100),
    footer: result.footer,
  }
}

export async function recordRoleSyncRun(input: {
  leagueId: string
  direction: 'to_discord' | 'from_discord' | 'both'
  apply: boolean
  actorUserId: string
  actorDiscordId: string | null
  ok: boolean
  summary: Record<string, unknown>
  error?: string | null
}): Promise<string | null> {
  try {
    const admin = createAdminClient() as any
    const { data, error } = await admin
      .schema('pitboss')
      .from('role_sync_runs')
      .insert({
        league_id: input.leagueId,
        direction: input.direction,
        mode: input.apply ? 'apply' : 'preview',
        actor_user_id: input.actorUserId,
        actor_discord_id: input.actorDiscordId,
        ok: input.ok,
        summary: input.summary,
        error: input.error ?? null,
      })
      .select('id')
      .single()
    if (error) {
      console.error('[role-sync] failed to record run:', error.message)
      return null
    }
    return data?.id ?? null
  } catch (err) {
    console.error('[role-sync] failed to record run:', err)
    return null
  }
}
