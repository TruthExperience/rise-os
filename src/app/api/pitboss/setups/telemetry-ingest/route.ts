// src/app/api/pitboss/setups/telemetry-ingest/route.ts
//
// Accepts a single-lap F1 25 telemetry JSON export (the shape produced by
// UDP-capture tools — top-level team/track/weather/carSetup/tyres/driver
// objects plus a `telemetry` array of per-frame samples) and turns it into:
//
//   1. A pitboss.setup_submissions row — carSetup maps directly onto our
//      param_key naming, so a valid telemetry-backed lap becomes a real,
//      verified data point for the existing weighted-average engine
//      (buildRecommendation() in setup-engine.ts) with no changes needed
//      there. This is deliberately the *simplest* integration: telemetry
//      uploads are just another submission source, same as a manual driver
//      submission or an admin-entered community setup.
//   2. A pitboss.setup_telemetry_uploads row — archives the full raw
//      payload plus a few derived per-lap summaries (tyre wear/temp deltas,
//      sector times). Not used by the recommendation engine today; this is
//      storage for the telemetry-specific features planned next (wear/temp
//      trend analysis, braking-point comparison, etc.) so laps don't need
//      to be re-uploaded once those land.
//
// IDEMPOTENCY: (session_uid, lap_num) is unique per lap. A live session's
// capture tool can and does retry uploads (flaky connection, client-side
// timeout-and-resend, etc.) — this route MUST treat a retry of a lap it's
// already ingested as a no-op-with-refresh, not as a new data point.
// Before creating anything, it checks setup_telemetry_uploads for an
// existing row with this (session_uid, lap_num). If found: update that
// row's archive fields (in case the retried payload has any different
// data — e.g. a fuller frame capture) and return the ALREADY-EXISTING
// submission_id with 200, WITHOUT touching setup_submissions again. Only
// a genuinely new lap creates a new setup_submissions row. Previously this
// check didn't exist: every retry created a fresh, duplicate "verified"
// setup_submissions row (silently skewing buildRecommendation()'s
// weighted average toward whichever lap happened to retry) before failing
// on the *archive* insert's unique constraint — the failure you'd see in
// logs was really just the second, more visible symptom of that.
//
// NOTE: this route was originally at
// api/pitboss/setups/telemetry-upload/route.ts and was renamed to
// telemetry-ingest. The original folder name silently never made it into
// the Next.js build manifest (page compiled fine, API route did not — same
// failure mode previously hit and fixed by renaming style-profile ->
// driver-style-profile). No logic changed, only the route path.
//
// Accepts the request body in any of these forms:
//   - Raw JSON POST (Content-Type: application/json): the lap object
//     itself as the top-level body — { lapNum, track, carSetup,
//     telemetry: [...], ... }. This is the actual output of the capture
//     tool.
//   - JSON file upload (Content-Type: multipart/form-data): a .json file
//     attached under any field name, containing the same raw lap shape,
//     plus optional sibling form fields `car_class_code` and `league_id`
//     (this is how TelemetryUploadPage's file picker sends it — the file
//     itself has no car_class_code/league_id, those come from the form's
//     dropdown/input next to the picker).
//   - Wrapped JSON: { telemetry: <lap object>, car_class_code?, league_id? }
//     — kept for any caller that already sends it this way, in either
//     raw-body or file-upload form.
// Raw vs. wrapped is distinguished by checking for a top-level `lapNum`,
// which only exists on the raw lap shape.
//
// Track resolution is name-based (pitboss.f1_track_name_aliases), not by
// the numeric F1 game trackId in the payload — see that table's comment
// for why. Car class is auto-detected from the payload's `formula` and,
// for F2, the f2-prefixed tyre compound plus team-name season year (see
// telemetry-car-class.ts). The caller's car_class_code is only a fallback
// for payloads with no clear signal, defaulting to F1_2025. The payload's
// `game` field is NOT used (observed as inconsistent even within the same
// actual game version).
//
// sessionType translation: the raw F1 UDP m_sessionType enum only knows
// "Nth race session this weekend" (race1/race2/race3) — it does NOT know
// sprint vs. feature race vs. Grand Prix. What race2 actually means
// depends on category and weekend format:
//
//   F2 (any weekend):      race1 = sprint,  race2 = feature race
//   F1, sprint weekend:    race1 = sprint,  race2 = Grand Prix
//   F1, standard weekend:  race1 = the only race (no race2 sent)
//
// resolveSessionType() below maps P1's raw sessionType string into our
// canonical SessionType. Category is read from tyres.tyreCompound (e.g.
// "f2SuperSoft" vs "soft"/"medium"/"hard") rather than `formula` or
// `game` — both of those have been observed sending unreliable/generic
// values ("other", inconsistent game builds — see mapCarSetupToParamValues
// comment above and TelemetryUploadPage's inferCarClassCode).
//
// OPEN QUESTION — not yet resolved: what raw sessionType string P1 sends
// for a *standard* (non-sprint) F1 race weekend's only race. If it's also
// "race1", that's ambiguous with F2/sprint-weekend race1 (= sprint) the
// same way race2 is, and resolveSessionType's race1 branch below would
// need the same category-aware disambiguation race2 gets. Currently
// race1 always resolves to "sprint" — confirm this before trusting
// standard-weekend F1 race1 uploads.
//
// CASING: resolveSessionType lowercases rawSessionType before matching,
// and every case label below is written lowercase.
//
// CONFIRMED against a real capture (Melbourne, lap 1): the tool sends the
// official F1 25 spec label camelCased verbatim — "Short Practice" ->
// "shortPractice" — not an abbreviation. That real payload's sessionType
// was literally "shortPractice", which the PRE-EXISTING 'shortp' case did
// NOT match ('shortPractice'.toLowerCase() is 'shortpractice', a
// different string) — a confirmed bug: that valid short-practice lap
// would have been rejected with a 400. 'shortq' and 'osq' are the same
// kind of wrong guess (correct forms are 'shortQualifying' /
// 'oneShotQualifying'), presumed equally broken though not yet caught in
// a real payload the way shortPractice was. The abbreviations are left in
// place below (harmless — they just never match anything real) and the
// correct camelCase-derived forms have been added alongside them for
// every official session type.
//
// Also observed in that same payload: "game": "f123", despite
// sessionType clearly being F1 25's label ("shortPractice" isn't a valid
// F1 23 label — F1 23's enum only has abbreviated "Short P"). Confirms
// the file's existing note that `game` is unreliable and shouldn't be
// trusted for anything, including car class inference (which the file
// already avoids doing on this field).

