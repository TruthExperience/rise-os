// src/app/api/pitboss/telemetry/compliance/export/route.ts
//
// Downloads a round compliance report as CSV, JSON or PDF.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { getStewardLeagues } from '@/lib/pitboss/telemetryPorts'
import { buildComplianceReportForRound } from '@/lib/pitboss/telemetry-compliance-data'
import {
  complianceCsv,
  complianceJson,
  compliancePdf,
} from '@/lib/pitboss/telemetry-compliance'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

function slug(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'round'
  )
}

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  const leagueId = req.nextUrl.searchParams.get('league_id') ?? ''
  const roundId = req.nextUrl.searchParams.get('round_id') ?? ''
  const format = (req.nextUrl.searchParams.get('format') ?? 'csv').toLowerCase()
  if (!leagueId || !roundId) {
    return NextResponse.json(
      { error: 'league_id and round_id are required' },
      { status: 400, headers: noStore }
    )
  }
  if (!['csv', 'json', 'pdf'].includes(format)) {
    return NextResponse.json(
      { error: 'format must be csv, json or pdf' },
      { status: 400, headers: noStore }
    )
  }

  try {
    const leagues = await getStewardLeagues(driver.id)
    const league = leagues.find((l) => l.id === leagueId)
    if (!league) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
    }
    const loaded = await buildComplianceReportForRound({
      leagueId,
      leagueName: league.name,
      roundId,
    })
    if (!loaded.report) {
      return NextResponse.json(
        { error: loaded.upcoming ? 'Session has not started yet' : 'Round not found' },
        { status: 404, headers: noStore }
      )
    }
    const report = loaded.report
    const base = `pitboss-compliance-${slug(report.roundName)}-${report.raceTime.slice(0, 10)}`
    if (format === 'csv') {
      return new NextResponse(complianceCsv(report), {
        headers: {
          ...noStore,
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${base}.csv"`,
        },
      })
    }
    if (format === 'json') {
      return new NextResponse(complianceJson(report), {
        headers: {
          ...noStore,
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${base}.json"`,
        },
      })
    }
    const pdf = compliancePdf(report)
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        ...noStore,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${base}.pdf"`,
      },
    })
  } catch (error: any) {
    console.error('[telemetry/compliance/export] GET failed:', error?.message)
    return NextResponse.json({ error: 'Export failed' }, { status: 500, headers: noStore })
  }
}
