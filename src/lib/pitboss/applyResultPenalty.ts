// FILE: src/lib/pitboss/applyResultPenalty.ts   (replace the whole file)
//
// Applies a guilty steward ruling to the classification: moves a driver down
// after a position drop, and adds a time penalty to the race time. Both are
// put back if an appeal overturns the ruling.
//
// Position drop: results don't store lap-by-lap data, so the steward reads the
// new position off the timing screen and enters it as `position_drop`
// (positions lost). For each result moved, points are re-based on
// league_points_table. Anything on top of the table value (fastest-lap bonus,
// a manual tweak) is kept:
//   new = old - table(oldPos) + table(newPos)
// Sprint results are not touched. Every change is logged in
// pitboss.result_adjustments so it can be reverted.
//
// Time penalty: `time_penalty_seconds` is added to the driver's
// results.race_time_seconds, which is what the results page, the round post
// and the card read; penalty_time_seconds is incremented for the record. The
// incident's unserved time row in penalty_ledger is claimed with served_at
// before the result is touched, so a retried resolve, verdict or appeal can't
// add the seconds twice. An overturn clears the claim and takes the seconds
// back out.
//
// Grid penalties stay on the ledger and are served by hand at the next round.
//
// Standings: recompute_driver_standings() rebuilds driver_standings from
// results.finish_position and results.points_earned for EVERY league, so it is
// called once per operation. Callers that run several operations in one
// request pass { recompute: false } and call it themselves once at the end.

import type { SupabaseClient } from '@supabase/supabase-js'
import { syncStandingsToDiscord, postRoundResultsToDiscord } from '@/lib/discord/standings-post'

interface IncidentLike {
  id: string
  league_id: string
  // pitboss.incidents.season and pitboss.results.season are both TEXT.
  season: string | number | null
  round: number | null
  accused_driver_id: string | null
}

export interface AdjustOutcome {
  applied: boolean
  note?: string
}

export interface AdjustOptions {
  // Default true. Pass false when the caller recomputes standings itself.
  recompute?: boolean
}

// result_adjustments.season is an integer column, results.season is text.
// Returns null for anything that isn't a whole number so the log insert
// can't fail on a value like "S1".
function toIntOrNull(v: unknown): number | null {
  if (v == null || String(v).trim() === '') return null
  const n = Number(v)
  return Number.isInteger(n) ? n : null
}

async function pointsByPosition(
  supabase: SupabaseClient,
  leagueId: string
): Promise<Map<number, number>> {
  const { data } = await supabase
    .schema('pitboss')
    .from('league_points_table')
    .select('position, points')
    .eq('league_id', leagueId)
  return new Map((data ?? []).map((r: any) => [Number(r.position), Number(r.points ?? 0)]))
}

// Best-effort undo of rows already moved, used when a later step fails.
async function restoreRows(supabase: SupabaseClient, log: any[]): Promise<number> {
  let failed = 0
  for (const l of log) {
    const { error } = await supabase
      .schema('pitboss')
      .from('results')
      .update({ finish_position: l.finish_before, points_earned: l.points_before })
      .eq('id', l.result_id)
    if (error) failed++
  }
  return failed
}

