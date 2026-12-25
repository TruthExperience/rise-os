// Phase 2 authentication diagnostics (server-only).
//
// Reports the state of email sign-in, Discord OAuth, Discord account links and
// role sync for the admin authentication page. It returns booleans, counts and
// small summaries only -- never tokens, secrets or member lists.

import { createAdminClient } from '@/lib/supabase/server'

export interface AuthProviders {
  ok: boolean
  email: boolean
  discord: boolean
  disableSignup: boolean
  error: string | null
}

export interface AuthCheck {
  id: string
  label: string
  ok: boolean
  detail: string
}

export interface AuthLeagueSummary {
  id: string
  name: string
  slug: string | null
  discordServerId: string | null
  driverRoleId: string | null
  mappingCount: number
  memberCount: number
}

export interface RoleSyncRunSummary {
  id: string
  leagueId: string
  leagueName: string
  direction: string
  mode: string
  ok: boolean
  summary: Record<string, any>
  error: string | null
  createdAt: string
}

export interface AuthStatus {
  ok: true
  providers: AuthProviders
  accounts: {
    totalUsers: number
    discordLinked: number
    emailOnly: number
    totalDrivers: number
    driversWithDiscord: number
  }
  leagues: AuthLeagueSummary[]
  mappedLeagues: number
  recentRuns: RoleSyncRunSummary[]
  checks: AuthCheck[]
  ready: boolean
  serverTime: string
}