import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthedDriver } from '@/lib/getSupabaseUserId';
import { fetchParamRanges } from '@/lib/pitboss/setup-engine-data';
import { isSetupParamSupported } from '@/lib/pitboss/setup-capabilities';
import type { SessionType } from '@/lib/pitboss/setup-engine';
import { getTelemetrySession } from '@/lib/telemetry';
import { buildCoachingReport } from '@/lib/pitboss/telemetry-coach';
import { persistCoachingReport } from '@/lib/pitboss/coaching-history';
import {
  buildDriverScopedSessionUid,
  cleanRawSessionUid,
  sanitizeDriverKey,
} from '@/lib/pitboss/telemetry-session-file';
import { inferCarClassCode } from '@/lib/pitboss/telemetry-car-class';

export const dynamic = 'force-dynamic';

const DEFAULT_CAR_CLASS_CODE = 'F1_2025';
const TELEMETRY_CONFIDENCE = 0.85;

function conditionsFromWeatherCode(code: number): 'dry' | 'wet' | 'mixed' {
  if (code <= 2) return 'dry';
  if (code === 3) return 'mixed';
  return 'wet';
}

function isF2Compound(tyreCompound: string | undefined | null): boolean {
  return typeof tyreCompound === 'string' && tyreCompound.toLowerCase().startsWith('f2');
}

