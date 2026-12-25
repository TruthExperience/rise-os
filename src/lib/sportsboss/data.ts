// src/lib/sportsboss/data.ts
//
// Data access for SportsBoss governance (rise_os.sportsboss_motions and
// rise_os.sportsboss_votes). Server-only: every function uses the service-role
// client, and every write returns a plain result object instead of throwing so
// API routes and Discord commands can report the reason.
//
// Who may do what:
//   read a motion      any signed-in member (and Discord commands in the guild)
//   open a motion      a governor: dynasty commissioner/admin, league
//                      commissioner, or a racing league owner/co-owner/commissioner
//   vote               an active coach of the league's dynasty (or, for a
//                      racing league with no dynasty, a driver member)
//   close / withdraw   a governor

import { createAdminClient } from '@/lib/supabase/server'
import { sportEmoji, sportLabel } from '@/lib/games/titles'
import {
  canCastVote,
  canDecideMotion,
  describeEvaluation,
  evaluateMotion,
  normalizeVoteChoice,
  validateMotionInput,
  type MotionAction,
  type MotionCategory,
  type MotionEvaluation,
  type MotionStatus,
  type VoteChoice,
  type VoteThreshold,
} from './governance'

function db() {
  return (createAdminClient() as any).schema('rise_os')
}

function pb() {
  return (createAdminClient() as any).schema('pitboss')
}

export interface GovernanceActor {
  userId?: string | null
  discordId?: string | null
  driverId?: string | null
  name?: string | null
}

export interface MotionRow {
  id: string
  league_id: string
  motion_number: number
  title: string
  body: string
  category: MotionCategory
  threshold: VoteThreshold
  status: MotionStatus
  created_by: string | null
  created_by_name: string | null
  opened_at: string
  decided_at: string | null
  created_at: string
  updated_at: string
}

export interface VoteRow {
  id: string
  motion_id: string
  voter_id: string
  voter_name: string | null
  choice: VoteChoice
  created_at: string
  updated_at: string
}

export interface MotionView extends MotionRow {
  tally: MotionEvaluation
  summary: string
  votes: VoteRow[]
}

export interface LeagueHeader {
  id: string
  name: string
  slug: string | null
  sport: string | null
  label: string
  emoji: string
}

export interface AccessibleLeague extends LeagueHeader {
  canManage: boolean
  eligible: boolean
}

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string }

type VoterSource = 'dynasty' | 'drivers' | 'none'

interface EligibleVoters {
  source: VoterSource
  keys: Set<string>
}

async function eligibleVoters(
  leagueId: string
): Promise<{ ok: true; value: EligibleVoters } | { ok: false; error: string }> {
  const { data: dynasty, error: dynastyError } = await db()
    .from('dynasties')
    .select('id')
    .eq('league_id', leagueId)
    .maybeSingle()
  if (dynastyError) return { ok: false, error: dynastyError.message }

  if (dynasty) {
    const { data, error } = await db()
      .from('dynasty_coaches')
      .select('discord_id')
      .eq('dynasty_id', dynasty.id)
      .eq('status', 'active')
    if (error) return { ok: false, error: error.message }
    const keys = new Set<string>(
      ((data ?? []) as { discord_id: string }[]).map((row) => String(row.discord_id))
    )
    return { ok: true, value: { source: 'dynasty', keys } }
  }

  // No dynasty: fall back to the racing-side driver list so a PitBoss league
  // can still run motions.
  const { data: memberships, error: membershipError } = await pb()
    .from('driver_leagues')
    .select('driver_id')
    .eq('league_id', leagueId)
  if (membershipError) return { ok: false, error: membershipError.message }

  const driverIds = ((memberships ?? []) as { driver_id: string }[])
    .map((row) => row.driver_id)
    .filter(Boolean)
  if (driverIds.length === 0) {
    return { ok: true, value: { source: 'none', keys: new Set() } }
  }

  const { data: drivers, error: driverError } = await pb()
    .from('drivers')
    .select('discord_id')
    .in('id', driverIds)
  if (driverError) return { ok: false, error: driverError.message }

  const keys = new Set<string>(
    ((drivers ?? []) as { discord_id: string | null }[])
      .map((row) => row.discord_id)
      .filter((id): id is string => typeof id === 'string' && id.length > 0)
  )
  return { ok: true, value: { source: keys.size > 0 ? 'drivers' : 'none', keys } }
}

