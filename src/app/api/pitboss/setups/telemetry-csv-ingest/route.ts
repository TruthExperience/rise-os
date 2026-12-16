// CSV lap import. Accepts a CSV with one row per lap — for example the Laps
// CSV exported from the telemetry dashboard — and saves the laps as a new
// telemetry session so the dashboard, race engineer and coach can read them.
//
// CSV columns are matched by name (not position), so extra columns are fine:
//   lap (required), lap_time_s or lap_time (required; seconds or m:ss.mmm),
//   sector1_s, sector2_s, sector3_s, valid, compound, track (required),
//   air_temp_c / air_temp_f, track_temp_c / track_temp_f.
// A row with a `_f` temperature header is converted to Celsius.
//
// Laps imported this way have no frame data. The dashboard, timing tower,
// optimal lap and race engineer pace calls work; replay, lap stats, fuel and
// tyre calls stay empty.
//
// setup_telemetry_uploads requires a submission_id, so each import creates
// one setup_submissions row with empty setup_values (source 'telemetry',
// verified false, confidence 0). The setup engine ignores submissions with no
// setup values, so this does not change any setup recommendation.

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getAuthedDriver } from "@/lib/getSupabaseUserId";

export const dynamic = "force-dynamic";

const DEFAULT_CAR_CLASS_CODE = "F1_2025";
const MAX_CSV_BYTES = 1024 * 1024;
const MAX_LAPS = 500;
const SESSION_TYPES = ["race", "sprint", "qualifying", "practice", "time_trial"] as const;
type CsvSessionType = (typeof SESSION_TYPES)[number];

const HEADER_ALIASES = {
  lap: ["lap", "lap_num", "lap_number", "lapno"],
  lapTime: ["lap_time_s", "lap_time", "lap_time_seconds", "lap_time_sec", "laptime", "time"],
  s1: ["sector1_s", "sector1", "sector_1", "sector1_time_s", "sector1_time_seconds", "s1"],
  s2: ["sector2_s", "sector2", "sector_2", "sector2_time_s", "sector2_time_seconds", "s2"],
  s3: ["sector3_s", "sector3", "sector_3", "sector3_time_s", "sector3_time_seconds", "s3"],
  valid: ["valid", "lap_valid", "lapvalid", "valid_lap"],
  compound: ["compound", "tyre_compound", "tyres", "tyre", "tire_compound"],
  track: ["track", "track_name", "trackname", "circuit"],
  airTempC: ["air_temp_c", "air_temp", "air_temperature", "air_temperature_c"],
  airTempF: ["air_temp_f", "air_temperature_f"],
  trackTempC: ["track_temp_c", "track_temp", "track_temperature", "track_temperature_c"],
  trackTempF: ["track_temp_f", "track_temperature_f"],
} as const;

type HeaderKey = keyof typeof HEADER_ALIASES;