async function loadProviders(): Promise<AuthProviders> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anon) {
    return {
      ok: false,
      email: false,
      discord: false,
      disableSignup: false,
      error: 'Supabase URL or anon key is not configured.',
    }
  }
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` },
      cache: 'no-store',
    })
    if (!res.ok) {
      return {
        ok: false,
        email: false,
        discord: false,
        disableSignup: false,
        error: `Supabase Auth settings returned HTTP ${res.status}.`,
      }
    }
    const json = (await res.json()) as any
    return {
      ok: true,
      email: Boolean(json?.external?.email),
      discord: Boolean(json?.external?.discord),
      disableSignup: Boolean(json?.disable_signup),
      error: null,
    }
  } catch (err) {
    return {
      ok: false,
      email: false,
      discord: false,
      disableSignup: false,
      error: `Could not read Supabase Auth settings: ${err instanceof Error ? err.message : String(err)}`,
    }
  }
}

async function countQuery(query: PromiseLike<{ count: number | null; error: any }>): Promise<number> {
  try {
    const { count, error } = await query
    if (error) {
      console.error('[auth-status] count failed:', error.message)
      return 0
    }
    return count ?? 0
  } catch (err) {
    console.error('[auth-status] count failed:', err)
    return 0
  }
}

export async function getAuthStatus(): Promise<AuthStatus> {
  const admin = createAdminClient() as any

  const [
    providers,
    totalUsers,
    discordLinked,
    emailOnly,
    totalDrivers,
    driversWithDiscord,
    leaguesRes,
    mappingsRes,
    membersRes,
    runsRes,
    lastApplyRes,
  ] = await Promise.all([
    loadProviders(),
    countQuery(admin.from('users').select('id', { count: 'exact', head: true })),
    countQuery(admin.from('users').select('id', { count: 'exact', head: true }).not('discord_id', 'is', null)),
    countQuery(admin.from('users').select('id', { count: 'exact', head: true }).is('discord_id', null)),
    countQuery(admin.schema('pitboss').from('drivers').select('id', { count: 'exact', head: true })),
    countQuery(
      admin.schema('pitboss').from('drivers').select('id', { count: 'exact', head: true }).not('discord_id', 'is', null)
    ),
    admin.schema('rise_os').from('leagues').select('id, name, slug, discord_server_id, discord_driver_role_id').order('name'),
    admin.schema('pitboss').from('league_role_map').select('league_id'),
    admin.schema('pitboss').from('driver_leagues').select('league_id'),
    admin
      .schema('pitboss')
      .from('role_sync_runs')
      .select('id, league_id, direction, mode, ok, summary, error, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    admin
      .schema('pitboss')
      .from('role_sync_runs')
      .select('id, league_id, direction, mode, ok, summary, error, created_at')
      .eq('mode', 'apply')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  if (leaguesRes.error) {
    throw new Error(`Could not load leagues: ${leaguesRes.error.message}`)
  }
  if (mappingsRes.error) {
    throw new Error(`Could not load role mappings: ${mappingsRes.error.message}`)
  }
  if (membersRes.error) {
    throw new Error(`Could not load league members: ${membersRes.error.message}`)
  }
  if (runsRes.error) {
    console.error('[auth-status] role sync runs unavailable:', runsRes.error.message)
  }
  if (lastApplyRes.error) {
    console.error('[auth-status] last role sync apply unavailable:', lastApplyRes.error.message)
  }

  const leagueRows = (leaguesRes.data ?? []) as any[]
  const mappingCounts = new Map<string, number>()
  for (const row of (mappingsRes.data ?? []) as any[]) {
    mappingCounts.set(row.league_id, (mappingCounts.get(row.league_id) ?? 0) + 1)
  }
  const memberCounts = new Map<string, number>()
  for (const row of (membersRes.data ?? []) as any[]) {
    memberCounts.set(row.league_id, (memberCounts.get(row.league_id) ?? 0) + 1)
  }

  const leagueNameById = new Map<string, string>(
    leagueRows.map((l) => [String(l.id), String(l.name ?? l.slug ?? l.id)])
  )
  const leagues: AuthLeagueSummary[] = leagueRows.map((l) => ({
    id: String(l.id),
    name: String(l.name ?? l.slug ?? l.id),
    slug: l.slug ?? null,
    discordServerId: l.discord_server_id ?? null,
    driverRoleId: l.discord_driver_role_id ?? null,
    mappingCount: mappingCounts.get(String(l.id)) ?? 0,
    memberCount: memberCounts.get(String(l.id)) ?? 0,
  }))
  const mappedLeagues = leagues.filter((l) => l.mappingCount > 0).length

  const runsData = runsRes.error ? [] : ((runsRes.data ?? []) as any[])
  const recentRuns: RoleSyncRunSummary[] = runsData.map((r) => ({
    id: String(r.id),
    leagueId: String(r.league_id),
    leagueName: leagueNameById.get(String(r.league_id)) ?? String(r.league_id),
    direction: String(r.direction),
    mode: String(r.mode),
    ok: r.ok === true,
    summary: (r.summary ?? {}) as Record<string, any>,
    error: r.error ?? null,
    createdAt: new Date(r.created_at).toISOString(),
  }))

  const lastApply = lastApplyRes.error ? null : lastApplyRes.data
  const lastApplyAt = lastApply?.created_at
    ? new Date(lastApply.created_at).toLocaleString()
    : null
  const botConfigured = Boolean(process.env.PITBOSS_DISCORD_BOT_TOKEN)

  const checks: AuthCheck[] = [
    {
      id: 'email',
      label: 'Email and password sign-in',
      ok: providers.ok && providers.email,
      detail: providers.ok
        ? providers.email
          ? 'Email provider is enabled in Supabase Auth.'
          : 'Enable the Email provider in Supabase Auth settings.'
        : providers.error ?? 'Could not read Supabase Auth settings.',
    },
    {
      id: 'discord_oauth',
      label: 'Discord OAuth sign-in',
      ok: providers.ok && providers.discord,
      detail: providers.ok
        ? providers.discord
          ? 'Discord provider is enabled in Supabase Auth.'
          : 'Enable the Discord provider in Supabase Auth settings.'
        : providers.error ?? 'Could not read Supabase Auth settings.',
    },
    {
      id: 'discord_bot',
      label: 'Discord bot configured',
      ok: botConfigured,
      detail: botConfigured
        ? 'PITBOSS_DISCORD_BOT_TOKEN is set. Role changes need Manage Roles and Server Members Intent.'
        : 'Set PITBOSS_DISCORD_BOT_TOKEN so role sync can change Discord roles.',
    },
    {
      id: 'discord_accounts',
      label: 'Discord accounts linked',
      ok: discordLinked > 0,
      detail: `${discordLinked} of ${totalUsers} signed-in users have a Discord id linked.`,
    },
    {
      id: 'role_map',
      label: 'Discord roles mapped',
      ok: mappedLeagues > 0,
      detail: `${mappedLeagues} league${mappedLeagues === 1 ? '' : 's'} have at least one role mapping.`,
    },
    {
      id: 'role_sync',
      label: 'Successful role sync apply',
      ok: Boolean(lastApply?.ok === true),
      detail: lastApply
        ? `Last apply ran ${lastApplyAt} (${lastApply.direction}).`
        : 'No applied role sync yet. Preview and apply a league below.',
    },
  ]

  return {
    ok: true,
    providers,
    accounts: {
      totalUsers,
      discordLinked,
      emailOnly,
      totalDrivers,
      driversWithDiscord,
    },
    leagues,
    mappedLeagues,
    recentRuns,
    checks,
    ready: checks.every((c) => c.ok),
    serverTime: new Date().toISOString(),
  }
}
