// src/app/api/pitboss/telemetry/live/route.ts
//
// Live Race Director feed. Reads the latest UDP snapshot for each active live
// session in the leagues the caller stewards or directs, groups drivers who
// are in the same F1 game session, and returns ready-to-render race data.
import { NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { createAdminClient } from '@/lib/supabase/server'
import { getStewardLeagues } from '@/lib/pitboss/telemetryPorts'
import { buildLiveRace, type LiveRace } from '@/lib/pitboss/live-race'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
/** A snapshot older than this is treated as stale (forwarder sends every 2s). */
const LIVE_WINDOW_MS = 20_000

function rawSessionUid(sessionUid: string): string {
  const i = sessionUid.indexOf(':')
  return i >= 0 ? sessionUid.slice(i + 1) : sessionUid
}

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  try {
    const admin = createAdminClient()
    const leagues = await getStewardLeagues(driver.id)
    if (leagues.length === 0) {
      return NextResponse.json(
        { leagues: [], races: [], serverTime: new Date().toISOString() },
        { headers: noStore }
      )
    }
    const leagueNames = new Map(leagues.map((l) => [l.id, l.name]))

    const { data: sessionRows, error: sessionError } = await admin
      .schema('pitboss')
      .from('telemetry_sessions')
      .select('id, driver_id, league_id, session_uid, started_at')
      .in('league_id', leagues.map((l) => l.id))
      .eq('source', 'live_udp')
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(200)
    if (sessionError) throw sessionError

    const sessions = (sessionRows ?? []) as any[]
    if (sessions.length === 0) {
      return NextResponse.json(
        { leagues, races: [], serverTime: new Date().toISOString() },
        { headers: noStore }
      )
    }

    const since = new Date(Date.now() - LIVE_WINDOW_MS).toISOString()
    const { data: liveRows, error: liveError } = await admin
      .schema('pitboss')
      .from('telemetry_live_data')
      .select('session_id, data, updated_at')
      .in('session_id', sessions.map((s) => s.id))
      .gte('updated_at', since)
    if (liveError) throw liveError

    const liveBySession = new Map<string, { data: any; updatedAt: string }>()
    for (const row of (liveRows ?? []) as any[]) {
      liveBySession.set(row.session_id, { data: row.data, updatedAt: row.updated_at })
    }

    // Group every active session by league + raw F1 session UID, so drivers in
    // the same race share one race card, and keep the freshest snapshot.
    type Group = {
      leagueId: string
      rawUid: string
      driverIds: Set<string>
      snapshot?: { data: any; updatedAt: string; driverId: string | null }
    }
    const groups = new Map<string, Group>()
    for (const s of sessions) {
      const leagueId = s.league_id as string
      if (!leagueId || !leagueNames.has(leagueId) || !s.session_uid) continue
      const rawUid = rawSessionUid(String(s.session_uid))
      const key = `${leagueId}:${rawUid}`
      let group = groups.get(key)
      if (!group) {
        group = { leagueId, rawUid, driverIds: new Set() }
        groups.set(key, group)
      }
      if (s.driver_id) group.driverIds.add(s.driver_id)

      const live = liveBySession.get(s.id)
      if (!live) continue
      const current = group.snapshot
      if (!current || new Date(live.updatedAt).getTime() > new Date(current.updatedAt).getTime()) {
        group.snapshot = { data: live.data, updatedAt: live.updatedAt, driverId: s.driver_id ?? null }
      }
    }

    const liveGroups = [...groups.values()].filter((g) => g.snapshot)
    if (liveGroups.length === 0) {
      return NextResponse.json(
        { leagues, races: [], serverTime: new Date().toISOString() },
        { headers: noStore }
      )
    }

    const driverIds = [...new Set(liveGroups.flatMap((g) => [...g.driverIds]))]
    const { data: driverRows } = await admin
      .schema('pitboss')
      .from('drivers')
      .select('id, display_name, discord_username')
      .in('id', driverIds)
    const names = new Map<string, string | null>(
      ((driverRows ?? []) as any[]).map((d) => [
        d.id as string,
        (d.display_name || d.discord_username || null) as string | null,
      ])
    )

    const races: LiveRace[] = liveGroups.map((group) => {
      const snap = group.snapshot!
      return buildLiveRace({
        leagueId: group.leagueId,
        leagueName: leagueNames.get(group.leagueId) ?? '',
        rawSessionUid: group.rawUid,
        capturedAt: String(snap.data?.capturedAt ?? snap.updatedAt),
        updatedAt: snap.updatedAt,
        connectedDrivers: [...group.driverIds].map((id) => ({ driverId: id, name: names.get(id) ?? null })),
        packets: snap.data?.packets,
      })
    })
    races.sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime())

    return NextResponse.json(
      { leagues, races, serverTime: new Date().toISOString() },
      { headers: noStore }
    )
  } catch (error: any) {
    console.error('[telemetry/live] GET failed:', error?.message)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500, headers: noStore })
  }
}
