// POST /api/pitboss/results/screenshot
//
// Reads one screenshot of a race results screen with the same vision gateway
// the Discord picture imports use, matches the names on it to the league's
// drivers and returns the rows to fill. It saves nothing: the steward checks
// the filled rows on the Race Results page and presses Save there.
//
// Body: { league_id: string, image: string }  (image is a png/jpg/webp data URL)
// Steward only — the same licence check as POST /api/pitboss/results.

import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { createAdminClient } from '@/lib/supabase/server'
import { readPicture } from '@/lib/discord/picture'
import {
  buildScreenshotPrompt,
  parseScreenshotAnswer,
  type PointsTableData,
  type ScreenshotDriver,
} from '@/lib/pitboss/results-screenshot'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const STEWARD_ROLES = ['STW', 'HEAD_STW', 'BSAC_CHIEF']
const MAX_IMAGE_BYTES = 3 * 1024 * 1024
const IMAGE_RE = /^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=\s]+)$/i

export async function POST(req: NextRequest) {
  const authed = await getAuthedDriver()
  if (!authed) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const leagueId = typeof body?.league_id === 'string' ? body.league_id : ''
  const image = typeof body?.image === 'string' ? body.image : ''
  if (!leagueId || !image) {
    return NextResponse.json({ error: 'league_id and image are required' }, { status: 400 })
  }

  const match = IMAGE_RE.exec(image)
  if (!match) {
    return NextResponse.json(
      { error: 'Attach a png, jpg or webp screenshot.' },
      { status: 400 }
    )
  }
  const bytes = Buffer.from(match[2].replace(/\s+/g, ''), 'base64').byteLength
  if (bytes === 0) {
    return NextResponse.json({ error: 'That picture is empty.' }, { status: 400 })
  }
  if (bytes > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: 'That picture is over 3 MB — use a smaller screenshot or a tighter crop.' },
      { status: 413 }
    )
  }

  const pb = createAdminClient().schema('pitboss')

  const { data: licence, error: licenceError } = await pb
    .from('licences')
    .select('id')
    .eq('driver_id', authed.id)
    .eq('league_id', leagueId)
    .eq('status', 'active')
    .in('role_code', STEWARD_ROLES)
    .limit(1)
    .maybeSingle()
  if (licenceError) {
    return NextResponse.json({ error: licenceError.message }, { status: 500 })
  }
  if (!licence) {
    return NextResponse.json({ error: 'Steward access required' }, { status: 403 })
  }

  // Every member of the league, so names and saved gamertags can match the
  // names the picture shows.
  const { data: members, error: membersError } = await pb
    .from('driver_leagues')
    .select('driver_id')
    .eq('league_id', leagueId)
  if (membersError) {
    return NextResponse.json({ error: membersError.message }, { status: 500 })
  }
  const driverIds = [...new Set((members ?? []).map((m: any) => m.driver_id as string))]
  if (driverIds.length === 0) {
    return NextResponse.json(
      { error: 'No drivers are registered in this league.' },
      { status: 422 }
    )
  }

  const { data: driverRows, error: driversError } = await pb
    .from('drivers')
    .select('id, display_name, discord_username')
    .in('id', driverIds)
  if (driversError) {
    return NextResponse.json({ error: driversError.message }, { status: 500 })
  }

  const { data: tagRows } = await pb
    .from('driver_gamertags')
    .select('driver_id, gamertag')
    .in('driver_id', driverIds)
  const tagsByDriver = new Map<string, string[]>()
  for (const row of tagRows ?? []) {
    const parts = String(row.gamertag ?? '')
      .split('/')
      .map((t) => t.trim())
      .filter(Boolean)
    if (parts.length === 0) continue
    tagsByDriver.set(row.driver_id, [...(tagsByDriver.get(row.driver_id) ?? []), ...parts])
  }

  const sorted = [...(driverRows ?? [])].sort((a: any, b: any) =>
    String(a.display_name || a.discord_username || '').localeCompare(
      String(b.display_name || b.discord_username || '')
    )
  )
  const drivers: ScreenshotDriver[] = sorted.map((d: any, index: number) => ({
    code: `D${index + 1}`,
    id: d.id,
    name: d.display_name || d.discord_username || 'Driver',
    tokens: [
      d.display_name && d.display_name !== d.discord_username ? d.discord_username : '',
      ...(tagsByDriver.get(d.id) ?? []),
    ].filter(Boolean),
  }))

  const { data: tableRows } = await pb
    .from('league_points_table')
    .select('position, points, fastest_lap_bonus, pole_bonus, cleanest_driver_bonus, sprint_points')
    .eq('league_id', leagueId)
  const positions: PointsTableData['positions'] = {}
  let fastest_lap_bonus = 0
  let pole_bonus = 0
  let cleanest_driver_bonus = 0
  for (const row of tableRows ?? []) {
    positions[String(row.position)] = {
      points: Number(row.points ?? 0),
      sprint: Number(row.sprint_points ?? 0),
    }
    fastest_lap_bonus = Math.max(fastest_lap_bonus, Number(row.fastest_lap_bonus ?? 0))
    pole_bonus = Math.max(pole_bonus, Number(row.pole_bonus ?? 0))
    cleanest_driver_bonus = Math.max(cleanest_driver_bonus, Number(row.cleanest_driver_bonus ?? 0))
  }
  const points_table: PointsTableData = { positions, fastest_lap_bonus, cleanest_driver_bonus, pole_bonus }

  const answer = await readPicture(
    buildScreenshotPrompt(drivers),
    image,
    'Try a tighter crop of the results screen.'
  )
  if (!answer.ok) {
    return NextResponse.json({ error: answer.error }, { status: 422 })
  }

  const parsed = parseScreenshotAnswer(answer.value, drivers)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 422 })
  }

  return NextResponse.json({
    session: parsed.session,
    fills: parsed.fills,
    unmatched: parsed.unmatched,
    points_table,
  })
}