async function resolveDriverId(actor: GovernanceActor): Promise<string | null> {
  if (actor.driverId) return actor.driverId
  if (!actor.discordId) return null
  const { data, error } = await pb()
    .from('drivers')
    .select('id')
    .eq('discord_id', actor.discordId)
    .maybeSingle()
  if (error) return null
  return data?.id ?? null
}

/** A governor: dynasty commissioner/admin, league commissioner, or racing admin. */
export async function isGovernanceAdmin(
  leagueId: string,
  actor: GovernanceActor
): Promise<boolean> {
  const { data: league, error: leagueError } = await db()
    .from('leagues')
    .select('id, commissioner_id')
    .eq('id', leagueId)
    .maybeSingle()
  if (leagueError) return false
  if (league?.commissioner_id && actor.userId && league.commissioner_id === actor.userId) {
    return true
  }

  if (actor.discordId) {
    const { data: dynasty } = await db()
      .from('dynasties')
      .select('id')
      .eq('league_id', leagueId)
      .maybeSingle()
    if (dynasty) {
      const { data: coach } = await db()
        .from('dynasty_coaches')
        .select('role, status')
        .eq('dynasty_id', dynasty.id)
        .eq('discord_id', actor.discordId)
        .maybeSingle()
      if (
        coach &&
        coach.status === 'active' &&
        (coach.role === 'commissioner' || coach.role === 'admin')
      ) {
        return true
      }
    }
  }

  const driverId = await resolveDriverId(actor)
  if (!driverId) return false
  const { data: membership } = await pb()
    .from('driver_leagues')
    .select('is_owner, is_co_owner, is_commissioner')
    .eq('driver_id', driverId)
    .eq('league_id', leagueId)
    .maybeSingle()
  return Boolean(
    membership &&
      (membership.is_owner || membership.is_co_owner || membership.is_commissioner)
  )
}

function buildView(
  row: MotionRow,
  votes: VoteRow[],
  eligibleCount: number
): MotionView {
  const tally = evaluateMotion({
    threshold: row.threshold,
    eligibleCount,
    votes,
  })
  return {
    ...row,
    votes,
    tally,
    summary: describeEvaluation(tally, row.threshold),
  }
}

async function leagueHeader(
  leagueId: string
): Promise<{ ok: true; value: LeagueHeader } | { ok: false; status: number; error: string }> {
  const { data, error } = await db()
    .from('leagues')
    .select('id, name, slug, sport')
    .eq('id', leagueId)
    .maybeSingle()
  if (error) return { ok: false, status: 500, error: error.message }
  if (!data) return { ok: false, status: 404, error: 'League not found' }
  return {
    ok: true,
    value: {
      id: data.id,
      name: data.name,
      slug: data.slug ?? null,
      sport: data.sport ?? null,
      label: sportLabel(data.sport),
      emoji: sportEmoji(data.sport),
    },
  }
}

