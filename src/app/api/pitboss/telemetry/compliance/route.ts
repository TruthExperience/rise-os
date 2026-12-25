// src/app/api/pitboss/telemetry/compliance/route.ts
//
// Steward compliance view for one league round: rounds list plus the latest
// compliance report for the selected round.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { getStewardLeagues } from '@/lib/pitboss/telemetryPorts'
import {
  buildComplianceReportForRound,
  listComplianceRounds,
} from '@/lib/pitboss/telemetry-compliance-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  try {
    const leagues = await getStewardLeagues(driver.id)
    const requestedLeagueId = req.nextUrl.searchParams.get('league_id')
    const leagueId = requestedLeagueId || leagues[0]?.id || ''
    if (!leagueId || !leagues.some((l) => l.id === leagueId)) {
      if (leagues.length === 0) {
        return NextResponse.json(
          { leagues: [], leagueId: null, rounds: [], selectedRoundId: null, report: null },
          { headers: noStore }
        )
      }
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
    }
    const league = leagues.find((l) => l.id === leagueId)!
    const now = new Date()
    const rounds = await listComplianceRounds(leagueId, now)
    const requestedRoundId = req.nextUrl.searchParams.get('round_id')
    const dueRounds = rounds.filter((r) => r.isDue)
    const defaultRound =
      dueRounds.find((r) => r.confirmedCount > 0) ?? dueRounds[0] ?? rounds[0]
    const selectedRoundId =
      requestedRoundId && rounds.some((r) => r.id === requestedRoundId)
        ? requestedRoundId
        : defaultRound?.id ?? null

    let loaded: Awaited<ReturnType<typeof buildComplianceReportForRound>> = {
      report: null,
      upcoming: false,
      raceTime: null,
      roundName: null,
    }
    if (selectedRoundId) {
      loaded = await buildComplianceReportForRound({
        leagueId,
        leagueName: league.name,
        roundId: selectedRoundId,
        now,
      })
    }

    return NextResponse.json(
      {
        leagues,
        leagueId,
        rounds,
        selectedRoundId,
        report: loaded.report,
        upcoming: loaded.upcoming,
        raceTime: loaded.raceTime,
        roundName: loaded.roundName,
        serverTime: now.toISOString(),
      },
      { headers: noStore }
    )
  } catch (error: any) {
    console.error('[telemetry/compliance] GET failed:', error?.message)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500, headers: noStore })
  }
}
