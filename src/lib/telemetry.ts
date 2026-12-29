import { createAdminClient } from "@/lib/supabase/server";
import {
  type Corner,
  type TelemetryFrame,
  type TelemetryLap,
  type TelemetrySession,
  type TelemetrySessionSource,
} from "@/lib/telemetry-types";

// F1 UDP telemetry orders every four-wheel array as [RL, RR, FL, FR] (rears
// first), NOT [FL, FR, RL, RR]. Confirmed against stored data: a car setup with
// 25 psi front / 21 psi rear shows hot pressures ~21.8 on array indexes 2-3 and
// ~18.2 on indexes 0-1, and the fronts' brake temps (~510) sit on indexes 2-3.
function toCornerRecord(arr: number[] | null | undefined): Record<Corner, number> {
  const [rl, rr, fl, fr] = arr ?? [0, 0, 0, 0];
  return { FL: fl, FR: fr, RL: rl, RR: rr };
}

function reshapeFrame(f: any): TelemetryFrame {
  return {
    dist: f.lapDistanceInMeters,
    speed: f.speed,
    throttle: f.throttle,
    brake: f.brake,
    gear: f.gear,
    steer: f.steerInDegrees,
    drs: !!f.drsEnabled,
    x: f.worldPositionX,
    y: f.worldPositionY,
    tyreTemp: toCornerRecord(f.tyresSurfaceTemperature),
    tyreTempInner: toCornerRecord(f.tyresInnerTemperature),
    brakeTemp: toCornerRecord(f.brakesTemperature),
    tyrePressure: toCornerRecord(f.tyresPressure),
    tyreWear: toCornerRecord(f.tyresWear),
    rpm: f.engineRPM,
    gLat: f.gForceLateral,
    gLon: f.gForceLongitudinal,
    fuel: f.fuelInTank,
    ers: f.ersDeployedInLap,
    engineTemp: f.engineTemperature,
  };
}

/**
 * Fetch every lap for a given session UID. Uploaded sessions live in
 * pitboss.setup_telemetry_uploads and carry frame data; live UDP sessions
 * live in pitboss.telemetry_sessions + pitboss.telemetry_laps and carry
 * lap timing, sectors, compound, top speed and fuel remaining instead.
 * session_uid is stored as text — pass it as a string, never as a number
 * (F1 session UIDs overflow JS number precision).
 */
export async function getTelemetrySession(sessionUid: string): Promise<TelemetrySession | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .select("driver_id, lap_num, lap_time_seconds, sector1_time_seconds, sector2_time_seconds, sector3_time_seconds, lap_valid, tyre_compound, track_temperature, air_temperature, raw_payload")
    .eq("session_uid", sessionUid)
    .order("lap_num", { ascending: true });

  if (error) throw error;
  if (data && data.length > 0) {
    const laps: TelemetryLap[] = data.map((row) => {
      const payload = row.raw_payload as any;
      const frames: TelemetryFrame[] = (payload?.telemetry ?? []).map(reshapeFrame);

      return {
        lapNum: row.lap_num,
        lapTime: Number(row.lap_time_seconds),
        sector1: Number(row.sector1_time_seconds),
        sector2: Number(row.sector2_time_seconds),
        sector3: Number(row.sector3_time_seconds),
        lapValid: row.lap_valid,
        tyres: row.tyre_compound,
        // raw_payload.track is an object ({id, name, lengthInMeters, ...}),
        // not a string — pull the name out here so consumers get a plain string.
        track: payload?.track?.name ?? "unknown",
        trackTemp: Number(row.track_temperature),
        airTemp: Number(row.air_temperature),
        carSetup: payload?.carSetup ?? {},
        frames,
      };
    });

    return {
      sessionUid,
      driverId: data[0].driver_id,
      laps,
      source: "upload",
    };
  }

  return getLiveTelemetrySession(sessionUid);
}

/**
 * Load a live UDP session from pitboss.telemetry_sessions + telemetry_laps.
 * Live session_uid is stored as driverId:rawSessionUid, so it is unique per
 * driver. Laps have no frame samples; the live fields are enough for the lap
 * data reader, engineer and coach timing analysis.
 */