export async function applyPositionDrop(
  supabase: SupabaseClient,
  incident: IncidentLike,
  drop: number,
  opts: AdjustOptions = {}
): Promise<AdjustOutcome> {
  const recompute = opts.recompute !== false

  if (!drop || drop <= 0) return { applied: false }
  if (!incident.accused_driver_id || incident.season == null || incident.round == null) {
    return { applied: false, note: 'Incident has no accused driver, season or round, so no result was changed.' }
  }

  // Never apply the same incident twice.
  const { data: active } = await supabase
    .schema('pitboss')
    .from('result_adjustments')
    .select('id')
    .eq('incident_id', incident.id)
    .is('reverted_at', null)
    .limit(1)
  if (active && active.length > 0) {
    return { applied: false, note: 'This incident has already moved results. Revert it before applying a new drop.' }
  }

  // dnf is nullable on older rows, so "not DNF" has to include NULL.
  const { data: rows, error } = await supabase
    .schema('pitboss')
    .from('results')
    .select('id, driver_id, finish_position, points_earned, dnf')
    .eq('league_id', incident.league_id)
    .eq('season', String(incident.season))
    .eq('round', incident.round)
    .not('finish_position', 'is', null)
    .or('dnf.is.null,dnf.eq.false')
    .order('finish_position', { ascending: true })
  if (error) return { applied: false, note: `Couldn't load results: ${error.message}` }

  const classified = rows ?? []
  const accused = classified.find((r: any) => r.driver_id === incident.accused_driver_id)
  if (!accused) {
    return { applied: false, note: 'No classified result found for the accused driver in that round.' }
  }

  const from = Number(accused.finish_position)
  const last = Math.max(...classified.map((r: any) => Number(r.finish_position)))
  const to = Math.min(from + drop, last)
  if (to <= from) return { applied: false, note: 'Driver already last, nothing to move.' }

  const table = await pointsByPosition(supabase, incident.league_id)
  const pts = (pos: number) => table.get(pos) ?? 0
  const rebase = (oldPts: number, oldPos: number, newPos: number) =>
    Math.max(0, Number(oldPts ?? 0) - pts(oldPos) + pts(newPos))

  const seasonInt = toIntOrNull(incident.season)

  // Everyone between the accused and their new slot moves up one place; the
  // accused goes to the new slot. (results has no unique index on
  // finish_position, only on league/driver/season/round, so no parking step.)
  const moves = [
    ...classified
      .filter((r: any) => Number(r.finish_position) > from && Number(r.finish_position) <= to)
      .map((r: any) => ({ row: r, before: Number(r.finish_position), after: Number(r.finish_position) - 1 })),
    { row: accused, before: from, after: to },
  ]

  const log: any[] = []
  for (const m of moves) {
    const newPts = rebase(m.row.points_earned, m.before, m.after)
    const { error: upErr } = await supabase
      .schema('pitboss')
      .from('results')
      .update({ finish_position: m.after, points_earned: newPts })
      .eq('id', m.row.id)
    if (upErr) {
      const failed = await restoreRows(supabase, log)
      return {
        applied: false,
        note: failed > 0
          ? `Couldn't update results: ${upErr.message}. Some rows could not be restored, so check this round's results by hand.`
          : `Couldn't update results: ${upErr.message}. Nothing was changed.`,
      }
    }
    log.push({
      incident_id: incident.id,
      result_id: m.row.id,
      league_id: incident.league_id,
      season: seasonInt,
      round: incident.round,
      finish_before: m.before,
      finish_after: m.after,
      points_before: Number(m.row.points_earned ?? 0),
      points_after: newPts,
    })
  }

  const { error: logErr } = await supabase
    .schema('pitboss')
    .from('result_adjustments')
    .insert(log)
  if (logErr) {
    // Without the log the change can't be reverted later, so put it back.
    const failed = await restoreRows(supabase, log)
    return {
      applied: false,
      note: failed > 0
        ? `Couldn't log the change (${logErr.message}) and some rows could not be restored. Check this round's results by hand.`
        : `Couldn't log the change (${logErr.message}), so results were left as they were.`,
    }
  }

  if (recompute) {
    const rc = await supabase.schema('pitboss').rpc('recompute_driver_standings')
    if (rc.error) {
      return { applied: true, note: `Results moved, but standings recompute failed: ${rc.error.message}` }
    }
    await postRoundResultsToDiscord(incident.league_id, incident.season as string, incident.round as number)
    await syncStandingsToDiscord(incident.league_id)
  }
  return { applied: true }
}

// A ticket can be filed before its round is linked to a season. Fall back to
// the season on that round's results so the penalty still finds its result.
async function resolveResultSeason(
  supabase: SupabaseClient,
  incident: IncidentLike
): Promise<string | null> {
  if (incident.season != null && String(incident.season).trim() !== '') return String(incident.season)
  if (incident.round == null) return null
  const { data } = await supabase
    .schema('pitboss')
    .from('results')
    .select('season')
    .eq('league_id', incident.league_id)
    .eq('round', incident.round)
    .not('season', 'is', null)
    .limit(1)
    .maybeSingle()
  const s = (data as any)?.season
  return s == null || String(s).trim() === '' ? null : String(s)
}