function normalizeHeader(h: string): string {
  return h
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function parseTime(raw: string): number | null {
  const s = raw.trim();
  if (!s) return null;
  let value: number;
  if (s.includes(":")) {
    const parts = s.split(":");
    if (parts.length !== 2) return null;
    const mins = Number(parts[0]);
    const secs = Number(parts[1]);
    if (!Number.isFinite(mins) || !Number.isFinite(secs)) return null;
    value = mins * 60 + secs;
  } else {
    value = Number(s);
  }
  return Number.isFinite(value) && value > 0 ? value : null;
}

function parseOptionalNumber(raw: string | undefined): number | null {
  if (raw == null || raw.trim() === "") return null;
  const v = Number(raw);
  return Number.isFinite(v) ? v : null;
}

function parseValid(raw: string | undefined): boolean | null {
  const s = (raw ?? "").trim().toLowerCase();
  if (s === "") return true;
  if (["yes", "y", "true", "1", "valid"].includes(s)) return true;
  if (["no", "n", "false", "0", "invalid"].includes(s)) return false;
  return null;
}

function toCelsius(value: number | null, fahrenheit: boolean): number {
  if (value == null) return 0;
  return fahrenheit ? ((value - 32) * 5) / 9 : value;
}

interface ParsedLap {
  lapNum: number;
  lapTime: number;
  sector1: number;
  sector2: number;
  sector3: number;
  lapValid: boolean;
  compound: string | null;
  airTempC: number;
  trackTempC: number;
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: "Could not resolve driver identity for this session" }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") || "";
  let csvText = "";
  let carClassCode = DEFAULT_CAR_CLASS_CODE;
  let leagueId: string | null = null;
  let sessionType: CsvSessionType = "race";

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      let file: File | null = null;
      for (const value of formData.values()) {
        if (value instanceof File) {
          file = value;
          break;
        }
      }
      if (!file) {
        return NextResponse.json({ error: "No CSV file found in the upload" }, { status: 400 });
      }
      if (file.size > MAX_CSV_BYTES) {
        return NextResponse.json({ error: "CSV file is too large" }, { status: 413 });
      }
      csvText = await file.text();
      const cc = formData.get("car_class_code");
      const lg = formData.get("league_id");
      const st = formData.get("session_type");
      if (typeof cc === "string" && cc.trim()) carClassCode = cc.trim();
      if (typeof lg === "string" && lg.trim()) leagueId = lg.trim();
      if (typeof st === "string" && (SESSION_TYPES as readonly string[]).includes(st)) {
        sessionType = st as CsvSessionType;
      }
    } else {
      const body = await req.json();
      if (typeof body?.csv === "string") csvText = body.csv;
      if (body?.csv?.length > MAX_CSV_BYTES) {
        return NextResponse.json({ error: "CSV file is too large" }, { status: 413 });
      }
      if (typeof body?.car_class_code === "string" && body.car_class_code.trim()) {
        carClassCode = body.car_class_code.trim();
      }
      if (typeof body?.league_id === "string" && body.league_id.trim()) {
        leagueId = body.league_id.trim();
      }
      if (typeof body?.session_type === "string" && (SESSION_TYPES as readonly string[]).includes(body.session_type)) {
        sessionType = body.session_type as CsvSessionType;
      }
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!csvText.trim()) {
    return NextResponse.json({ error: "CSV file is empty" }, { status: 400 });
  }

  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    return NextResponse.json(
      { error: "CSV needs a header row and at least one lap row" },
      { status: 400 }
    );
  }

  const header = rows[0].map(normalizeHeader);
  const col: Partial<Record<HeaderKey, number>> = {};
  for (const [key, aliases] of Object.entries(HEADER_ALIASES) as [HeaderKey, readonly string[]][]) {
    const idx = header.findIndex((h) => aliases.includes(h));
    if (idx >= 0) col[key] = idx;
  }
  if (col.lap == null || col.lapTime == null) {
    return NextResponse.json(
      { error: "CSV needs a 'lap' column and a 'lap_time_s' (or 'lap_time') column" },
      { status: 400 }
    );
  }

  const dataRows = rows.slice(1);
  if (dataRows.length > MAX_LAPS) {
    return NextResponse.json({ error: `CSV has more than ${MAX_LAPS} laps` }, { status: 413 });
  }

  const cell = (r: string[], key: HeaderKey): string | undefined => {
    const idx = col[key];
    return idx == null ? undefined : r[idx];
  };
  // Use Fahrenheit only when that is the only temperature column present.
  const airIsF = col.airTempC == null && col.airTempF != null;
  const trackIsF = col.trackTempC == null && col.trackTempF != null;

  const laps: ParsedLap[] = [];
  const errors: string[] = [];
  const seenLaps = new Set<number>();

  dataRows.forEach((r, i) => {
    const line = i + 2;
    const lapNum = Number((cell(r, "lap") ?? "").trim());
    if (!Number.isInteger(lapNum) || lapNum < 0) {
      errors.push(`Line ${line}: lap must be a whole number`);
      return;
    }
    if (seenLaps.has(lapNum)) {
      errors.push(`Line ${line}: lap ${lapNum} appears more than once`);
      return;
    }
    const lapTime = parseTime(cell(r, "lapTime") ?? "");
    if (lapTime == null) {
      errors.push(`Line ${line}: lap time is missing or not valid`);
      return;
    }
    const valid = parseValid(cell(r, "valid"));
    if (valid == null) {
      errors.push(`Line ${line}: valid must be yes/no or true/false`);
      return;
    }
    const sector = (key: "s1" | "s2" | "s3") => {
      const raw = cell(r, key);
      if (raw == null || raw.trim() === "") return 0;
      return parseTime(raw) ?? 0;
    };
    seenLaps.add(lapNum);
    laps.push({
      lapNum,
      lapTime,
      sector1: sector("s1"),
      sector2: sector("s2"),
      sector3: sector("s3"),
      lapValid: valid,
      compound: (cell(r, "compound") ?? "").trim() || null,
      airTempC: toCelsius(parseOptionalNumber(cell(r, airIsF ? "airTempF" : "airTempC")), airIsF),
      trackTempC: toCelsius(parseOptionalNumber(cell(r, trackIsF ? "trackTempF" : "trackTempC")), trackIsF),
    });
  });

  if (errors.length > 0) {
    return NextResponse.json({ error: errors.slice(0, 5).join("; ") }, { status: 400 });
  }
  if (laps.length === 0) {
    return NextResponse.json({ error: "CSV has no lap rows" }, { status: 400 });
  }

  const trackName = dataRows
    .map((r) => (cell(r, "track") ?? "").trim())
    .find((t) => t.length > 0);
  if (!trackName) {
    return NextResponse.json(
      { error: "CSV needs a 'track' column with the track name" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  if (leagueId) {
    const { data: leagueMember } = await admin
      .schema("pitboss")
      .from("driver_leagues")
      .select("driver_id")
      .eq("driver_id", driver.id)
      .eq("league_id", leagueId)
      .maybeSingle();
    if (!leagueMember) {
      return NextResponse.json({ error: "You are not a member of that league" }, { status: 403 });
    }
  }

  const { data: carClass, error: carClassError } = await admin
    .schema("pitboss")
    .from("car_classes")
    .select("id")
    .eq("code", carClassCode)
    .maybeSingle();
  if (carClassError || !carClass) {
    return NextResponse.json({ error: `Unknown car_class_code: ${carClassCode}` }, { status: 400 });
  }
  const carClassId = carClass.id as string;

  const { data: alias } = await admin
    .schema("pitboss")
    .from("f1_track_name_aliases")
    .select("track_id")
    .eq("game_track_name", trackName.toLowerCase())
    .maybeSingle();
  if (!alias) {
    return NextResponse.json(
      { error: `No track mapping found for "${trackName}". Add it to pitboss.f1_track_name_aliases and retry.` },
      { status: 422 }
    );
  }
  const trackId = alias.track_id as string;

  const session_uid = `${driver.id}:csv:${crypto.randomUUID()}`;

  const { data: submission, error: submissionError } = await admin
    .schema("pitboss")
    .from("setup_submissions")
    .insert({
      league_id: leagueId,
      car_class_id: carClassId,
      track_id: trackId,
      conditions: "dry",
      session_type: sessionType,
      setup_values: {},
      source: "telemetry",
      source_name: null,
      source_url: null,
      confidence: 0,
      verified: false,
      submitted_by: driver.id,
      notes: `CSV lap import (${laps.length} lap${laps.length === 1 ? "" : "s"}, no setup data)`,
    })
    .select("id")
    .single();

  if (submissionError || !submission) {
    return NextResponse.json(
      { error: `Failed to save import: ${submissionError?.message ?? "unknown error"}` },
      { status: 500 }
    );
  }

  const rowsToInsert = laps.map((lap) => ({
    submission_id: submission.id,
    driver_id: driver.id,
    track_id: trackId,
    car_class_id: carClassId,
    session_uid,
    lap_num: lap.lapNum,
    lap_time_seconds: lap.lapTime,
    sector1_time_seconds: lap.sector1,
    sector2_time_seconds: lap.sector2,
    sector3_time_seconds: lap.sector3,
    lap_valid: lap.lapValid,
    session_type: sessionType,
    weather_code: 0,
    track_temperature: lap.trackTempC,
    air_temperature: lap.airTempC,
    tyre_compound: lap.compound,
    frame_count: 0,
    raw_payload: {
      track: { name: trackName },
      carSetup: {},
      lapNum: lap.lapNum,
      lapTime: lap.lapTime,
      sector1Time: lap.sector1,
      sector2Time: lap.sector2,
      sector3Time: lap.sector3,
      lapValid: lap.lapValid,
      tyres: { tyreCompound: lap.compound },
      weather: { weather: 0, trackTemperature: lap.trackTempC, airTemperature: lap.airTempC },
      telemetry: [],
      csvImported: true,
    },
  }));

  const { error: insertError } = await admin
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .insert(rowsToInsert);

  if (insertError) {
    await admin.schema("pitboss").from("setup_submissions").delete().eq("id", submission.id);
    return NextResponse.json(
      { error: `Failed to save laps: ${insertError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { session_uid, laps_imported: laps.length, track: trackName },
    { status: 201 }
  );
}