async function getLiveTelemetrySession(sessionUid: string): Promise<TelemetrySession | null> {
  const supabase = createAdminClient();

  const { data: liveSession, error: sessionError } = await supabase
    .schema("pitboss")
    .from("telemetry_sessions")
    .select("id, driver_id, track")
    .eq("session_uid", sessionUid)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sessionError) throw sessionError;
  if (!liveSession) return null;

  const { data: lapRows, error: lapError } = await supabase
    .schema("pitboss")
    .from("telemetry_laps")
    .select("lap_number, lap_time_ms, sector_1_ms, sector_2_ms, sector_3_ms, valid, tyre_compound, fuel_remaining_kg, top_speed_kph")
    .eq("session_id", liveSession.id)
    .order("lap_number", { ascending: true });

  if (lapError) throw lapError;

  // Full packet snapshot written by the UDP forwarder (every packet type the
  // game sends). Older live sessions may not have one yet.
  let liveData: Record<string, unknown> | null = null;
  try {
    const { data: snapshot } = await supabase
      .schema("pitboss")
      .from("telemetry_live_data")
      .select("data")
      .eq("session_id", liveSession.id)
      .maybeSingle();
    if (snapshot?.data && typeof snapshot.data === "object") {
      liveData = snapshot.data as Record<string, unknown>;
    }
  } catch (snapshotError) {
    console.warn("[telemetry] live snapshot unavailable", snapshotError);
  }

  const track = liveSession.track ?? "unknown";
  const laps: TelemetryLap[] = (lapRows ?? []).map((row) => {
    const ms = (v: number | null | undefined) => (v != null ? Number(v) / 1000 : 0);
    const dec = (v: number | string | null | undefined) =>
      v != null && Number.isFinite(Number(v)) ? Number(v) : null;
    return {
      lapNum: Number(row.lap_number),
      lapTime: ms(row.lap_time_ms),
      sector1: ms(row.sector_1_ms),
      sector2: ms(row.sector_2_ms),
      sector3: ms(row.sector_3_ms),
      lapValid: row.valid !== false,
      tyres: row.tyre_compound ?? "",
      track,
      trackTemp: 0,
      airTemp: 0,
      carSetup: {},
      frames: [],
      fuelRemainingKg: dec(row.fuel_remaining_kg),
      topSpeedKph: dec(row.top_speed_kph),
    };
  });

  return {
    sessionUid,
    driverId: liveSession.driver_id,
    laps,
    source: "live_udp",
    liveData,
  };
}

/** League that owns this session, for steward access checks. */
export async function getTelemetrySessionLeagueId(
  session: Pick<TelemetrySession, "sessionUid" | "driverId" | "source">
): Promise<string | null> {
  const admin = createAdminClient();

  if (session.source === "live_udp") {
    let query = admin
      .schema("pitboss")
      .from("telemetry_sessions")
      .select("league_id")
      .eq("session_uid", session.sessionUid);
    if (session.driverId) query = query.eq("driver_id", session.driverId);
    const { data, error } = await query
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.league_id ?? null;
  }

  const { data, error } = await admin
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .select("submission_id, setup_submissions(league_id)")
    .eq("session_uid", session.sessionUid)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as any)?.setup_submissions?.league_id ?? null;
}

export interface TrackComparisonCandidate {
  sessionUid: string;
  lapNum: number;
  lapTimeSeconds: number;
}

export interface TrackComparisonLap {
  sessionUid: string;
  lap: TelemetryLap;
}

/**
 * Finds the fastest valid uploaded lap by this driver that is faster than
 * the given lap, at the same track, car class, session type and conditions.
 * Scans every session the driver has at that track, so the fastest lap of
 * one session can still be compared against a quicker lap set in another.
 * Only the driver's own uploaded laps are used — another driver's frames are
 * never pulled in as a comparison lap.
 *
 * Only plausible candidates are used: the lap's payload formula must fit
 * the stored car class (an F2-class row whose payload says formula f1_*
 * is a mislabeled F1 lap), and the lap time must sit in a sane range for a
 * faster lap of the same track and class.
 */