/** Leagues the actor can open in SportsBoss: coached dynasties, commissioner, or driver. */
export async function listAccessibleLeagues(
  actor: GovernanceActor
): Promise<AccessibleLeague[]> {
  const leagueIds = new Set<string>()
  const coachLeagues = new Set<string>()
  const adminLeagues = new Set<string>()
  const driverLeagues = new Set<string>()

  if (actor.discordId) {
    const { data: coachRows } = await db()
      .from('dynasty_coaches')
      .select('dynasty_id, role')
      .eq('discord_id', actor.discordId)
      .eq('status', 'active')
    const dynastyIds = Array.from(
      new Set(((coachRows ?? []) as { dynasty_id: string }[]).map((r) => r.dynasty_id))
    )
    if (dynastyIds.length > 0) {
      const { data: dynasties } = await db()
        .from('dynasties')
        .select('id, league_id')
        .in('id', dynastyIds)
      const roleByDynasty = new Map(
        ((coachRows ?? []) as { dynasty_id: string; role: string }[]).map((r) => [
          r.dynasty_id,
          r.role,
        ])
      )
      for (const dynasty of (dynasties ?? []) as { id: string; league_id: string }[]) {
        coachLeagues.add(dynasty.league_id)
        leagueIds.add(dynasty.league_id)
        const role = roleByDynasty.get(dynasty.id)
        if (role === 'commissioner' || role === 'admin') adminLeagues.add(dynasty.league_id)
      }
    }
  }

  const driverId = await resolveDriverId(actor)
  if (driverId) {
    const { data: memberships } = await pb()
      .from('driver_leagues')
      .select('league_id, is_owner, is_co_owner, is_commissioner')
      .eq('driver_id', driverId)
    for (const row of (memberships ?? []) as {
      league_id: string
      is_owner: boolean | null
      is_co_owner: boolean | null
      is_commissioner: boolean | null
    }[]) {
      driverLeagues.add(row.league_id)
      leagueIds.add(row.league_id)
      if (row.is_owner || row.is_co_owner || row.is_commissioner) {
        adminLeagues.add(row.league_id)
      }
    }
  }

  if (actor.userId) {
    const { data: owned } = await db()
      .from('leagues')
      .select('id')
      .eq('commissioner_id', actor.userId)
    for (const league of (owned ?? []) as { id: string }[]) {
      leagueIds.add(league.id)
      adminLeagues.add(league.id)
    }
  }

  if (leagueIds.size === 0) return []

  const { data: leagues, error } = await db()
    .from('leagues')
    .select('id, name, slug, sport')
    .in('id', Array.from(leagueIds))
    .order('name')
  if (error) throw new Error(error.message)

  return ((leagues ?? []) as {
    id: string
    name: string
    slug: string | null
    sport: string | null
  }[]).map((league) => ({
    id: league.id,
    name: league.name,
    slug: league.slug ?? null,
    sport: league.sport ?? null,
    label: sportLabel(league.sport),
    emoji: sportEmoji(league.sport),
    canManage: adminLeagues.has(league.id),
    eligible: coachLeagues.has(league.id) || driverLeagues.has(league.id),
  }))
}

async function loadMotions(
  leagueId: string,
  voters: EligibleVoters
): Promise<{ ok: true; value: MotionView[] } | { ok: false; status: number; error: string }> {
  const eligibleCount = voters.keys.size

  const { data: motions, error: motionError } = await db()
    .from('sportsboss_motions')
    .select('*')
    .eq('league_id', leagueId)
    .order('motion_number', { ascending: false })
  if (motionError) return { ok: false, status: 500, error: motionError.message }

  const rows = (motions ?? []) as MotionRow[]
  const votesByMotion = new Map<string, VoteRow[]>()
  if (rows.length > 0) {
    const { data: votes, error: voteError } = await db()
      .from('sportsboss_votes')
      .select('*')
      .in('motion_id', rows.map((row) => row.id))
      .order('created_at', { ascending: true })
    if (voteError) return { ok: false, status: 500, error: voteError.message }
    for (const vote of (votes ?? []) as VoteRow[]) {
      const list = votesByMotion.get(vote.motion_id) ?? []
      list.push(vote)
      votesByMotion.set(vote.motion_id, list)
    }
  }

  return {
    ok: true,
    value: rows.map((row) => buildView(row, votesByMotion.get(row.id) ?? [], eligibleCount)),
  }
}

export async function listMotions(
  leagueId: string
): Promise<{ ok: true; value: { motions: MotionView[]; eligibleCount: number; source: VoterSource } } | { ok: false; status: number; error: string }> {
  const voters = await eligibleVoters(leagueId)
  if (!voters.ok) return { ok: false, status: 500, error: voters.error }
  const motions = await loadMotions(leagueId, voters.value)
  if (!motions.ok) return motions

  return {
    ok: true,
    value: {
      motions: motions.value,
      eligibleCount: voters.value.keys.size,
      source: voters.value.source,
    },
  }
}

