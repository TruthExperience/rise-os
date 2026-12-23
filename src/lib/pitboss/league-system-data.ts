// Phase 3 league system data access (server-only).
import { createAdminClient } from '@/lib/supabase/server'
import { isPlaceholderLeague } from '@/lib/leagueFilters'
import {
  canReviewApplication,
  evaluateLeagueSovereignty,
  normalizeLeagueTier,
  nextApplicationStatus,
  validateApplicationInput,
  type ApplicationAction,
  type LeagueTier,
} from '@/lib/league-system'

export interface RegistryLeague {
  id: string
  name: string
  slug: string
  sport: string | null
  logoUrl: string | null
  seasonCount: number
  pitbossStatus: string
  tier: LeagueTier
  verified: boolean
  applicationsOpen: boolean
  org: string | null
}

function toTier(value: unknown): LeagueTier {
  return normalizeLeagueTier(value) ?? 'free'
}

export async function getRegistryLeagues(): Promise<RegistryLeague[]> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('leagues')
    .select(
      'id, name, slug, sport, logo_url, season_count, pitboss_status, tier, verified, applications_open, org_id'
    )
    .eq('is_public', true)
    .neq('pitboss_status', 'inactive')
    .order('name')
  if (error) throw error

  const rows = (data ?? []).filter((l: any) => !isPlaceholderLeague(l.slug))
  const orgIds = Array.from(new Set(rows.map((l: any) => l.org_id).filter(Boolean)))
  const orgNames = new Map<string, string>()
  if (orgIds.length > 0) {
    const { data: orgs } = await admin
      .schema('rise_os')
      .from('organizations')
      .select('id, name')
      .in('id', orgIds)
    for (const org of (orgs ?? []) as any[]) orgNames.set(org.id, org.name)
  }

  return rows.map((l: any) => ({
    id: l.id,
    name: l.name,
    slug: l.slug,
    sport: l.sport ?? null,
    logoUrl: l.logo_url ?? null,
    seasonCount: l.season_count ?? 0,
    pitbossStatus: l.pitboss_status ?? 'active',
    tier: toTier(l.tier),
    verified: l.verified === true,
    applicationsOpen: l.applications_open !== false,
    org: l.org_id ? orgNames.get(l.org_id) ?? null : null,
  }))
}

export async function applyToLeague(
  userId: string,
  leagueId: string,
  message: unknown
): Promise<
  | { ok: true; application: any }
  | { ok: false; status: number; error: string }
> {
  const admin = createAdminClient()
  const { data: league, error: leagueError } = await admin
    .schema('rise_os')
    .from('leagues')
    .select('id, name, slug, is_public, pitboss_status, applications_open')
    .eq('id', leagueId)
    .maybeSingle()
  if (leagueError) throw leagueError

  let isMember = false
  let hasPending = false
  if (league) {
    const [memberRes, pendingRes] = await Promise.all([
      admin
        .schema('rise_os')
        .from('league_members')
        .select('id')
        .eq('league_id', leagueId)
        .eq('user_id', userId)
        .maybeSingle(),
      admin
        .schema('rise_os')
        .from('league_applications')
        .select('id')
        .eq('league_id', leagueId)
        .eq('user_id', userId)
        .eq('status', 'pending')
        .maybeSingle(),
    ])
    isMember = !!memberRes.data
    hasPending = !!pendingRes.data
  }

  const check = validateApplicationInput({
    league: league ?? null,
    isMember,
    hasPending,
    message,
  })
  if (!check.ok) return check

  const { data: userRow } = await admin
    .from('users')
    .select('username, discord_id')
    .eq('id', userId)
    .maybeSingle()
  const { data: driverRow } = await admin
    .schema('pitboss')
    .from('drivers')
    .select('id, display_name, discord_username')
    .eq('user_id', userId)
    .maybeSingle()

  const { data: application, error: insertError } = await admin
    .schema('rise_os')
    .from('league_applications')
    .insert({
      league_id: leagueId,
      user_id: userId,
      driver_id: driverRow?.id ?? null,
      display_name: driverRow?.display_name ?? userRow?.username ?? null,
      discord_username: driverRow?.discord_username ?? userRow?.username ?? null,
      message: check.message || null,
      status: 'pending',
    })
    .select('*')
    .single()
  if (insertError) {
    if ((insertError as any).code === '23505') {
      return {
        ok: false,
        status: 409,
        error: 'You already have a pending application for this league',
      }
    }
    throw insertError
  }
  return { ok: true, application }
}