function resolveSessionType(rawSessionType: string, tyreCompound: string | undefined | null): SessionType | null {
  switch (rawSessionType.toLowerCase()) {
    case 'race1':
      return 'sprint';
    case 'race2':
      return 'race';
    case 'race':
    case 'race3':
      return 'race';
    case 'qualifying':
    case 'qualifying1':
    case 'qualifying2':
    case 'qualifying3':
    case 'shortqualifying':
    case 'oneshotqualifying':
    case 'q1':
    case 'q2':
    case 'q3':
    case 'shortq':
    case 'osq':
      return 'qualifying';
    case 'sprint':
    case 'sprintqualifying':
    case 'sprintshootout1':
    case 'sprintshootout2':
    case 'sprintshootout3':
    case 'shortsprintshootout':
    case 'oneshotsprintshootout':
      return 'sprint';
    case 'time_trial':
    case 'timetrial':
      return 'time_trial';
    case 'practice':
    case 'practice1':
    case 'practice2':
    case 'practice3':
    case 'shortpractice':
    case 'p1':
    case 'p2':
    case 'p3':
    case 'shortp':
      return 'practice';
    default:
      return null;
  }
}

function mapCarSetupToParamValues(
  carSetup: any,
  includeEngineBraking = false
): Record<string, number> {
  const values: Record<string, number> = {
    front_arb: carSetup.suspension.frontAntiRollBars,
    rear_arb: carSetup.suspension.rearAntiRollBars,
    front_ride_height: carSetup.suspension.frontRideHeight,
    rear_ride_height: carSetup.suspension.rearRideHeight,
    front_suspension: carSetup.suspension.frontSuspension,
    rear_suspension: carSetup.suspension.rearSuspension,
    brake_pressure: carSetup.brakes.brakePressure,
    front_brake_bias: carSetup.brakes.brakeBias,
    front_toe_out: carSetup.suspensionGeometry.frontToeOut,
    rear_toe_in: carSetup.suspensionGeometry.rearToeIn,
    front_camber: carSetup.suspensionGeometry.frontCamber,
    rear_camber: carSetup.suspensionGeometry.rearCamber,
    diff_adjustment_on_throttle: carSetup.transmission.onThrottleDifferential,
    diff_adjustment_off_throttle: carSetup.transmission.offThrottleDifferential,
    front_left_tyre_pressure: carSetup.tyres.frontLeft,
    front_right_tyre_pressure: carSetup.tyres.frontRight,
    rear_left_tyre_pressure: carSetup.tyres.rearLeft,
    rear_right_tyre_pressure: carSetup.tyres.rearRight,
    front_wing_aero: carSetup.aerodynamics.frontWing,
    rear_wing_aero: carSetup.aerodynamics.rearWing,
  };

  // The export groups engine braking with the transmission settings, but
  // accept a top-level value too so older capture tools still map it. Omit
  // the key entirely when the payload doesn't carry one.
  const engineBraking =
    carSetup?.transmission?.engineBraking ?? carSetup?.engineBraking;
  if (
    includeEngineBraking &&
    typeof engineBraking === 'number' &&
    Number.isFinite(engineBraking)
  ) {
    values.engine_braking = engineBraking;
  }

  return values;
}

