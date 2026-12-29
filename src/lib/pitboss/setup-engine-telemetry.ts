// File: src/lib/pitboss/setup-engine-telemetry.ts
//
// NEW FILE. Telemetry fetchers for the setup engine.
//
// Two jobs:
//  1. fetchTelemetryPerformanceSamples — telemetry-sourced setup_submissions
//     paired with the lap time they produced, shaped for the existing (but
//     previously never called) applyTelemetryPerformanceBias in setup-engine.ts.
//  2. fetchTelemetryContext — the compact summary from the
//     pitboss.get_telemetry_context() SQL function (lap/sector times, tyre
//     temps + wear, setups tried), handed to the LLM so it can ground
//     adjustments in measured data instead of guessing.

import { createAdminClient } from '@/lib/supabase/server';
import type { TelemetryPerformanceSample } from './setup-engine';

export interface TelemetryContext {
  available: boolean;
  scope: 'driver' | 'pool' | 'none';
  upload_ids: string[];
  laps_used?: number;
  best_lap_s?: number;
  avg_lap_s?: number;
  best_sectors_s?: { s1: number | null; s2: number | null; s3: number | null };
  tyre_compounds?: string[];
  conditions?: { avg_track_temp_c: number | null; avg_air_temp_c: number | null };
  // Arrays are [RL, RR, FL, FR] — read straight from the F1 UDP packet.
  tyre_order_note?: string;
  avg_tyre_surface_temp_c?: number[];
  avg_tyre_inner_temp_c?: number[];
  avg_tyre_wear_delta_pct?: number[];
  distinct_setups_tried?: number;
  setups_by_best_lap?: { best_lap_s: number; laps: number; setup: Record<string, number> }[];
}

export interface CornerDrivingSummary {
  /** Track + class this summary is for. */
  track_id: string;
  car_class_id: string;
  corners: CornerDrivingStats[];
  balance: 'understeer' | 'oversteer' | 'neutral' | 'unknown';
  /** How many corners point each way, for the diagnosis sentence. */
  understeer_corners: number;
  oversteer_corners: number;
  compound: {
    /** Compound string from the fastest uploaded lap, e.g. "f2Medium" or "C3". */
    name: string;
    /** Higher = faster-wearing compound: soft/hypersoft > medium > hard. */
    wear_level: 'soft' | 'medium' | 'hard' | 'unknown';
    best_lap_s: number;
  } | null;
}

export interface CornerDrivingStats {
  corner_id: number;
  /** Average minimum speed across the driver's analysed laps at this corner. */
  avg_min_speed: number;
  /** Best (highest) minimum speed seen at this corner. */
  best_min_speed: number;
  /** Avg minimum speed at the corners on the other side of the track, for comparison. */
  avg_trail_brake_percent: number;
  /** Spread of brake points, in metres. Lower = more consistent. */
  brake_point_varies_m: number;
  /** Corners with no trail braking at all (understeer / locking pattern). */
  no_trail_brake: boolean;
  samples: number;
}

const EMPTY_CONTEXT: TelemetryContext = { available: false, scope: 'none', upload_ids: [] };

/**
 * Reads the driver's own analysed laps (coaching_reports.corner_summary) for a
 * track + class and turns them into setup signals: which corners hold the car
 * back, whether the car pushes (understeer) or rotates too much (oversteer),
 * and which tyre compound the fastest lap used. Every value is averaged over
 * the driver's valid laps, so one noisy lap cannot set the setup.
 *
 * Never throws. Returns null when the driver has no analysed laps here.
 */