export async function findTrackComparisonCandidate(params: {
  driverId: string;
  trackId: string;
  carClassId: string;
  sessionType: string;
  conditions: string | null;
  currentLapTimeSeconds: number;
  currentSessionUid: string;
  currentLapNum: number;
}): Promise<TrackComparisonCandidate | null> {
  // Lap times are stored to the millisecond, so any real gain beats this.
  const MIN_GAIN_SECONDS = 0.0005;
  // Plausibility bounds: no circuit lap is shorter than 20 s, and a real
  // faster lap of the same track and class cannot be more than 25% quicker
  // than the lap being compared (a corrupted or mislabeled time can be).
  const MIN_LAP_SECONDS = 20;
  const MIN_REFERENCE_RATIO = 0.75;
  const MAX_ROWS = 8;
  const admin = createAdminClient();

  // The class category (f1, f2, ...) decides which formulas are plausible.
  const { data: carClass } = await admin
    .schema("pitboss")
    .from("car_classes")
    .select("category")
    .eq("id", params.carClassId)
    .maybeSingle();
  const classCategory = String((carClass as any)?.category ?? "").trim().toLowerCase();

  let query = admin
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .select("session_uid, lap_num, lap_time_seconds, payload_formula, setup_submissions!inner(conditions)")
    .eq("driver_id", params.driverId)
    .eq("track_id", params.trackId)
    .eq("car_class_id", params.carClassId)
    .eq("session_type", params.sessionType)
    .eq("lap_valid", true)
    .gt("frame_count", 0)
    .gt("lap_time_seconds", 0)
    .lt("lap_time_seconds", params.currentLapTimeSeconds - MIN_GAIN_SECONDS)
    .order("lap_time_seconds", { ascending: true })
    .limit(MAX_ROWS);
  if (params.conditions) query = query.eq("setup_submissions.conditions", params.conditions);

  const { data, error } = await query;
  if (error) {
    console.error("[telemetry] track comparison lookup failed:", error.message);
    return null;
  }

  const rows = (data ?? []) as any[];
  const pick = rows.find((r) => {
    if (String(r.session_uid) === params.currentSessionUid && Number(r.lap_num) === params.currentLapNum) {
      return false;
    }
    const lapTime = Number(r.lap_time_seconds);
    if (!Number.isFinite(lapTime) || lapTime < MIN_LAP_SECONDS) return false;
    if (lapTime < params.currentLapTimeSeconds * MIN_REFERENCE_RATIO) return false;
    if (!isPlausibleClassFormula(classCategory, r.payload_formula)) return false;
    return true;
  });
  if (!pick) return null;
  const lapTime = Number(pick.lap_time_seconds);

  return {
    sessionUid: String(pick.session_uid),
    lapNum: Number(pick.lap_num),
    lapTimeSeconds: lapTime,
  };
}

/**
 * True when a lap's payload formula fits its stored car class category.
 * An F2-class row whose payload says f1_* is a mislabeled F1 lap. Laps with
 * no formula (null) or with "other" are accepted: the game reports "other"
 * for F2, and older captures have no formula field.
 */
function isPlausibleClassFormula(category: string, formula: string | null | undefined): boolean {
  const f = String(formula ?? "").trim().toLowerCase();
  if (!f) return true;
  if (category === "f2") return !f.startsWith("f1");
  if (category === "f1") return !(f.startsWith("f2") || f.startsWith("f3") || f.startsWith("f4"));
  return true;
}

/** Exported for checks: true when a lap's payload formula fits its class. */
export { isPlausibleClassFormula };

