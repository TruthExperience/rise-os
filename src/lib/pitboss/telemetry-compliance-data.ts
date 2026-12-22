// PitBoss — loads telemetry compliance data for a league round.
//
// A compliance report covers one round's race session. Expected drivers are
// the confirmed round check-ins. Telemetry sessions are matched by league and
// start time inside the compliance window around the round's posted race time.
import { createAdminClient } from '@/lib/supabase/server'
import {
  complianceWindow,
  evaluateRoundCompliance,
  type ComplianceIncidentInput,
  type ComplianceReport,
  type ComplianceSessionInput,
  type ComplianceSnapshot,
} from '@/lib/pitboss/telemetry-compliance'

export interface ComplianceRoundSummary {
  id: string
  roundNumber: number | null
  seasonNumber: number | null
  name: string
  circuit: string | null
  raceDate: string | null
  raceTime: string
  confirmedCount: number
  isDue: boolean
}

const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

function extractSnapshot(data: any): ComplianceSnapshot | null {
  const packets = data?.packets
  if (!packets || typeof packets !== 'object') return null
  const session = packets.session ?? {}
  const idx = session.header?.playerCarIndex
  const lap =
    typeof idx === 'number' && Array.isArray(packets.lapData?.lapData)
      ? packets.lapData.lapData[idx]
      : null
  return {
    sessionTimeLeftS: num(session.sessionTimeLeft),
    sessionDurationS: num(session.sessionDuration),
    totalLaps: num(session.totalLaps),
    currentLap: num(lap?.currentLapNum),
    resultStatus: num(lap?.resultStatus),
  }
}

export async function listComplianceRounds(
  leagueId: string,
  now: Date = new Date()
): Promise<ComplianceRoundSummary[]> {
  const admin = createAdminClient()

  const { data: roundRows, error: roundError } = await admin
    .schema('rise_os')
    .from('calendar_rounds')
    .select('id, round_number, season_number, name, circuit, race_date, type')
    .eq('league_id', leagueId)
    .order('season_number', { ascending: false })
    .order('round_number', { ascending: true })
  if (roundError) throw roundError

  const rounds = ((roundRows ?? []) as any[]).filter(
    (r) => String(r.type ?? '').toLowerCase() !== 'break'
  )
  if (rounds.length === 0) return []
  const roundIds = rounds.map((r) => r.id as string)

  const [{ data: postRows, error: postError }, { data: checkinRows, error: checkinError }] =
    await Promise.all([
      admin
        .schema('pitboss')
        .from('round_checkin_posts')
        .select('round_id, race_time')
        .in('round_id', roundIds)
        .not('race_time', 'is', null)
        .order('race_time', { ascending: true }),
      admin
        .schema('pitboss')
        .from('round_checkins')
        .select('round_id, status')
        .in('round_id', roundIds)
        .eq('status', 'confirmed'),
    ])
  if (postError) throw postError
  if (checkinError) throw checkinError

  const raceTimeByRound = new Map<string, string>()
  for (const post of (postRows ?? []) as any[]) {
    if (post.round_id && post.race_time && !raceTimeByRound.has(post.round_id)) {
      raceTimeByRound.set(post.round_id, new Date(post.race_time).toISOString())
    }
  }
  const confirmedByRound = new Map<string, Set<string>>()
  for (const row of (checkinRows ?? []) as any[]) {
    if (!row.round_id) continue
    const set = confirmedByRound.get(row.round_id) ?? new Set<string>()
    set.add(row.driver_id)
    confirmedByRound.set(row.round_id, set)
  }

  const nowMs = now.getTime()
  return rounds
    .filter((r) => raceTimeByRound.has(r.id))
    .map((r) => {
      const raceTime = raceTimeByRound.get(r.id) as string
      return {
        id: r.id as string,
        roundNumber: num(r.round_number),
        seasonNumber: num(r.season_number),
        name: r.name || r.circuit || `Round ${r.round_number ?? ''}`.trim(),
        circuit: r.circuit ?? null,
        raceDate: r.race_date ?? null,
        raceTime,
        confirmedCount: confirmedByRound.get(r.id)?.size ?? 0,
        isDue: nowMs >= Date.parse(raceTime),
      }
    })
    .sort((a, b) => Date.parse(b.raceTime) - Date.parse(a.raceTime))
}

export interface LoadedComplianceRound {
  report: ComplianceReport | null
  upcoming: boolean
  raceTime: string | null
  roundName: string | null
}