async function enrichLeagueNames<T extends { league_id: string }>(rows: T[]) {
  const admin = createAdminClient()
  const ids = Array.from(new Set(rows.map((r) => r.league_id)))
  const names = new Map<string, string>()
  if (ids.length > 0) {
    const { data } = await admin
      .schema('rise_os')
      .from('leagues')
      .select('id, name, slug')
      .in('id', ids)
    for (const l of (data ?? []) as any[]) names.set(l.id, l.name)
  }
  return rows.map((r) => ({ ...r, league_name: names.get(r.league_id) ?? null }))
}

export async function listOwnApplications(userId: string) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('league_applications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return enrichLeagueNames((data ?? []) as any[])
}

export async function listLeagueApplications(leagueId: string) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('league_applications')
    .select('*')
    .eq('league_id', leagueId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return enrichLeagueNames((data ?? []) as any[])
}

export async function getApplicationById(id: string) {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('league_applications')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data as any | null
}

export async function reviewApplication(input: {
  application: any
  action: ApplicationAction
  note?: unknown
  reviewerUserId: string
}): Promise<
  | { ok: true; application: any }
  | { ok: false; status: number; error: string }
> {
  const { application, action, reviewerUserId } = input
  if (!canReviewApplication(application.status, action)) {
    return {
      ok: false,
      status: 409,
      error:
        application.status === 'pending'
          ? 'Action must be approve or deny'
          : `Application is already ${application.status}`,
    }
  }

  const admin = createAdminClient()
  if (action === 'approve') {
    const { error: joinError } = await admin
      .schema('rise_os')
      .rpc('join_league', {
        p_user_id: application.user_id,
        p_league_id: application.league_id,
      })
    if (joinError) {
      const status = joinError.code === '42501' ? 403 : joinError.code === 'P0002' ? 404 : 400
      return { ok: false, status, error: joinError.message }
    }
  }

  const note =
    typeof input.note === 'string' && input.note.trim()
      ? input.note.trim().slice(0, 1000)
      : null
  const now = new Date().toISOString()
  const { data: updated, error } = await admin
    .schema('rise_os')
    .from('league_applications')
    .update({
      status: nextApplicationStatus(action),
      reviewed_by: reviewerUserId,
      reviewed_at: now,
      review_note: note,
      updated_at: now,
    })
    .eq('id', application.id)
    .select('*')
    .single()
  if (error) throw error
  return { ok: true, application: updated }
}

// ─── Organizations ──────────────────────────────────────────────────────────

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export async function createOrganization(userId: string, rawName: unknown) {
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  if (name.length < 2 || name.length > 80) {
    return { ok: false as const, status: 400, error: 'Organization name must be 2–80 characters' }
  }
  const admin = createAdminClient()
  const base = slugify(name) || 'org'
  let slug = base
  for (let i = 2; i < 50; i++) {
    const { data: taken } = await admin
      .schema('rise_os')
      .from('organizations')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()
    if (!taken) break
    slug = `${base}-${i}`
  }
  const { data, error } = await admin
    .schema('rise_os')
    .from('organizations')
    .insert({ name, slug, owner_user_id: userId })
    .select('*')
    .single()
  if (error) throw error
  return { ok: true as const, organization: data }
}

export async function listOrganizations() {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('organizations')
    .select('*')
    .order('name')
  if (error) throw error
  const { data: leagueRows } = await admin
    .schema('rise_os')
    .from('leagues')
    .select('id, org_id')
    .not('org_id', 'is', null)
  const counts = new Map<string, number>()
  for (const row of (leagueRows ?? []) as any[]) {
    if (row.org_id) counts.set(row.org_id, (counts.get(row.org_id) ?? 0) + 1)
  }
  return ((data ?? []) as any[]).map((org) => ({
    ...org,
    league_count: counts.get(org.id) ?? 0,
  }))
}

export async function linkLeagueToOrganization(input: {
  orgId: string
  leagueId: string
}) {
  const admin = createAdminClient()
  const { data: org, error: orgError } = await admin
    .schema('rise_os')
    .from('organizations')
    .select('id, owner_user_id')
    .eq('id', input.orgId)
    .maybeSingle()
  if (orgError) throw orgError
  if (!org) return { ok: false as const, status: 404, error: 'Organization not found' }

  const { data: league, error: leagueError } = await admin
    .schema('rise_os')
    .from('leagues')
    .select('id, org_id')
    .eq('id', input.leagueId)
    .maybeSingle()
  if (leagueError) throw leagueError
  if (!league) return { ok: false as const, status: 404, error: 'League not found' }

  const { error } = await admin
    .schema('rise_os')
    .from('leagues')
    .update({ org_id: input.orgId, updated_at: new Date().toISOString() })
    .eq('id', input.leagueId)
  if (error) throw error
  return { ok: true as const, organizationId: org.id, leagueId: league.id, ownerUserId: org.owner_user_id }
}