export async function getMotionById(
  motionId: string
): Promise<{ ok: true; value: MotionView } | { ok: false; status: number; error: string }> {
  const { data: motion, error: motionError } = await db()
    .from('sportsboss_motions')
    .select('*')
    .eq('id', motionId)
    .maybeSingle()
  if (motionError) return { ok: false, status: 500, error: motionError.message }
  if (!motion) return { ok: false, status: 404, error: 'Motion not found' }

  const row = motion as MotionRow
  const [voters, votesRes] = await Promise.all([
    eligibleVoters(row.league_id),
    db()
      .from('sportsboss_votes')
      .select('*')
      .eq('motion_id', row.id)
      .order('created_at', { ascending: true }),
  ])
  if (!voters.ok) return { ok: false, status: 500, error: voters.error }
  if (votesRes.error) return { ok: false, status: 500, error: votesRes.error.message }

  return {
    ok: true,
    value: buildView(
      row,
      (votesRes.data ?? []) as VoteRow[],
      voters.value.keys.size
    ),
  }
}

export async function findMotionByNumber(
  leagueId: string,
  motionNumber: number
): Promise<MotionView | null> {
  const { data, error } = await db()
    .from('sportsboss_motions')
    .select('id')
    .eq('league_id', leagueId)
    .eq('motion_number', motionNumber)
    .maybeSingle()
  if (error || !data) return null
  const found = await getMotionById(data.id)
  return found.ok ? found.value : null
}

export async function createMotion(
  leagueId: string,
  actor: GovernanceActor,
  input: { title?: unknown; body?: unknown; category?: unknown; threshold?: unknown }
): Promise<{ ok: true; value: MotionView } | { ok: false; status: number; error: string }> {
  if (!(await isGovernanceAdmin(leagueId, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can open a motion.',
    }
  }

  const validated = validateMotionInput(input)
  if (!validated.ok) return { ok: false, status: 400, error: validated.error }

  const voters = await eligibleVoters(leagueId)
  if (!voters.ok) return { ok: false, status: 500, error: voters.error }
  if (voters.value.keys.size === 0) {
    return {
      ok: false,
      status: 409,
      error:
        'This league has no eligible voters yet. Create the dynasty and add coaches (or import drivers) first.',
    }
  }

  // Next number per league. Two commissioners opening a motion at the same
  // moment collide on the unique index; retry with the next number.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data: latest, error: latestError } = await db()
      .from('sportsboss_motions')
      .select('motion_number')
      .eq('league_id', leagueId)
      .order('motion_number', { ascending: false })
      .limit(1)
    if (latestError) return { ok: false, status: 500, error: latestError.message }
    const nextNumber =
      ((latest ?? []) as { motion_number: number }[]).reduce(
        (max, row) => Math.max(max, row.motion_number ?? 0),
        0
      ) + 1

    const { data: created, error: insertError } = await db()
      .from('sportsboss_motions')
      .insert({
        league_id: leagueId,
        motion_number: nextNumber,
        title: validated.title,
        body: validated.body,
        category: validated.category,
        threshold: validated.threshold,
        status: 'open',
        created_by: actor.discordId ?? actor.userId ?? null,
        created_by_name: actor.name ?? null,
      })
      .select('id')
      .single()

    if (!insertError && created) {
      const view = await getMotionById(created.id)
      if (!view.ok) return view
      return { ok: true, value: view.value }
    }
    if (insertError && (insertError as { code?: string }).code !== '23505') {
      return { ok: false, status: 500, error: insertError.message }
    }
  }

  return {
    ok: false,
    status: 409,
    error: 'Could not reserve a motion number. Try again.',
  }
}

