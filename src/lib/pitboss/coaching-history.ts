/**
 * PitBoss — Coaching History & Trends
 * ------------------------------------
 * Persistence + aggregation layer sitting on top of telemetry-coach.ts.
 * telemetry-coach.ts computes a single lap's CoachingReport; this file:
 *
 *   1. Caches every generated CoachingReport in pitboss.coaching_reports
 *      (the "static" fast path — a repeat request for the same lap/
 *      reference-lap pair is served from cache instead of re-running
 *      corner detection + a fresh LLM narrative call).
 *   2. Distills each report into issues_summary/corner_summary at write
 *      time, so the trends query below can aggregate cheaply over many
 *      laps without unpacking full_report JSON for each one.
 *   3. Aggregates those distilled rows into a season-long trend view per
 *      driver (optionally scoped to one track) — the "dynamic"/ongoing
 *      coaching profile: is a given corner's minimum speed trending up,
 *      is a given issue kind becoming less frequent, etc.
 *
 * SERVER-ONLY — same reason as telemetry-coach.ts (this imports
 * createAdminClient). Never import from a 'use client' component.
 */

import { createAdminClient } from '@/lib/supabase/server';
import type { CoachingReport } from './telemetry-coach-types';
import type { IssueKind } from './telemetry-coach-types';
import { computeComparisonZones } from './telemetry-coach';

const ISSUE_KINDS: IssueKind[] = ['lockup', 'snap_correction', 'off_track_suspected', 'engine_over_rev'];

function summarizeIssues(report: CoachingReport): Record<IssueKind, number> {
  const counts = Object.fromEntries(ISSUE_KINDS.map((k) => [k, 0])) as Record<IssueKind, number>;
  // General (non-corner-specific) issues, plus every corner's own issues —
  // a lockup detected mid-corner is still a lockup for frequency-tracking
  // purposes, whether or not it's also shown attached to that corner in
  // the UI.
  for (const issue of report.issues) counts[issue.kind]++;
  for (const corner of report.corners) {
    for (const issue of corner.issues) counts[issue.kind]++;
  }
  return counts;
}

interface CornerSummaryEntry {
  corner_id: number;
  direction: 'left' | 'right';
  min_speed_in_corner: number;
  brake_point_dist: number;
  trail_brake_percent: number;
  application_smoothness: number;
}

function summarizeCorners(report: CoachingReport): CornerSummaryEntry[] {
  return report.corners.map((c) => ({
    corner_id: c.corner.id,
    direction: c.corner.direction,
    min_speed_in_corner: c.braking.minSpeedInCorner,
    brake_point_dist: c.braking.brakePointDist,
    trail_brake_percent: c.braking.trailBrakePercent,
    application_smoothness: c.throttle.applicationSmoothness,
  }));
}

export interface PersistCoachingReportParams {
  driverId: string;
  trackId: string | null;
  carClassId: string | null;
  sessionUid: string;
  lapNum: number;
  referenceLapNum: number | null;
  lapTimeSeconds: number | null;
  lapValid: boolean;
  report: CoachingReport;
}

/**
 * Upserts the cache/trend row for one lap's coaching report. Best-effort
 * by design — callers (telemetry-ingest's dynamic path, the on-demand
 * coach GET route) should wrap this in try/catch and never let a
 * persistence failure block the actual report from reaching the caller.
 */