// race_time_seconds is numeric(10,3); keep additions at the same precision so
// 2831.692 + 5 lands on 2836.692 rather than a floating-point tail.
function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}

// Adds the incident's unserved time penalty to the driver's race time for the
// round. penalty_ledger.served_at is the claim: the UPDATE only returns rows
// nobody has served, so a second call (retry, double tap, re-run verdict)
// finds nothing to do. Returns applied:false without a note in that case.
export async function applyTimePenalty(
  supabase: SupabaseClient,
  incident: IncidentLike,
  seconds: number,
  opts: AdjustOptions = {}
): Promise<AdjustOutcome> {
  const recompute = opts.recompute !== false

  if (!seconds || seconds <= 0) return { applied: false }
  if (!incident.accused_driver_id || incident.round == null) {
    return { applied: false, note: 'Incident has no accused driver or round, so no race time was changed.' }
  }
  // The season is not always on the ticket; read it off the round's results.
  const season = await resolveResultSeason(supabase, incident)
  if (season == null) {
    return { applied: false, note: 'This round is not linked to a season, so the time penalty has no result to land on.' }
  }

  const { data: claimed, error: claimError } = await supabase
    .schema('pitboss')
    .from('penalty_ledger')
    .update({ served_at: new Date().toISOString() })
    .eq('incident_id', incident.id)
    .eq('penalty_type', 'time')
    .is('served_at', null)
    .is('removed_at', null)
    .select('id, time_penalty_seconds')

  if (claimError) {
    return { applied: false, note: `Couldn't mark the time penalty as served: ${claimError.message}` }
  }
  if (!claimed || claimed.length === 0) return { applied: false }

  const unclaim = async () => {
    const { error } = await supabase
      .schema('pitboss')
      .from('penalty_ledger')
      .update({ served_at: null })
      .in('id', claimed.map((r: any) => r.id))
    if (error) console.error('[apply_time] could not release served_at claim', error)
  }

  const claimedSeconds = round3(
    claimed.reduce((sum: number, r: any) => sum + Number(r.time_penalty_seconds ?? 0), 0)
  )

  // A repeat verdict writes a second, unserved time row for the same incident.
  // Compare the ruling against what is already served so only the difference
  // is added — repeating the same penalty contributes nothing.
  const { data: servedRows, error: servedError } = await supabase
    .schema('pitboss')
    .from('penalty_ledger')
    .select('time_penalty_seconds')
    .eq('incident_id', incident.id)
    .eq('penalty_type', 'time')
    .not('served_at', 'is', null)
    .is('removed_at', null)

  if (servedError) {
    await unclaim()
    return { applied: false, note: `Couldn't read the served time penalties: ${servedError.message}` }
  }

  const servedNow = round3(
    (servedRows ?? []).reduce((sum: number, r: any) => sum + Number(r.time_penalty_seconds ?? 0), 0)
  )
  const alreadyServed = round3(servedNow - claimedSeconds)
  const toAdd = round3(seconds - alreadyServed)

  if (toAdd <= 0) {
    // Everything this ruling asks for is already in the result. The claim on
    // the extra rows stays so a retry can't pick them up again.
    return { applied: false }
  }

  const { data: row, error: rowError } = await supabase
    .schema('pitboss')
    .from('results')
    .select('id, race_time_seconds, gap_seconds, penalty_time_seconds')
    .eq('league_id', incident.league_id)
    .eq('season', season)
    .eq('round', incident.round)
    .eq('driver_id', incident.accused_driver_id)
    .maybeSingle()

  if (rowError) {
    await unclaim()
    return { applied: false, note: `Couldn't load the result: ${rowError.message}` }
  }
  const before = row?.race_time_seconds == null ? null : Number(row.race_time_seconds)
  const gapBefore = row?.gap_seconds == null ? null : Number(row.gap_seconds)
  // A round entered from a timing screen has a gap but no race time, so the
  // seconds go on the gap. Without either there is nothing to add them to.
  if (!row || (before == null && gapBefore == null)) {
    await unclaim()
    return {
      applied: false,
      note: "The driver's result for that round has no race time or gap yet, so the time penalty wasn't added.",
    }
  }

  const patch: Record<string, number> = {
    penalty_time_seconds: round3(Number(row.penalty_time_seconds ?? 0) + toAdd),
  }
  if (before != null) patch.race_time_seconds = round3(before + toAdd)
  if (gapBefore != null) patch.gap_seconds = round3(gapBefore + toAdd)

  // Only the call that read this exact time may change it.
  let updateQuery = supabase.schema('pitboss').from('results').update(patch).eq('id', row.id)
  updateQuery = before == null
    ? updateQuery.is('race_time_seconds', null)
    : updateQuery.eq('race_time_seconds', row.race_time_seconds)
  const { data: saved, error: updateError } = await updateQuery.select('id').maybeSingle()

  if (updateError || !saved) {
    await unclaim()
    return {
      applied: false,
      note: updateError
        ? `Couldn't add the time penalty to the result: ${updateError.message}`
        : "The result was changed by someone else, so the time penalty wasn't added.",
    }
  }

  if (recompute && incident.round != null) {
    await postRoundResultsToDiscord(incident.league_id, season, incident.round)
  }
  return { applied: true }
}