/** Loads the frames of a track comparison candidate as a reference lap. */
export async function loadTrackComparisonLap(
  candidate: TrackComparisonCandidate
): Promise<TrackComparisonLap | null> {
  try {
    const session = await getTelemetrySession(candidate.sessionUid);
    const lap = session?.laps.find((l) => l.lapNum === candidate.lapNum);
    if (!lap || lap.frames.length === 0) return null;
    return { sessionUid: candidate.sessionUid, lap };
  } catch (err) {
    console.error(
      "[telemetry] could not load track comparison lap:",
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

export interface TelemetrySessionSummary {
  sessionUid: string;
  driverId: string | null;
  trackName: string | null;
  driverName?: string | null;
  lapCount: number;
  uploadedAt: string;
  source?: TelemetrySessionSource;
  status?: string;
}

/** League IDs where this driver is a steward or head steward. */
export async function getStewardLeagueIds(driverId: string): Promise<string[]> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .schema("pitboss")
    .from("driver_leagues")
    .select("league_id")
    .eq("driver_id", driverId)
    .or("is_steward.eq.true,is_head_steward.eq.true");

  if (error) throw error;
  return (data ?? []).map((row) => row.league_id as string);
}

/**
 * Sessions visible to this driver: their own uploads, plus any session
 * belonging to a league where they're a steward.
 */
export async function listTelemetrySessionsForDriver(
  driverId: string,
  stewardLeagueIds: string[]
): Promise<TelemetrySessionSummary[]> {
  const admin = createAdminClient();

  // IMPORTANT: do not select raw_payload here. Each row's raw_payload holds
  // a full per-frame telemetry capture (1MB+ per lap, observed directly in
  // a real upload) — selecting it for every row in the table (unfiltered,
  // no limit) is what caused this query to hit Postgres's statement
  // timeout (57014) on /pitboss/telemetry as upload volume grew. All this
  // function actually needs from the payload is the track name, so pull
  // just that one JSON field via a Postgres JSON path in the select —
  // track_name never leaves the DB as anything but a short string.
  const { data, error } = await admin
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .select("session_uid, driver_id, created_at, track_name:raw_payload->track->>name, driver_name:raw_payload->driver->>name, submission_id, setup_submissions(league_id)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!data) return [];

  const bySession = new Map<
    string,
    { driverId: string | null; track: string | null; driverName: string | null; uploadedAt: string; leagueId: string | null; lapCount: number }
  >();

  for (const row of data as any[]) {
    const key = row.session_uid;
    const leagueId = row.setup_submissions?.league_id ?? null;
    const existing = bySession.get(key);
    if (existing) {
      existing.lapCount += 1;
    } else {
      bySession.set(key, {
        driverId: row.driver_id,
        // track_name now comes pre-extracted from the select's JSON path
        // (raw_payload->track->>name) rather than the full raw_payload
        // object — see the query comment above for why.
        track: row.track_name ?? null,
        driverName: row.driver_name ?? null,
        uploadedAt: row.created_at,
        leagueId,
        lapCount: 1,
      });
    }
  }

  const results: TelemetrySessionSummary[] = [];
  for (const [sessionUid, s] of bySession) {
    const isOwn = s.driverId === driverId;
    const isStewardVisible = s.leagueId != null && stewardLeagueIds.includes(s.leagueId);
    if (isOwn || isStewardVisible) {
      results.push({
        sessionUid,
        driverId: s.driverId,
        trackName: s.track,
        driverName: s.driverName,
        lapCount: s.lapCount,
        uploadedAt: s.uploadedAt,
        source: "upload",
      });
    }
  }

  // Live UDP sessions are stored separately. Show the driver's own live
  // sessions, plus those in leagues where they are a steward.
  const { data: liveRows, error: liveError } = await admin
    .schema("pitboss")
    .from("telemetry_sessions")
    .select("id, driver_id, league_id, track, status, started_at, session_uid")
    .not("session_uid", "is", null)
    .order("started_at", { ascending: false })
    .limit(500);

  if (liveError) throw liveError;

  const visibleLive = ((liveRows ?? []) as any[]).filter(
    (row) =>
      row.session_uid &&
      (row.driver_id === driverId ||
        (row.league_id != null && stewardLeagueIds.includes(row.league_id)))
  );

  const liveIds = visibleLive.map((row) => row.id as string);
  const lapCounts = new Map<string, number>();
  if (liveIds.length > 0) {
    const { data: liveLaps, error: lapError } = await admin
      .schema("pitboss")
      .from("telemetry_laps")
      .select("session_id")
      .in("session_id", liveIds);
    if (lapError) throw lapError;
    for (const lap of (liveLaps ?? []) as any[]) {
      lapCounts.set(lap.session_id, (lapCounts.get(lap.session_id) ?? 0) + 1);
    }
  }

  const seen = new Set(results.map((r) => r.sessionUid));
  for (const row of visibleLive) {
    const uid = String(row.session_uid);
    if (seen.has(uid)) continue; // uploaded capture for the same session has more data
    seen.add(uid);
    results.push({
      sessionUid: uid,
      driverId: row.driver_id,
      trackName: row.track ?? null,
      driverName: null,
      lapCount: lapCounts.get(row.id) ?? 0,
      uploadedAt: row.started_at,
      source: "live_udp",
      status: row.status,
    });
  }

  results.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  return results;
}