function average(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function averageCorners(frames: any[], key: string): number[] {
  const sums = [0, 0, 0, 0];
  for (const frame of frames) {
    const v = frame[key];
    for (let i = 0; i < 4; i++) sums[i] += v[i];
  }
  return sums.map((s) => s / frames.length);
}

interface LapPayload {
  team: { id: number; name: string; shortName: string };
  appVersion: string;
  lapNum: number;
  sector1Time: number;
  sector2Time: number;
  sector3Time: number;
  lapTime: number;
  lapValid: boolean;
  sessionType: string;
  sessionUID: number | string;
  timestamp: number;
  game: string;
  track: { id: number; name: string; lengthInMeters: number };
  weather: { weather: number; trackTemperature: number; airTemperature: number };
  tyres: { tyres: string; tyreCompound: string };
  driver: { id: number; name: string; shortName: string };
  carSetup: any;
  telemetry: any[];
}

interface WrappedBody {
  league_id?: string | null;
  car_class_code?: string;
  driver_key?: string | null;
  telemetry: LapPayload;
}

interface ExtractedBody {
  json: any;
  formCarClassCode?: string;
  formLeagueId?: string;
  formDriverKey?: string;
}

// A single-lap export is a few MB at most. Cap uploads and frame counts so one
// account can't push huge payloads into the database.
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
const MAX_FRAMES = 20000;

// Best-effort per-driver limit (in memory, per server instance). Every new lap
// also triggers an LLM coaching pass, so unlimited uploads meant unlimited
// LLM calls; session_uid can be any number, so the (session_uid, lap_num)
// duplicate check does not bound this.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_UPLOADS = 20;
// Multi-driver session imports send every lap as its own request and skip the
// automatic LLM coaching pass, so they only need a bound on database writes.
const RATE_MAX_BATCH_UPLOADS = 300;
const uploadHits = new Map<string, number[]>();
function recentUploads(key: string, now: number): number[] {
  const recent = (uploadHits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  uploadHits.set(key, recent);
  return recent;
}
function uploadRateLimited(key: string, max: number): boolean {
  return recentUploads(key, Date.now()).length >= max;
}
function recordUpload(key: string): void {
  const now = Date.now();
  const recent = recentUploads(key, now);
  recent.push(now);
  uploadHits.set(key, recent);
}

async function extractBody(req: NextRequest): Promise<ExtractedBody> {
  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    let file: File | null = null;
    for (const value of formData.values()) {
      if (value instanceof File) {
        file = value;
        break;
      }
    }
    if (!file) {
      throw new Error('No file found in the uploaded form data');
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error('Uploaded file is too large');
    }
    const text = await file.text();
    let json: any;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`Uploaded file "${file.name}" is not valid JSON`);
    }

    const formCarClassCode = formData.get('car_class_code');
    const formLeagueId = formData.get('league_id');
    const formDriverKey = formData.get('driver_key');
    return {
      json,
      formCarClassCode: typeof formCarClassCode === 'string' ? formCarClassCode : undefined,
      formLeagueId: typeof formLeagueId === 'string' ? formLeagueId : undefined,
      formDriverKey: typeof formDriverKey === 'string' ? formDriverKey : undefined,
    };
  }

  return { json: await req.json() };
}