// Takes back the seconds this incident added. Every served time row for the
// incident is claimed first (removed rows included, because an overturn
// soft-deletes them), so a second revert finds nothing to take back.
export async function revertIncidentTimePenalties(
  supabase: SupabaseClient,
  incidentId: string,
  opts: AdjustOptions = {}
): Promise<AdjustOutcome> {
  const recompute = opts.recompute !== false

  const { data: rows, error } = await supabase
    .schema('pitboss')
    .from('penalty_ledger')
    .update({ served_at: null })
    .eq('incident_id', incidentId)
    .eq('penalty_type', 'time')
    .not('served_at', 'is', null)
    .select('id, driver_id, league_id, applies_season, applies_round, time_penalty_seconds')

  if (error) return { applied: false, note: `Couldn't load the served time penalties: ${error.message}` }
  if (!rows || rows.length === 0) return { applied: false }

  // Put the claim back if a database write fails, so a later retry can still
  // take the seconds out instead of silently leaving them in the result.
  const restoreClaims = async () => {
    const { error: restoreError } = await supabase
      .schema('pitboss')
      .from('penalty_ledger')
      .update({ served_at: new Date().toISOString() })
      .in('id', rows.map((r: any) => r.id))
    if (restoreError) console.error('[revert_time] could not restore served_at claim', restoreError)
  }

  const groups = new Map<string, {
    driver_id: string
    league_id: string
    season: number
    round: number
    seconds: number
  }>()

  for (const r of rows) {
    if (r.driver_id == null || r.league_id == null || r.applies_season == null || r.applies_round == null) continue
    const key = `${r.driver_id}|${r.league_id}|${r.applies_season}|${r.applies_round}`
    const group = groups.get(key) ?? {
      driver_id: r.driver_id,
      league_id: r.league_id,
      season: Number(r.applies_season),
      round: Number(r.applies_round),
      seconds: 0,
    }
    group.seconds = round3(group.seconds + Number(r.time_penalty_seconds ?? 0))
    groups.set(key, group)
  }

  const notes: string[] = []
  let changed = false

  for (const g of groups.values()) {
    if (g.seconds <= 0) continue

    const { data: row, error: rowError } = await supabase
      .schema('pitboss')
      .from('results')
      .select('id, race_time_seconds, gap_seconds, penalty_time_seconds')
      .eq('league_id', g.league_id)
      .eq('season', String(g.season))
      .eq('round', g.round)
      .eq('driver_id', g.driver_id)
      .maybeSingle()

    if (rowError) {
      await restoreClaims()
      return { applied: false, note: `Couldn't load the result: ${rowError.message}` }
    }
    const before = row?.race_time_seconds == null ? null : Number(row.race_time_seconds)
    const gapBefore = row?.gap_seconds == null ? null : Number(row.gap_seconds)
    if (!row || (before == null && gapBefore == null)) {
      notes.push("A served time penalty had no race time to remove it from, so it was left cleared.")
      continue
    }

    const patch: Record<string, number> = {
      penalty_time_seconds: round3(Math.max(0, Number(row.penalty_time_seconds ?? 0) - g.seconds)),
    }
    if (before != null) patch.race_time_seconds = round3(Math.max(0, before - g.seconds))
    if (gapBefore != null) patch.gap_seconds = round3(Math.max(0, gapBefore - g.seconds))

    const { data: saved, error: updateError } = await supabase
      .schema('pitboss')
      .from('results')
      .update(patch)
      .eq('id', row.id)
      .eq('race_time_seconds', row.race_time_seconds)
      .select('id')
      .maybeSingle()

    if (updateError) {
      await restoreClaims()
      return { applied: false, note: `Couldn't remove the time penalty: ${updateError.message}` }
    }
    if (!saved) {
      notes.push('A result had been edited since the time penalty was served, so the seconds were not removed. Check it by hand.')
      continue
    }
    changed = true
  }

  if (changed && recompute) {
    const first = groups.values().next().value as { league_id: string; season: number; round: number } | undefined
    if (first) await postRoundResultsToDiscord(first.league_id, String(first.season), first.round)
  }

  return { applied: changed, note: notes.length ? notes.join(' ') : undefined }
}