export async function buildComplianceReportForRound(params: {
  leagueId: string
  leagueName: string
  roundId: string
  now?: Date
}): Promise<LoadedComplianceRound> {
  const admin = createAdminClient()
  const now = params.now ?? new Date()

  const { data: roundRow, error: roundError } = await admin
    .schema('rise_os')
    .from('calendar_rounds')
    .select('id, league_id, round_number, name, circuit')
    .eq('id', params.roundId)
    .eq('league_id', params.leagueId)
    .maybeSingle()
  if (roundError) throw roundError
  if (!roundRow) return { report: null, upcoming: false, raceTime: null, roundName: null }

  const roundName = (roundRow as any).name || (roundRow as any).circuit || `Round ${(roundRow as any).round_number ?? ''}`.trim()

  const { data: postRow, error: postError } = await admin
    .schema('pitboss')
    .from('round_checkin_posts')
    .select('race_time')
    .eq('round_id', params.roundId)
    .not('race_time', 'is', null)
    .order('race_time', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (postError) throw postError
  if (!postRow?.race_time) {
    return { report: null, upcoming: false, raceTime: null, roundName }
  }
  const raceTime = new Date(postRow.race_time).toISOString()
  if (now.getTime() < Date.parse(raceTime)) {
    return { report: null, upcoming: true, raceTime, roundName }
  }

  const { data: checkinRows, error: checkinError } = await admin
    .schema('pitboss')
    .from('round_checkins')
    .select('driver_id')
    .eq('round_id', params.roundId)
    .eq('status', 'confirmed')
  if (checkinError) throw checkinError
  const driverIds = [
    ...new Set(
      ((checkinRows ?? []) as any[])
        .map((row) => row.driver_id as string | null)
        .filter((id): id is string => !!id)
    ),
  ]

  const driverNames = new Map<string, string | null>()
  if (driverIds.length > 0) {
    const { data: driverRows, error: driverError } = await admin
      .schema('pitboss')
      .from('drivers')
      .select('id, display_name, discord_username')
      .in('id', driverIds)
    if (driverError) throw driverError
    for (const d of (driverRows ?? []) as any[]) {
      driverNames.set(d.id, d.display_name || d.discord_username || null)
    }
  }

  const window = complianceWindow(raceTime)
  const { data: sessionRows, error: sessionError } = await admin
    .schema('pitboss')
    .from('telemetry_sessions')
    .select('id, driver_id, session_uid, session_type, track, status, started_at, ended_at')
    .eq('league_id', params.leagueId)
    .gte('started_at', window.start.toISOString())
    .lte('started_at', window.end.toISOString())
    .order('started_at', { ascending: false })
    .limit(500)
  if (sessionError) throw sessionError

  const sessions = (sessionRows ?? []) as any[]
  const sessionIds = sessions.map((s) => s.id as string)

  const lapCounts = new Map<string, number>()
  const liveBySession = new Map<string, { data: any; updatedAt: string }>()
  if (sessionIds.length > 0) {
    const [{ data: lapRows, error: lapError }, { data: liveRows, error: liveError }] =
      await Promise.all([
        admin
          .schema('pitboss')
          .from('telemetry_laps')
          .select('session_id')
          .in('session_id', sessionIds)
          .limit(5000),
        admin
          .schema('pitboss')
          .from('telemetry_live_data')
          .select('session_id, data, updated_at')
          .in('session_id', sessionIds),
      ])
    if (lapError) throw lapError
    if (liveError) throw liveError
    for (const lap of (lapRows ?? []) as any[]) {
      lapCounts.set(lap.session_id, (lapCounts.get(lap.session_id) ?? 0) + 1)
    }
    for (const row of (liveRows ?? []) as any[]) {
      liveBySession.set(row.session_id, { data: row.data, updatedAt: row.updated_at })
    }
  }

  const sessionInputs: ComplianceSessionInput[] = sessions.map((s) => {
    const live = liveBySession.get(s.id)
    return {
      id: s.id,
      driverId: s.driver_id ?? null,
      sessionUid: s.session_uid ?? '',
      sessionType: s.session_type ?? 'practice',
      track: s.track ?? null,
      status: s.status ?? 'active',
      startedAt: new Date(s.started_at).toISOString(),
      endedAt: s.ended_at ? new Date(s.ended_at).toISOString() : null,
      lapCount: lapCounts.get(s.id) ?? 0,
      liveUpdatedAt: live ? new Date(live.updatedAt).toISOString() : null,
      snapshot: live ? extractSnapshot(live.data) : null,
    }
  })

  const roundNumber = num((roundRow as any).round_number)
  let incidentQuery = admin
    .schema('pitboss')
    .from('incidents')
    .select('id, accused_driver_id, created_at, incident_type, round, round_id, lap')
    .eq('league_id', params.leagueId)
  incidentQuery =
    roundNumber !== null
      ? incidentQuery.or(`round_id.eq.${params.roundId},round.eq.${roundNumber}`)
      : incidentQuery.eq('round_id', params.roundId)
  const { data: incidentRows, error: incidentError } = await incidentQuery.limit(500)
  if (incidentError) throw incidentError

  const incidents: ComplianceIncidentInput[] = ((incidentRows ?? []) as any[]).map((i) => ({
    id: i.id,
    driverId: i.accused_driver_id ?? null,
    createdAt: new Date(i.created_at).toISOString(),
    incidentType: i.incident_type ?? null,
    lap: num(i.lap),
  }))

  const report = evaluateRoundCompliance({
    leagueId: params.leagueId,
    leagueName: params.leagueName,
    roundId: params.roundId,
    roundName,
    roundNumber,
    raceTime,
    expectedDrivers: driverIds.map((id) => ({ driverId: id, name: driverNames.get(id) ?? null })),
    sessions: sessionInputs,
    incidents,
    now: now.toISOString(),
  })

  return { report, upcoming: false, raceTime, roundName }
}