// ─── Platform overview ──────────────────────────────────────────────────────

export async function getLeagueSystemOverview() {
  const admin = createAdminClient()
  const [leaguesRes, orgsRes, appsRes] = await Promise.all([
    admin
      .schema('rise_os')
      .from('leagues')
      .select(
        'id, name, slug, sport, is_public, pitboss_status, isolated, tier, verified, applications_open, org_id, commissioner_id, created_at'
      )
      .order('name'),
    listOrganizations(),
    admin
      .schema('rise_os')
      .from('league_applications')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(100),
  ])
  if (leaguesRes.error) throw leaguesRes.error
  if (appsRes.error) throw appsRes.error

  const rawLeagues = (leaguesRes.data ?? []) as any[]
  const sovereignty = evaluateLeagueSovereignty(
    rawLeagues.map((l) => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      isolated: l.isolated,
    }))
  )
  const leagueNames = new Map(rawLeagues.map((l) => [l.id, l.name]))

  const { data: memberRows } = await admin
    .schema('pitboss')
    .from('driver_leagues')
    .select('league_id')
  const memberCounts = new Map<string, number>()
  for (const row of (memberRows ?? []) as any[]) {
    memberCounts.set(row.league_id, (memberCounts.get(row.league_id) ?? 0) + 1)
  }

  const tierCounts: Record<string, number> = {}
  for (const l of rawLeagues) {
    const tier = toTier(l.tier)
    tierCounts[tier] = (tierCounts[tier] ?? 0) + 1
  }

  const organizations = orgsRes
  const applications = ((appsRes.data ?? []) as any[]).map((a) => ({
    ...a,
    league_name: leagueNames.get(a.league_id) ?? null,
  }))

  const publicActive = rawLeagues.filter(
    (l) => l.is_public && l.pitboss_status !== 'inactive' && !isPlaceholderLeague(l.slug)
  )

  const checks = [
    {
      id: 'trl',
      label: 'TRL league created',
      ok: sovereignty.trl,
      detail: sovereignty.trl ? 'Truth Racing League exists' : 'Truth Racing League (slug trl) is missing',
    },
    {
      id: 'wsc',
      label: 'WSC league created',
      ok: sovereignty.wsc,
      detail: sovereignty.wsc ? 'World Series Championship exists' : 'World Series Championship (slug wsc) is missing',
    },
    {
      id: 'sovereign',
      label: 'League sovereignty',
      ok: sovereignty.unisolated.length === 0,
      detail:
        sovereignty.unisolated.length === 0
          ? `${rawLeagues.length} leagues isolated`
          : `Not isolated: ${sovereignty.unisolated.join(', ')}`,
    },
    {
      id: 'registry',
      label: 'Public league registry',
      ok: publicActive.length > 0,
      detail: `${publicActive.length} public active league${publicActive.length === 1 ? '' : 's'}`,
    },
    {
      id: 'tiers',
      label: 'Subscription tiers',
      ok: rawLeagues.every((l) => normalizeLeagueTier(l.tier) !== null),
      detail: LEAGUE_TIER_KEYS.map((t) => `${t}: ${tierCounts[t] ?? 0}`).join(' · '),
    },
    {
      id: 'applications',
      label: 'Application system',
      ok: true,
      detail: `${applications.length} pending application${applications.length === 1 ? '' : 's'}`,
    },
    {
      id: 'orgs',
      label: 'Esports organizations',
      ok: true,
      detail: `${organizations.length} organization${organizations.length === 1 ? '' : 's'}`,
    },
  ]

  const leagues = rawLeagues.map((l) => ({
    ...l,
    tier: toTier(l.tier),
    member_count: memberCounts.get(l.id) ?? 0,
  }))

  return {
    leagues,
    organizations,
    applications,
    checks,
    sovereignty,
    serverTime: new Date().toISOString(),
  }
}

const LEAGUE_TIER_KEYS: LeagueTier[] = ['free', 'pro', 'enterprise', 'white_label']