export async function POST(req: NextRequest) {
  // Sign-in check first, so a signed-out caller never gets as far as having a
  // large body parsed.
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: 'Could not resolve driver identity for this session' }, { status: 401 });
  }
  if (uploadRateLimited(driver.id, RATE_MAX_BATCH_UPLOADS)) {
    return NextResponse.json({ error: 'Too many uploads. Please wait a minute.' }, { status: 429 });
  }

  const supabaseAdmin = createAdminClient();

  let extracted: ExtractedBody;
  try {
    extracted = await extractBody(req);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid request body' },
      { status: 400 }
    );
  }
  const rawBody = extracted.json;

  const isRawShape = typeof rawBody?.lapNum === 'number';
  const lap: LapPayload | undefined = isRawShape ? rawBody : (rawBody as WrappedBody)?.telemetry;
  const league_id: string | null =
    extracted.formLeagueId?.trim() ||
    (!isRawShape ? (rawBody as WrappedBody)?.league_id ?? null : null) ||
    null;
  const requestedCarClassCode: string =
    extracted.formCarClassCode ||
    (!isRawShape ? (rawBody as WrappedBody)?.car_class_code : undefined) ||
    DEFAULT_CAR_CLASS_CODE;
  const driverKey = sanitizeDriverKey(
    extracted.formDriverKey ??
      (!isRawShape ? (rawBody as WrappedBody)?.driver_key : undefined)
  );
  if (uploadRateLimited(driver.id, driverKey ? RATE_MAX_BATCH_UPLOADS : RATE_MAX_UPLOADS)) {
    return NextResponse.json({ error: 'Too many uploads. Please wait a minute.' }, { status: 429 });
  }
  recordUpload(driver.id);

  if (!lap || !lap.carSetup || !lap.track || !lap.telemetry || !Array.isArray(lap.telemetry)) {
    return NextResponse.json(
      { error: 'Missing or malformed telemetry payload — expected a lap from the F1 telemetry export' },
      { status: 400 }
    );
  }

  if (!lap.lapValid) {
    return NextResponse.json(
      { error: 'Lap is not valid (off-track/corner-cutting flagged by the game) — not usable as a setup data point' },
      { status: 422 }
    );
  }

  if (lap.telemetry.length === 0) {
    return NextResponse.json({ error: 'Telemetry frame array is empty' }, { status: 422 });
  }

  if (lap.telemetry.length > MAX_FRAMES) {
    return NextResponse.json({ error: 'Telemetry frame array is too large' }, { status: 413 });
  }

  // Auto-detect the class from the payload, so a stale or wrong dropdown
  // choice cannot file a lap under the wrong car class. The requested class
  // is only a fallback when the payload has no clear class signal.
  const car_class_code = inferCarClassCode(lap, requestedCarClassCode);

  // league_id comes from the request. Without a membership check, anyone could
  // file "verified" setup data into any league and skew its recommendations.
  if (league_id) {
    const { data: leagueMember } = await supabaseAdmin
      .schema('pitboss')
      .from('driver_leagues')
      .select('driver_id')
      .eq('driver_id', driver.id)
      .eq('league_id', league_id)
      .maybeSingle();
    if (!leagueMember) {
      return NextResponse.json({ error: 'You are not a member of that league' }, { status: 403 });
    }
  }

  const rawSessionType = typeof lap.sessionType === 'string' ? lap.sessionType : '';
  const sessionType = resolveSessionType(rawSessionType, lap.tyres?.tyreCompound);
  if (!sessionType) {
    return NextResponse.json(
      { error: `Unrecognized session_type in payload: ${lap.sessionType ?? '(missing)'}` },
      { status: 400 }
    );
  }

  if (lap.sessionUID == null || String(lap.sessionUID).trim() === '') {
    return NextResponse.json({ error: 'Payload is missing sessionUID' }, { status: 400 });
  }
  const rawSessionUid = cleanRawSessionUid(String(lap.sessionUID));
  if (!rawSessionUid) {
    return NextResponse.json({ error: 'Payload is missing sessionUID' }, { status: 400 });
  }

  // The game's session UID is the same for every player in a multiplayer
  // session, but this table is unique on (session_uid, lap_num) and the
  // telemetry pages treat one session_uid as one driver's laps. So two
  // drivers in the same lobby collided: the second upload overwrote the
  // first, and dashboards mixed their laps. Storing the UID namespaced by
  // uploader keeps each uploader's laps separate. A full-session file with
  // several drivers adds a per-driver suffix so every driver also has their
  // own session. Rows saved before this change keep the plain UID and are
  // still found below.
  const session_uid = buildDriverScopedSessionUid(driver.id, rawSessionUid, driverKey);

  // IDEMPOTENCY CHECK — must happen before any insert.
  const { data: existingUpload, error: existingUploadError } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_telemetry_uploads')
    .select('id, submission_id, driver_id, car_class_id, session_uid')
    .in('session_uid', driverKey ? [session_uid] : [session_uid, rawSessionUid])
    .eq('lap_num', lap.lapNum)
    .eq('driver_id', driver.id)
    .limit(1)
    .maybeSingle();

  if (existingUploadError) {
    return NextResponse.json(
      { error: `Failed to check for existing telemetry upload: ${existingUploadError.message}` },
      { status: 500 }
    );
  }

  // The lookup above is limited to this driver's own rows, so a retry can
  // only ever refresh the uploader's own lap. Before, anyone who sent the same
  // (session_uid, lap_num) rewrote the owner's lap time, tyre data and payload.

  const trackName = lap.track.name.trim().toLowerCase();
  const { data: alias } = await supabaseAdmin
    .schema('pitboss')
    .from('f1_track_name_aliases')
    .select('track_id')
    .eq('game_track_name', trackName)
    .maybeSingle();

  if (!alias) {
    return NextResponse.json(
      {
        error: `No track mapping found for "${lap.track.name}". Add it to pitboss.f1_track_name_aliases and retry.`,
      },
      { status: 422 }
    );
  }
  const track_id = alias.track_id as string;

  const { data: carClass, error: carClassError } = await supabaseAdmin
    .schema('pitboss')
    .from('car_classes')
    .select('id')
    .eq('code', car_class_code)
    .maybeSingle();

  if (carClassError || !carClass) {
    return NextResponse.json({ error: `Unknown car_class_code: ${car_class_code}` }, { status: 400 });
  }
  const car_class_id = carClass.id as string;

  const conditions = conditionsFromWeatherCode(lap.weather.weather);

  let ranges;
  try {
    ranges = await fetchParamRanges(car_class_id, sessionType);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load param ranges' },
      { status: 500 }
    );
  }
  if (ranges.length === 0) {
    return NextResponse.json(
      { error: 'No parameter ranges configured for this car class / session type' },
      { status: 422 }
    );
  }

  let setup_values: Record<string, number>;
  try {
    // Shared capability map: only classes whose setup screen exposes engine
    // braking may write the captured field (the range check would reject it
    // as unknown on the others anyway).
    setup_values = mapCarSetupToParamValues(
      lap.carSetup,
      isSetupParamSupported(car_class_code, 'engine_braking')
    );
  } catch {
    return NextResponse.json({ error: 'carSetup payload is missing expected fields' }, { status: 400 });
  }

  const rangeByKey = Object.fromEntries(ranges.map((r) => [r.param_key, r]));
  const outOfRange = Object.entries(setup_values).filter(([key, value]) => {
    const range = rangeByKey[key];
    return !range || typeof value !== 'number' || Number.isNaN(value) || value < range.min_value || value > range.max_value;
  });
  if (outOfRange.length > 0) {
    return NextResponse.json(
      { error: `Setup value(s) out of range for this car class: ${outOfRange.map(([k]) => k).join(', ')}` },
      { status: 400 }
    );
  }

  const frames = lap.telemetry;

  // RETRY PATH
  if (existingUpload) {
    const { error: refreshError } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_telemetry_uploads')
      .update({
        lap_time_seconds: lap.lapTime,
        sector1_time_seconds: lap.sector1Time,
        sector2_time_seconds: lap.sector2Time,
        sector3_time_seconds: lap.sector3Time,
        lap_valid: lap.lapValid,
        weather_code: lap.weather.weather,
        track_temperature: lap.weather.trackTemperature,
        air_temperature: lap.weather.airTemperature,
        tyre_compound: lap.tyres?.tyreCompound ?? null,
        tyre_wear_start: frames[0].tyresWear,
        tyre_wear_end: frames[frames.length - 1].tyresWear,
        tyre_surface_temp_avg: averageCorners(frames, 'tyresSurfaceTemperature'),
        tyre_inner_temp_avg: averageCorners(frames, 'tyresInnerTemperature'),
        frame_count: frames.length,
        raw_payload: lap,
        car_class_id,
      })
      .eq('id', existingUpload.id);

    if (refreshError) {
      console.error('telemetry-ingest: failed to refresh archive on retry (original upload intact):', refreshError.message);
    }

    // A retry can correct a lap that was previously filed under the wrong
    // class. Keep its submission and cached coaching report in step.
    if (existingUpload.car_class_id !== car_class_id) {
      const { error: submissionClassError } = await supabaseAdmin
        .schema('pitboss')
        .from('setup_submissions')
        .update({ car_class_id })
        .eq('id', existingUpload.submission_id);
      if (submissionClassError) {
        console.error('telemetry-ingest: failed to correct submission car class:', submissionClassError.message);
      }
      const { error: reportClassError } = await supabaseAdmin
        .schema('pitboss')
        .from('coaching_reports')
        .update({ car_class_id })
        .eq('session_uid', existingUpload.session_uid)
        .eq('lap_num', lap.lapNum);
      if (reportClassError) {
        console.error('telemetry-ingest: failed to correct coaching report car class:', reportClassError.message);
      }
    }

    return NextResponse.json(
      {
        submission: { id: existingUpload.submission_id },
        telemetry_upload_id: existingUpload.id,
        resolved: { track_id, car_class_id, conditions, session_type: sessionType },
        retry: true,
      },
      { status: 200 }
    );
  }

  // NEW LAP PATH
  const { data: submission, error: submissionError } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_submissions')
    .insert({
      league_id,
      car_class_id,
      track_id,
      conditions,
      session_type: sessionType,
      setup_values,
      source: 'telemetry',
      source_name: `Telemetry: ${lap.driver?.shortName ?? lap.driver?.name ?? driver.id}`,
      source_url: null,
      confidence: TELEMETRY_CONFIDENCE,
      verified: true,
      submitted_by: driver.id,
      notes: `Auto-generated from F1 25 telemetry — lap ${lap.lapNum}, ${lap.lapTime.toFixed(3)}s`,
    })
    .select('id, created_at')
    .single();

  if (submissionError || !submission) {
    return NextResponse.json(
      { error: `Failed to save setup submission: ${submissionError?.message ?? 'unknown error'}` },
      { status: 500 }
    );
  }

  const { data: telemetryRow, error: telemetryError } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_telemetry_uploads')
    .insert({
      submission_id: submission.id,
      driver_id: driver.id,
      track_id,
      car_class_id,
      session_uid,
      lap_num: lap.lapNum,
      lap_time_seconds: lap.lapTime,
      sector1_time_seconds: lap.sector1Time,
      sector2_time_seconds: lap.sector2Time,
      sector3_time_seconds: lap.sector3Time,
      lap_valid: lap.lapValid,
      session_type: sessionType,
      weather_code: lap.weather.weather,
      track_temperature: lap.weather.trackTemperature,
      air_temperature: lap.weather.airTemperature,
      tyre_compound: lap.tyres?.tyreCompound ?? null,
      tyre_wear_start: frames[0].tyresWear,
      tyre_wear_end: frames[frames.length - 1].tyresWear,
      tyre_surface_temp_avg: averageCorners(frames, 'tyresSurfaceTemperature'),
      tyre_inner_temp_avg: averageCorners(frames, 'tyresInnerTemperature'),
      frame_count: frames.length,
      raw_payload: lap,
    })
    .select('id')
    .maybeSingle();

  if (telemetryError) {
    console.error('telemetry-ingest: failed to archive raw telemetry (submission still saved):', telemetryError.message);
  }

  // Dynamic coaching pass — runs immediately after a valid lap lands,
  // rather than waiting for the driver to open the dashboard later. Only
  // for valid laps: an invalid lap's corner/braking data is often noisy
  // (off-track excursions, corner-cutting) and isn't representative
  // enough to feed into the season-long trend aggregates in
  // coaching-history.ts. Entirely best-effort — a failure here (LLM
  // timeout, malformed frames, whatever) must never turn a successful
  // telemetry ingest into a failed response; the driver can still get a
  // report later via the on-demand GET route, which falls back to
  // computing fresh on a cache miss.
  // Multi-driver session imports skip the automatic LLM pass; their reports
  // stay available on demand from the coach route.
  if (lap.lapValid && !driverKey) {
    try {
      const session = await getTelemetrySession(session_uid);
      if (session) {
        const currentLap = session.laps.find((l) => l.lapNum === lap.lapNum);
        if (currentLap) {
          // Auto-pick this driver's own best *other* valid lap in this
          // session as the comparison reference, so the dynamic report
          // says something like "0.3s off your best in T4" without the
          // driver having to pick a reference lap themselves. Falls back
          // to no reference (first lap of the session, or nothing else
          // valid yet) the same way the on-demand route does when the
          // caller omits reference_lap.
          const otherValidLaps = session.laps.filter((l) => l.lapNum !== lap.lapNum && l.lapValid);
          const bestOther = otherValidLaps.reduce<typeof otherValidLaps[number] | null>(
            (best, candidate) => (!best || candidate.lapTime < best.lapTime ? candidate : best),
            null
          );
          const referenceLapNum = bestOther?.lapNum ?? undefined;

          const report = await buildCoachingReport(session, lap.lapNum, referenceLapNum);
          await persistCoachingReport({
            driverId: driver.id,
            trackId: track_id,
            carClassId: car_class_id,
            sessionUid: session_uid,
            lapNum: lap.lapNum,
            referenceLapNum: referenceLapNum ?? null,
            lapTimeSeconds: lap.lapTime,
            lapValid: lap.lapValid,
            report,
          });
        }
      }
    } catch (err) {
      console.error(
        'telemetry-ingest: dynamic coaching pass failed (submission still saved, report will compute on-demand instead):',
        err instanceof Error ? err.message : err
      );
    }
  }

  return NextResponse.json(
    {
      submission: { id: submission.id, created_at: submission.created_at },
      telemetry_upload_id: telemetryRow?.id ?? null,
      resolved: { track_id, car_class_id, conditions, session_type: sessionType },
    },
    { status: 201 }
  );
}