export async function fetchCornerDrivingSummary(params: {
  driverId: string | null;
  trackId: string;
  carClassId: string;
}): Promise<CornerDrivingSummary | null> {
  const supabase = createAdminClient();

  // Prefer the driver's own analysed laps. When the driver has none (or the
  // call is not signed in), use everyone's analysed laps at this track and
  // class, so the balance read still has data to work from.
  let rows: any[] | null = null;
  if (params.driverId) {
    const own = await supabase
      .schema('pitboss')
      .from('coaching_reports')
      .select('corner_summary, lap_time_seconds, session_uid, lap_num')
      .eq('driver_id', params.driverId)
      .eq('track_id', params.trackId)
      .eq('car_class_id', params.carClassId)
      .eq('lap_valid', true)
      .order('generated_at', { ascending: false })
      .limit(60);
    if (own.error) console.error('fetchCornerDrivingSummary failed:', own.error.message);
    if (own.data && own.data.length > 0) rows = own.data;
  }
  if (!rows) {
    const pool = await supabase
      .schema('pitboss')
      .from('coaching_reports')
      .select('corner_summary, lap_time_seconds, session_uid, lap_num')
      .eq('track_id', params.trackId)
      .eq('car_class_id', params.carClassId)
      .eq('lap_valid', true)
      .order('generated_at', { ascending: false })
      .limit(60);
    if (pool.error) console.error('fetchCornerDrivingSummary pool failed:', pool.error.message);
    rows = pool.data ?? null;
  }
  const data = rows;
  if (!data || data.length === 0) return null;

  type Row = {
    corner_id: number;
    direction: 'left' | 'right';
    min_speed_in_corner: number;
    brake_point_dist: number;
    trail_brake_percent: number;
    application_smoothness: number;
  };
  const byCorner = new Map<number, { direction: 'left' | 'right'; speeds: number[]; brakes: number[]; trails: number[] }>();
  for (const row of data) {
    const corners = (row.corner_summary ?? []) as Row[];
    if (!Array.isArray(corners)) continue;
    for (const c of corners) {
      if (!Number.isFinite(c?.corner_id)) continue;
      const entry = byCorner.get(c.corner_id) ?? { direction: c.direction, speeds: [], brakes: [], trails: [] };
      if (Number.isFinite(c.min_speed_in_corner)) entry.speeds.push(Number(c.min_speed_in_corner));
      if (Number.isFinite(c.brake_point_dist)) entry.brakes.push(Number(c.brake_point_dist));
      if (Number.isFinite(c.trail_brake_percent)) entry.trails.push(Number(c.trail_brake_percent));
      byCorner.set(c.corner_id, entry);
    }
  }
  if (byCorner.size === 0) return null;

  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
  const corners: CornerDrivingStats[] = Array.from(byCorner.entries())
    .map(([cornerId, entry]) => {
      const brakeMean = entry.brakes.length ? avg(entry.brakes) : 0;
      const variance = entry.brakes.length > 1
        ? entry.brakes.reduce((s, v) => s + (v - brakeMean) ** 2, 0) / entry.brakes.length
        : 0;
      const avgTrail = entry.trails.length ? avg(entry.trails) : 0;
      return {
        corner_id: cornerId,
        avg_min_speed: Number(avg(entry.speeds).toFixed(1)),
        best_min_speed: Number(Math.max(...entry.speeds, 0).toFixed(1)),
        avg_trail_brake_percent: Number(avgTrail.toFixed(3)),
        brake_point_varies_m: Number(Math.sqrt(variance).toFixed(1)),
        no_trail_brake: entry.trails.length > 0 && avgTrail < 0.05,
        samples: entry.speeds.length,
      };
    })
    .sort((a, b) => a.corner_id - b.corner_id);

  // Balance read: corners where the driver does not trail brake at all AND
  // carries low minimum speed point at the front of the car not rotating.
  // This is a rule, not a measurement of understeer directly — say that in
  // the insight text so the driver knows it is a signal, not a verdict.
  const slowCorners = corners.filter((c) => c.avg_min_speed > 0);
  let understeer = 0;
  let oversteer = 0;
  if (slowCorners.length >= 3) {
    for (const c of slowCorners) {
      if (c.no_trail_brake && c.brake_point_varies_m > 8) understeer += 1;
    }
    for (const c of slowCorners) {
      if (!c.no_trail_brake && c.avg_trail_brake_percent > 0.75 && c.brake_point_varies_m > 15) oversteer += 1;
    }
  }
  const balance: CornerDrivingSummary['balance'] =
    slowCorners.length < 3 ? 'unknown' : understeer > oversteer + 1 ? 'understeer' : oversteer > understeer + 1 ? 'oversteer' : 'neutral';

  // Compound: from the fastest uploaded lap in these reports.
  let compound: CornerDrivingSummary['compound'] = null;
  const fastestRow = [...data]
    .filter((r) => r.lap_time_seconds != null)
    .sort((a, b) => Number(a.lap_time_seconds) - Number(b.lap_time_seconds))[0];
  if (fastestRow) {
    const { data: upload } = await supabase
      .schema('pitboss')
      .from('setup_telemetry_uploads')
      .select('tyre_compound, lap_time_seconds')
      .eq('session_uid', fastestRow.session_uid)
      .eq('lap_num', fastestRow.lap_num)
      .maybeSingle();
    const name = (upload?.tyre_compound as string | null) ?? null;
    if (name) {
      const lower = name.toLowerCase();
      let level: 'soft' | 'medium' | 'hard' | 'unknown' = 'unknown';
      if (/super.*soft|hyper|soft|c5|\bs\b/.test(lower)) level = 'soft';
      else if (/medium|c4|\bm\b/.test(lower)) level = 'medium';
      else if (/hard|c3|c2|c1|\bh\b/.test(lower)) level = 'hard';
      compound = { name, wear_level: level, best_lap_s: Number(fastestRow.lap_time_seconds) };
    }
  }

  return {
    track_id: params.trackId,
    car_class_id: params.carClassId,
    corners,
    balance,
    understeer_corners: understeer,
    oversteer_corners: oversteer,
    compound,
  };
}