// Undo whatever this incident changed. A row is only restored if it still
// matches what the incident left it as, so a later manual edit isn't clobbered.
export async function revertIncidentAdjustments(
  supabase: SupabaseClient,
  incidentId: string,
  opts: AdjustOptions = {}
): Promise<AdjustOutcome> {
  const recompute = opts.recompute !== false

  const { data: adj } = await supabase
    .schema('pitboss')
    .from('result_adjustments')
    .select('*')
    .eq('incident_id', incidentId)
    .is('reverted_at', null)
  if (!adj || adj.length === 0) return { applied: false }

  const { data: current } = await supabase
    .schema('pitboss')
    .from('results')
    .select('id, finish_position, points_earned')
    .in('id', adj.map((a: any) => a.result_id))
  const byId = new Map((current ?? []).map((r: any) => [r.id, r]))

  const restorable = adj.filter((a: any) => {
    const r: any = byId.get(a.result_id)
    return r && Number(r.finish_position) === Number(a.finish_after)
  })

  const failedIds = new Set<string>()
  for (const a of restorable) {
    const { error } = await supabase
      .schema('pitboss')
      .from('results')
      .update({ finish_position: a.finish_before, points_earned: a.points_before })
      .eq('id', a.result_id)
    if (error) failedIds.add(a.id)
  }

  // Rows that failed to restore stay un-reverted so a retry can pick them up.
  // Rows that were skipped because someone edited them are closed out on
  // purpose: the incident no longer owns those rows.
  const toClose = adj.filter((a: any) => !failedIds.has(a.id)).map((a: any) => a.id)
  if (toClose.length > 0) {
    await supabase
      .schema('pitboss')
      .from('result_adjustments')
      .update({ reverted_at: new Date().toISOString() })
      .in('id', toClose)
  }

  const notes: string[] = []
  const skipped = adj.length - restorable.length
  if (skipped > 0) notes.push(`${skipped} result row(s) had been edited since, so they were left as they are.`)
  if (failedIds.size > 0) notes.push(`${failedIds.size} result row(s) could not be restored. Check this round's results by hand.`)

  if (recompute) {
    const rc = await supabase.schema('pitboss').rpc('recompute_driver_standings')
    if (rc.error) notes.push(`Standings recompute failed: ${rc.error.message}`)
  }
  return { applied: true, note: notes.length ? notes.join(' ') : undefined }
}
