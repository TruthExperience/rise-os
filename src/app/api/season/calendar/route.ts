import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'

// NOTE: previously gated on getServerSession(authOptions) (next-auth),
// which is a different auth system than the rest of the app now uses —
// see the identical fix in /api/pitboss/drivers/me/leagues. Swapped to
// getAuthedDriver() (Supabase Auth) to match. This route only needed the
// session as an auth gate (nothing else referenced session.user), so the
// swap is a straight substitution.

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const leagueId = req.nextUrl.searchParams.get('league_id')
  if (!leagueId) {
    return NextResponse.json({ error: 'league_id is required' }, { status: 400 })
  }

  const supabase = createAdminClient()

  const [roundsResult, divisionsResult, seasonsResult] = await Promise.all([
    supabase
      .schema('rise_os')
      .from('calendar_rounds')
      .select('*')
      .eq('league_id', leagueId)
      .order('race_date', { ascending: true, nullsFirst: false })
      .order('break_start', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true }),
    supabase
      .schema('rise_os')
      .from('league_divisions')
      .select('id, division_code, division_name, series_label, tier_order')
      .eq('league_id', leagueId)
      .order('tier_order', { ascending: true, nullsFirst: false })
      .order('division_code', { ascending: true }),
    supabase
      .schema('rise_os')
      .from('seasons')
      .select('season_number, name, status')
      .eq('league_id', leagueId)
      .order('season_number', { ascending: true }),
  ])

  const { data, error } = roundsResult
  if (error) {
    console.error('[season/calendar]', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Divisions let the calendar page split a league's rounds by division.
  // A failed division read still returns the rounds, just without the toggle.
  if (divisionsResult.error) {
    console.error('[season/calendar] divisions', divisionsResult.error)
  }

  // Seasons let the calendar page show one season at a time.
  // A failed season read still returns the rounds, just without the selector.
  if (seasonsResult.error) {
    console.error('[season/calendar] seasons', seasonsResult.error)
  }

  return NextResponse.json({
    rounds: data ?? [],
    divisions: divisionsResult.data ?? [],
    seasons: seasonsResult.data ?? [],
  })
}