/**
 * Telemetry-sourced submissions + their lap times, for rank-weighted
 * performance bias. Valid laps only. Scoped to the same
 * track / car class / conditions / session type bucket as fetchSubmissions.
 */
export async function fetchTelemetryPerformanceSamples(params: {
  trackId: string;
  carClassId: string;
  conditions: string;
  sessionType: string;
}): Promise<TelemetryPerformanceSample[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .schema('pitboss')
    .from('setup_telemetry_uploads')
    .select(
      'lap_time_seconds, lap_valid, submission:setup_submissions!setup_telemetry_uploads_submission_id_fkey(id, league_id, setup_values, confidence, verified, source_name, source_url, conditions, session_type, source)'
    )
    .eq('track_id', params.trackId)
    .eq('car_class_id', params.carClassId)
    .eq('lap_valid', true)
    .not('lap_time_seconds', 'is', null)
    .not('submission_id', 'is', null);

  if (error) {
    // Telemetry is an enhancement layer — never fail a recommendation over it.
    console.error('fetchTelemetryPerformanceSamples failed:', error.message);
    return [];
  }

  const samples: TelemetryPerformanceSample[] = [];
  for (const row of data ?? []) {
    const sub: any = Array.isArray(row.submission) ? row.submission[0] : row.submission;
    if (!sub) continue;
    if (sub.conditions !== params.conditions || sub.session_type !== params.sessionType) continue;
    samples.push({
      id: sub.id,
      league_id: sub.league_id,
      setup_values: sub.setup_values as Record<string, number>,
      confidence: Number(sub.confidence),
      verified: Boolean(sub.verified),
      source_name: sub.source_name,
      source_url: sub.source_url,
      source: sub.source ?? null,
      lap_time_seconds: Number(row.lap_time_seconds),
    });
  }
  return samples;
}

/**
 * Summary of recent telemetry for this driver/track/car class (falls back to
 * other drivers on the same track/car class when this driver has none).
 * Never throws — returns { available: false } on any problem.
 */
export async function fetchTelemetryContext(params: {
  driverId: string | null;
  trackId: string;
  carClassId: string;
  sessionType: string | null;
  limit?: number;
}): Promise<TelemetryContext> {
  const supabase = createAdminClient();

  const { data, error } = await supabase.schema('pitboss').rpc('get_telemetry_context', {
    p_driver_id: params.driverId,
    p_track_id: params.trackId,
    p_car_class_id: params.carClassId,
    p_session_type: params.sessionType,
    p_limit: params.limit ?? 8,
  });

  if (error || !data) {
    if (error) console.error('fetchTelemetryContext failed:', error.message);
    return EMPTY_CONTEXT;
  }
  return data as TelemetryContext;
}