export async function persistCoachingReport(params: PersistCoachingReportParams): Promise<string | null> {
  // A sparse-data report is a "no analysis" placeholder, not an analysis.
  // Never cache it: a cached placeholder makes every later view reject the
  // row and rebuild on the spot, and re-saving it each time would only
  // rewrite the same useless row.
  if (isSparseDataReport(params.report)) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema('pitboss')
    .from('coaching_reports')
    .upsert(
      {
        driver_id: params.driverId,
        track_id: params.trackId,
        car_class_id: params.carClassId,
        session_uid: params.sessionUid,
        lap_num: params.lapNum,
        // Store the reference the report actually used, and the session it
        // belongs to (the report's own session UID when the reference lap is
        // from this session, another session UID for a track comparison lap).
        reference_lap_num: params.report.referenceLapNum ?? null,
        reference_session_uid: params.report.referenceSessionUid ?? null,
        lap_time_seconds: params.lapTimeSeconds,
        lap_valid: params.lapValid,
        issues_summary: summarizeIssues(params.report),
        corner_summary: summarizeCorners(params.report),
        narrative_source: params.report.narrativeSource,
        full_report: params.report,
        generated_at: new Date().toISOString(),
      },
      { onConflict: 'session_uid,lap_num' }
    )
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to persist coaching report: ${error.message}`);
  }
  return (data?.id as string | undefined) ?? null;
}

/**
 * Returns a cached CoachingReport for this exact (session_uid, lap_num,
 * reference_lap_num) combination, or null if nothing's cached yet (or the
 * cached row was generated against a different reference lap than this
 * request wants). Callers fall back to a fresh buildCoachingReport() call
 * on a miss — this function performs no computation itself.
 */
export async function getCachedCoachingReport(
  sessionUid: string,
  lapNum: number,
  referenceLapNum: number | null,
  referenceSessionUid: string | null = null
): Promise<CoachingReport | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema('pitboss')
    .from('coaching_reports')
    .select('id, reference_lap_num, reference_session_uid, full_report')
    .eq('session_uid', sessionUid)
    .eq('lap_num', lapNum)
    // Skip cached sparse-data rows (no corners, no straights, no comparison)
    // inside the query, so their full_report JSON is never fetched and an
    // old "too sparse" placeholder costs nothing on each view. Rows written
    // before sparse reports stopped being cached are caught here too.
    .or('full_report->>corners.neq.[],full_report->>straights.neq.[],full_report->>comparison.neq.null')
    .maybeSingle();

  if (error) {
    console.error('[coaching-history] cache read failed:', error.message);
    return null;
  }
  if (!data) return null;
  if ((data.reference_lap_num ?? null) !== (referenceLapNum ?? null)) return null;
  // Same check for which session the reference lap came from: NULL on old
  // rows means the same session, as does an explicit referenceSessionUid
  // that is absent for an in-session reference lap.
  const storedRefSessionUid =
    data.reference_lap_num == null ? null : ((data.reference_session_uid as string | null) ?? sessionUid);
  const expectedRefSessionUid =
    referenceLapNum == null ? null : (referenceSessionUid ?? sessionUid);
  if (storedRefSessionUid !== expectedRefSessionUid) return null;

  const report = { ...(data.full_report as CoachingReport), id: data.id as string };
  // Rows cached before the zone builder was fixed can hold a zone that
  // starts and ends at the same point, or one measured with the old
  // start-line formula. Recompute the zones from the stored delta curve and
  // rebuild the report once when they differ; the fresh report overwrites
  // the row.
  if (hasStaleZones(report)) return null;

  return report;
}

function zoneForm(z: { startDist: number; endDist: number } | null, seconds: number | null) {
  return z == null || seconds == null ? null : { startDist: z.startDist, endDist: z.endDist, seconds };
}

/** True when the cached gain or loss zone does not match the current builder. */
function hasStaleZones(report: Pick<CoachingReport, 'comparison'>): boolean {
  const cmp = report.comparison;
  if (!cmp) return false;
  const fresh = computeComparisonZones(cmp.deltaCurve ?? []);
  const same = (
    cached: { startDist: number; endDist: number } | null,
    cachedSeconds: number | null,
    rebuilt: { startDist: number; endDist: number } | null,
    rebuiltSeconds: number | null
  ) => {
    const a = zoneForm(cached, cachedSeconds);
    const b = zoneForm(rebuilt, rebuiltSeconds);
    if (a == null || b == null) return a == null && b == null;
    return (
      a.startDist === b.startDist &&
      a.endDist === b.endDist &&
      Math.abs(a.seconds - b.seconds) < 1e-6
    );
  };
  return (
    !same(
      cmp.biggestGainZone,
      cmp.biggestGainZone?.gainedSeconds ?? null,
      fresh.biggestGainZone,
      fresh.biggestGainZone?.gainedSeconds ?? null
    ) ||
    !same(
      cmp.biggestLossZone,
      cmp.biggestLossZone?.lostSeconds ?? null,
      fresh.biggestLossZone,
      fresh.biggestLossZone?.lostSeconds ?? null
    )
  );
}

/** True for the short-circuit report buildSparseDataReport() produces. */
export function isSparseDataReport(report: Pick<CoachingReport, 'corners' | 'straights' | 'comparison'>): boolean {
  return report.corners.length === 0 && report.straights.length === 0 && report.comparison == null;
}

export interface CornerTrendPoint {
  cornerId: number;
  direction: 'left' | 'right';
  sampleCount: number;
  bestMinSpeed: number;
  worstMinSpeed: number;
  avgMinSpeed: number;
  // Population stddev of brake_point_dist across samples — a rough proxy
  // for braking-point consistency at this corner. Lower = more consistent
  // lap to lap. Requires at least 2 samples; null otherwise.
  brakePointStdDev: number | null;
  // Most recent sample's min speed minus the average of all *earlier*
  // samples — positive means the driver is carrying more speed through
  // this corner lately than their own history, negative means regressing.
  recentTrendDelta: number | null;
}

export interface IssueTrendPoint {
  kind: IssueKind;
  totalCount: number;
  // Count in the most recent half of the sampled laps vs the earlier
  // half — lets the UI show "up" / "down" / "flat" without the caller
  // needing to re-derive it from a raw time series.
  recentHalfCount: number;
  earlierHalfCount: number;
}

export interface DriverCoachingTrends {
  driverId: string;
  trackId: string | null;
  lapsAnalyzed: number;
  lapTimeTrend: { lapNum: number; sessionUid: string; lapTimeSeconds: number; generatedAt: string }[];
  corners: CornerTrendPoint[];
  issues: IssueTrendPoint[];
  stints: StintSummary[];
  stintSpread: StintSpread;
}

// One stint = a run of consecutive valid timed laps in one session, split on a
// compound change (pit stop), a large lap-time outlier (pit or out lap), or a
// missing lap number. Pit/out laps stay in the stint for its lap count but
// are left out of its pace and wear numbers.
export interface StintSummary {
  sessionUid: string;
  sessionNumber: number; // 1-based order of first appearance in the window
  stintInSession: number; // 1-based run number within the session
  startLap: number;
  endLap: number;
  lapCount: number;
  timedLapCount: number; // laps used for pace (valid, timed, not pit/out)
  avgPaceSeconds: number | null;
  bestLapSeconds: number | null;
  gapToBestStintSeconds: number | null; // 0 for the fastest stint by average pace
  compound: string | null;
  wearPerLapPct: number | null; // average wear added per counted lap with wear data
  totalWearPct: number | null; // wear added across those laps
  wearLapCount: number;
}

export interface StintSpread {
  stintCount: number;
  paceSpreadSeconds: number | null; // slowest minus fastest stint average pace
  wearSpreadPerLapPct: number | null; // highest minus lowest stint wear per lap
  hasWearData: boolean;
}

const DEFAULT_TREND_LAP_LIMIT = 100;
// A lap this far slower than the session median is a pit or out lap.
const PIT_LAP_OVER_MEDIAN_SECONDS = 5;
// Caps the wear lookup to the sessions in the window.
const MAX_WEAR_SESSIONS = 50;

/**
 * Aggregates this driver's persisted coaching_reports rows into a
 * season-long trend view. Scoped to one track when trackId is given
 * (corner numbering/layout is only comparable within the same track);
 * omit trackId to get lap-time and issue trends across every track
 * instead (corner-level trends are always track-scoped and will be
 * empty in that case, since corner ids aren't comparable across tracks).
 */
export async function getDriverCoachingTrends(
  driverId: string,
  trackId: string | null = null,
  limit: number = DEFAULT_TREND_LAP_LIMIT
): Promise<DriverCoachingTrends> {
  const supabase = createAdminClient();
  let query = supabase
    .schema('pitboss')
    .from('coaching_reports')
    .select('session_uid, lap_num, track_id, lap_time_seconds, lap_valid, issues_summary, corner_summary, generated_at')
    .eq('driver_id', driverId)
    .eq('lap_valid', true)
    .order('generated_at', { ascending: true })
    .limit(limit);

  if (trackId) query = query.eq('track_id', trackId);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load coaching trends: ${error.message}`);
  const rows = data ?? [];

  const lapTimeTrend = rows
    .filter((r) => r.lap_time_seconds != null)
    .map((r) => ({
      lapNum: r.lap_num,
      sessionUid: r.session_uid,
      lapTimeSeconds: Number(r.lap_time_seconds),
      generatedAt: r.generated_at,
    }));

  // Issue trend — sum issues_summary across rows, split into earlier/
  // recent halves by chronological position (rows are already ordered
  // ascending by generated_at from the query above).
  const issueTotals = Object.fromEntries(ISSUE_KINDS.map((k) => [k, { total: 0, recent: 0, earlier: 0 }])) as Record<
    IssueKind,
    { total: number; recent: number; earlier: number }
  >;
  const midpoint = Math.floor(rows.length / 2);
  rows.forEach((row, idx) => {
    const summary = (row.issues_summary ?? {}) as Partial<Record<IssueKind, number>>;
    for (const kind of ISSUE_KINDS) {
      const count = summary[kind] ?? 0;
      issueTotals[kind].total += count;
      if (idx < midpoint) issueTotals[kind].earlier += count;
      else issueTotals[kind].recent += count;
    }
  });
  const issues: IssueTrendPoint[] = ISSUE_KINDS.map((kind) => ({
    kind,
    totalCount: issueTotals[kind].total,
    recentHalfCount: issueTotals[kind].recent,
    earlierHalfCount: issueTotals[kind].earlier,
  }));

  // Corner trend — only meaningful when scoped to a single track (corner
  // ids from detectCorners() are positional per-lap, not globally stable
  // across different circuits).
  let corners: CornerTrendPoint[] = [];
  if (trackId) {
    const byCorner = new Map<number, { direction: 'left' | 'right'; minSpeeds: number[]; brakePoints: number[] }>();
    for (const row of rows) {
      const cornerSummary = (row.corner_summary ?? []) as CornerSummaryEntry[];
      for (const c of cornerSummary) {
        if (!byCorner.has(c.corner_id)) {
          byCorner.set(c.corner_id, { direction: c.direction, minSpeeds: [], brakePoints: [] });
        }
        const entry = byCorner.get(c.corner_id)!;
        entry.minSpeeds.push(c.min_speed_in_corner);
        entry.brakePoints.push(c.brake_point_dist);
      }
    }

    corners = Array.from(byCorner.entries())
      .map(([cornerId, entry]) => {
        const n = entry.minSpeeds.length;
        const avg = entry.minSpeeds.reduce((a, b) => a + b, 0) / n;
        let brakePointStdDev: number | null = null;
        if (n >= 2) {
          const bpMean = entry.brakePoints.reduce((a, b) => a + b, 0) / n;
          const variance = entry.brakePoints.reduce((sum, v) => sum + (v - bpMean) ** 2, 0) / n;
          brakePointStdDev = Math.sqrt(variance);
        }
        let recentTrendDelta: number | null = null;
        if (n >= 2) {
          const mostRecent = entry.minSpeeds[n - 1];
          const priorAvg = entry.minSpeeds.slice(0, n - 1).reduce((a, b) => a + b, 0) / (n - 1);
          recentTrendDelta = mostRecent - priorAvg;
        }
        return {
          cornerId,
          direction: entry.direction,
          sampleCount: n,
          bestMinSpeed: Math.max(...entry.minSpeeds),
          worstMinSpeed: Math.min(...entry.minSpeeds),
          avgMinSpeed: avg,
          brakePointStdDev,
          recentTrendDelta,
        };
      })
      .sort((a, b) => a.cornerId - b.cornerId);
  }

  const { stints, stintSpread } = await buildStintSummaries(
    supabase,
    rows.map((r) => ({
      sessionUid: r.session_uid as string,
      lapNum: Number(r.lap_num),
      lapTimeSeconds: r.lap_time_seconds != null ? Number(r.lap_time_seconds) : null,
    }))
  );

  return {
    driverId,
    trackId,
    lapsAnalyzed: rows.length,
    lapTimeTrend,
    corners,
    issues,
    stints,
    stintSpread,
  };
}