export async function castVote(
  motionId: string,
  actor: GovernanceActor,
  rawChoice: unknown
): Promise<{ ok: true; value: MotionView } | { ok: false; status: number; error: string }> {
  const choice = normalizeVoteChoice(rawChoice)
  if (!choice) {
    return { ok: false, status: 400, error: 'Vote must be yes, no or abstain.' }
  }

  const found = await getMotionById(motionId)
  if (!found.ok) return found
  const motion = found.value

  const voters = await eligibleVoters(motion.league_id)
  if (!voters.ok) return { ok: false, status: 500, error: voters.error }

  const voterKey = actor.discordId ?? null
  const eligible = Boolean(voterKey && voters.value.keys.has(voterKey))
  const allowed = canCastVote({ status: motion.status, eligible })
  if (!allowed.ok) {
    return { ok: false, status: motion.status === 'open' ? 403 : 409, error: allowed.error }
  }

  const { data: existing, error: existingError } = await db()
    .from('sportsboss_votes')
    .select('id')
    .eq('motion_id', motion.id)
    .eq('voter_id', voterKey)
    .maybeSingle()
  if (existingError) return { ok: false, status: 500, error: existingError.message }

  if (existing) {
    const { error } = await db()
      .from('sportsboss_votes')
      .update({ choice, voter_name: actor.name ?? null })
      .eq('id', existing.id)
    if (error) return { ok: false, status: 500, error: error.message }
  } else {
    const { error } = await db().from('sportsboss_votes').insert({
      motion_id: motion.id,
      voter_id: voterKey,
      voter_name: actor.name ?? null,
      choice,
    })
    if (error && (error as { code?: string }).code !== '23505') {
      return { ok: false, status: 500, error: error.message }
    }
    if (error) {
      // Another request inserted the same voter's ballot first; make sure this
      // one wins rather than silently dropping it.
      const { error: retryError } = await db()
        .from('sportsboss_votes')
        .update({ choice, voter_name: actor.name ?? null })
        .eq('motion_id', motion.id)
        .eq('voter_id', voterKey)
      if (retryError) return { ok: false, status: 500, error: retryError.message }
    }
  }

  return getMotionById(motion.id)
}

export async function decideMotion(
  motionId: string,
  actor: GovernanceActor,
  rawAction: unknown
): Promise<{ ok: true; value: MotionView } | { ok: false; status: number; error: string }> {
  const action: MotionAction | null =
    rawAction === 'close' || rawAction === 'withdraw' ? rawAction : null
  if (!action) {
    return { ok: false, status: 400, error: 'Action must be close or withdraw.' }
  }

  const found = await getMotionById(motionId)
  if (!found.ok) return found
  const motion = found.value

  if (!(await isGovernanceAdmin(motion.league_id, actor))) {
    return {
      ok: false,
      status: 403,
      error: 'Only a league commissioner or governor can close or withdraw a motion.',
    }
  }
  if (!canDecideMotion(motion.status, action)) {
    return { ok: false, status: 409, error: `This motion is already ${motion.status}.` }
  }

  const now = new Date().toISOString()
  const status: MotionStatus = action === 'withdraw' ? 'withdrawn' : motion.tally.outcome

  const { error } = await db()
    .from('sportsboss_motions')
    .update({ status, decided_at: now, updated_at: now })
    .eq('id', motion.id)
  if (error) return { ok: false, status: 500, error: error.message }

  return getMotionById(motion.id)
}

export interface LeagueGovernance {
  league: LeagueHeader
  viewer: {
    canManage: boolean
    eligible: boolean
    voterId: string | null
  }
  eligibleCount: number
  source: VoterSource
  motions: MotionView[]
}

export async function getLeagueGovernance(
  leagueId: string,
  actor: GovernanceActor
): Promise<{ ok: true; value: LeagueGovernance } | { ok: false; status: number; error: string }> {
  const header = await leagueHeader(leagueId)
  if (!header.ok) return header

  const [voters, canManage] = await Promise.all([
    eligibleVoters(leagueId),
    isGovernanceAdmin(leagueId, actor),
  ])
  if (!voters.ok) return { ok: false, status: 500, error: voters.error }
  const motions = await loadMotions(leagueId, voters.value)
  if (!motions.ok) return motions

  const voterId = actor.discordId ?? null
  return {
    ok: true,
    value: {
      league: header.value,
      viewer: {
        canManage,
        eligible: Boolean(voterId && voters.value.keys.has(voterId)),
        voterId,
      },
      eligibleCount: voters.value.keys.size,
      source: voters.value.source,
      motions: motions.value,
    },
  }
}