interface WindowLap {
  sessionUid: string;
  lapNum: number;
  lapTimeSeconds: number | null;
}

interface UploadLapMeta {
  compound: string | null;
  wearAddedPct: number | null;
}

/** Average of a stored 4-wheel wear value: raw UDP array [RL, RR, FL, FR] or corner map. */
function avgWear(value: unknown): number | null {
  if (Array.isArray(value)) {
    const nums = value.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (nums.length === 0) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }
  if (value && typeof value === 'object') {
    const nums = Object.values(value as Record<string, unknown>).filter(
      (v): v is number => typeof v === 'number' && Number.isFinite(v)
    );
    if (nums.length === 0) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }
  return null;
}

function medianOf(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Loads compound and wear for the laps in the window from
 * setup_telemetry_uploads (the same columns telemetry-ingest writes:
 * tyre_compound, tyre_wear_start, tyre_wear_end). Best-effort: a failed
 * lookup leaves wear/compound empty and the stints still show pace.
 */
async function loadUploadLapMeta(
  supabase: ReturnType<typeof createAdminClient>,
  sessionUids: string[]
): Promise<Map<string, UploadLapMeta>> {
  const out = new Map<string, UploadLapMeta>();
  if (sessionUids.length === 0) return out;
  try {
    const { data, error } = await supabase
      .schema('pitboss')
      .from('setup_telemetry_uploads')
      .select('session_uid, lap_num, tyre_compound, tyre_wear_start, tyre_wear_end')
      .in('session_uid', sessionUids.slice(0, MAX_WEAR_SESSIONS));
    if (error) {
      console.error('[coaching-history] stint wear lookup failed:', error.message);
      return out;
    }
    for (const row of (data ?? []) as any[]) {
      const start = avgWear(row.tyre_wear_start);
      const end = avgWear(row.tyre_wear_end);
      let wearAddedPct: number | null = null;
      if (start != null && end != null) {
        const added = end - start;
        if (Number.isFinite(added) && added > 0.001) wearAddedPct = added;
      }
      out.set(`${row.session_uid}:${row.lap_num}`, {
        compound: (row.tyre_compound as string | null) ?? null,
        wearAddedPct,
      });
    }
  } catch (err) {
    console.error('[coaching-history] stint wear lookup failed:', err);
  }
  return out;
}

async function buildStintSummaries(
  supabase: ReturnType<typeof createAdminClient>,
  laps: WindowLap[]
): Promise<{ stints: StintSummary[]; stintSpread: StintSpread }> {
  // Group by session, sessions in order of first appearance (rows arrive
  // ordered by generated_at ascending).
  const order: string[] = [];
  const bySession = new Map<string, WindowLap[]>();
  for (const lap of laps) {
    if (!bySession.has(lap.sessionUid)) {
      bySession.set(lap.sessionUid, []);
      order.push(lap.sessionUid);
    }
    bySession.get(lap.sessionUid)!.push(lap);
  }

  const meta = await loadUploadLapMeta(supabase, order);
  const stints: StintSummary[] = [];

  order.forEach((sessionUid, sessionIdx) => {
    const sessionLaps = [...bySession.get(sessionUid)!].sort((a, b) => a.lapNum - b.lapNum);
    const timed = sessionLaps
      .map((l) => l.lapTimeSeconds)
      .filter((t): t is number => t != null && Number.isFinite(t) && t > 0);
    const sessionMedian = medianOf(timed);

    const isSlowOutlier = (t: number | null) =>
      t != null && sessionMedian != null && Number.isFinite(t) && t - sessionMedian > PIT_LAP_OVER_MEDIAN_SECONDS;

    type RawLap = WindowLap & { meta: UploadLapMeta | undefined; excluded: boolean };
    let current: RawLap[] = [];
    const runs: RawLap[][] = [];
    const close = () => {
      if (current.length > 0) runs.push(current);
      current = [];
    };

    let prevLapNum: number | null = null;
    let prevCompound: string | null = null;
    for (const lap of sessionLaps) {
      const m = meta.get(`${sessionUid}:${lap.lapNum}`);
      const compound = (m?.compound ?? '').trim().toLowerCase() || null;
      const countedSoFar = current.some((l) => !l.excluded && l.lapTimeSeconds != null);

      // Missing lap number ends the run.
      if (prevLapNum != null && lap.lapNum !== prevLapNum + 1) close();

      const compoundChanged = !!(prevCompound && compound && prevCompound !== compound);
      const slow = isSlowOutlier(lap.lapTimeSeconds);
      const isPitLap = compoundChanged || (slow && countedSoFar);

      current.push({ ...lap, meta: m, excluded: isPitLap || slow });
      if (isPitLap) close();

      prevLapNum = lap.lapNum;
      prevCompound = compound ?? prevCompound;
    }
    close();

    runs.forEach((run, runIdx) => {
      const counted = run.filter((l) => !l.excluded && l.lapTimeSeconds != null && l.lapTimeSeconds > 0);
      const times = counted.map((l) => l.lapTimeSeconds as number);
      const avgPaceSeconds = times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : null;
      const bestLapSeconds = times.length > 0 ? Math.min(...times) : null;

      const wearSamples = run
        .filter((l) => !l.excluded && l.meta?.wearAddedPct != null)
        .map((l) => l.meta!.wearAddedPct as number);
      const totalWearPct = wearSamples.length > 0 ? wearSamples.reduce((a, b) => a + b, 0) : null;
      const wearPerLapPct = totalWearPct != null ? totalWearPct / wearSamples.length : null;

      const compound = run.map((l) => l.meta?.compound).find((c): c is string => !!c) ?? null;

      stints.push({
        sessionUid,
        sessionNumber: sessionIdx + 1,
        stintInSession: runIdx + 1,
        startLap: run[0].lapNum,
        endLap: run[run.length - 1].lapNum,
        lapCount: run.length,
        timedLapCount: counted.length,
        avgPaceSeconds,
        bestLapSeconds,
        gapToBestStintSeconds: null,
        compound,
        wearPerLapPct,
        totalWearPct,
        wearLapCount: wearSamples.length,
      });
    });
  });

  const paces = stints
    .map((s) => s.avgPaceSeconds)
    .filter((v): v is number => v != null && Number.isFinite(v));
  const bestPace = paces.length > 0 ? Math.min(...paces) : null;
  for (const s of stints) {
    if (s.avgPaceSeconds != null && bestPace != null) {
      s.gapToBestStintSeconds = Math.max(0, s.avgPaceSeconds - bestPace);
    }
  }

  const wears = stints
    .map((s) => s.wearPerLapPct)
    .filter((v): v is number => v != null && Number.isFinite(v));

  return {
    stints,
    stintSpread: {
      stintCount: stints.length,
      paceSpreadSeconds:
        paces.length >= 2 ? Math.max(...paces) - Math.min(...paces) : null,
      wearSpreadPerLapPct:
        wears.length >= 2 ? Math.max(...wears) - Math.min(...wears) : null,
      hasWearData: wears.length > 0,
    },
  };
}

// ===========================================================================
// Coach rating tuning (item: "use coach ratings to tune future notes")
// ===========================================================================
//
// Deterministic rule, no LLM involved:
//   1. Read the driver's last RATING_WINDOW thumbs ratings at this track from
//      coach_feedback (all target kinds). Ratings on this same report are
//      skipped so a report does not change under the driver while they rate
//      it. A failed query or no rows = no tuning.
//   2. Classify each rated item's text into a topic (brakes, throttle, line,
//      gears, DRS, smoothness, general).
//   3. A topic is "down" when it has at least MIN_RATINGS_FOR_SIGNAL downs and
//      more downs than ups. It is "up" with the same test on ups.
//   4. Apply that to the Next Lap tip list (report.suggestions): drop tips
//      whose topic is down, then put tips whose topic is up first. Safety
//      tips (lockup, spin, off track) are never dropped. If every tip would
//      be dropped, the list stays unchanged.
//   5. The lap summary and the per-corner / per-straight notes describe
//      measured telemetry and are never removed or reordered.
//   6. Return null when nothing changed. The caller sets ratingsTuned = true
//      on the returned copy; the cached report is never rewritten.

const RATING_WINDOW = 200;
const MIN_RATINGS_FOR_SIGNAL = 2;

type NoteTopic = 'brakes' | 'throttle' | 'line' | 'gears' | 'drs' | 'smoothness' | 'general';

const TOPIC_PATTERNS: Array<{ topic: NoteTopic; re: RegExp }> = [
  { topic: 'gears', re: /shift|gear|limiter|over-?rev|rpm/i },
  { topic: 'drs', re: /\bdrs\b/i },
  { topic: 'brakes', re: /brak|pedal|lock-?up|flat-?spot/i },
  { topic: 'throttle', re: /throttle|lift\b|flat out|full power|traction|wheelspin|spin|rear step/i },
  { topic: 'line', re: /apex|line\b|entry|exit|turn-?in|min speed|minimum speed|carry .*speed|racing line/i },
  { topic: 'smoothness', re: /smooth|consistent|rhythm|steer|snap/i },
];

function classifyTopic(text: string): NoteTopic {
  for (const { topic, re } of TOPIC_PATTERNS) {
    if (re.test(text)) return topic;
  }
  return 'general';
}

/** Safety advice is never dropped, however it was rated. */
function isSafetyTip(text: string): boolean {
  return /lock-?up|spin|snap|rear step|off[- ]track|track limits|flat-?spot|crash|wall/i.test(text);
}

interface RatingRow {
  report_id?: string | null;
  target_kind?: string | null;
  original_text?: string | null;
  rating?: number | null;
}

/** Pure rule: returns the tuned copy, or null when nothing changed. */
export function tuneReportFromRatings(
  report: CoachingReport,
  rows: RatingRow[]
): CoachingReport | null {
  if (!report.suggestions || report.suggestions.length === 0) return null;

  const totals = new Map<NoteTopic, { up: number; down: number }>();
  for (const row of rows) {
    if (row.rating !== 1 && row.rating !== -1) continue;
    const text = (row.original_text ?? '').trim();
    if (!text) continue;
    const topic = classifyTopic(text);
    const entry = totals.get(topic) ?? { up: 0, down: 0 };
    if (row.rating === 1) entry.up++;
    else entry.down++;
    totals.set(topic, entry);
  }
  if (totals.size === 0) return null;

  const topicState = (topic: NoteTopic): 'up' | 'down' | 'neutral' => {
    const t = totals.get(topic);
    if (!t) return 'neutral';
    if (t.down >= MIN_RATINGS_FOR_SIGNAL && t.down > t.up) return 'down';
    if (t.up >= MIN_RATINGS_FOR_SIGNAL && t.up > t.down) return 'up';
    return 'neutral';
  };

  const original = report.suggestions;
  const kept = original.filter((tip) => {
    if (isSafetyTip(tip)) return true;
    return topicState(classifyTopic(tip)) !== 'down';
  });
  // Every tip dropped: leave the list as it was.
  if (kept.length === 0) return null;

  const rank = (tip: string) => {
    const state = topicState(classifyTopic(tip));
    return state === 'up' ? 0 : state === 'down' ? 2 : 1;
  };
  // Stable sort: up topics first, then neutral, then down (down tips only
  // survive here when they are safety tips).
  const ranked = kept
    .map((tip, i) => ({ tip, i, r: rank(tip) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.tip);

  const changed =
    ranked.length !== original.length || ranked.some((tip, i) => tip !== original[i]);
  if (!changed) return null;

  return { ...report, suggestions: ranked, ratingsTuned: true };
}

/**
 * Reads this driver's past thumbs ratings at this track and applies
 * tuneReportFromRatings. Returns null when there is no usable history or
 * nothing changed. Never throws: a missing table or failed query means no
 * tuning.
 */
export async function applyCoachRatingTuning(
  report: CoachingReport,
  driverId: string | null,
  trackId: string | null
): Promise<CoachingReport | null> {
  if (!driverId || !trackId) return null;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .schema('pitboss')
      .from('coach_feedback')
      .select('report_id, target_kind, original_text, rating')
      .eq('driver_id', driverId)
      .eq('track_id', trackId)
      .order('created_at', { ascending: false })
      .limit(RATING_WINDOW);
    if (error) {
      console.error('[coaching-history] rating lookup failed:', error.message);
      return null;
    }
    const rows = ((data ?? []) as RatingRow[]).filter(
      (r) => !report.id || r.report_id !== report.id
    );
    if (rows.length < MIN_RATINGS_FOR_SIGNAL) return null;
    return tuneReportFromRatings(report, rows);
  } catch (err) {
    console.error('[coaching-history] rating lookup failed:', err);
    return null;
  }
}
