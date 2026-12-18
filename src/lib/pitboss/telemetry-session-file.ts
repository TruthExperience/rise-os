// Shared helpers for reading telemetry JSON in the browser and on the server.
//
// Supported shapes:
//   - one raw lap export: { lapNum, track, carSetup, telemetry: [...], ... }
//   - wrapped lap: { telemetry: <raw lap> }
//   - an array of laps, or { laps: [...] }
//   - a full session file grouping laps by driver:
//       { drivers: [{ driver, team, laps: [...] }] }
//       { drivers: { NOR: { laps: [...] } } }
//       { laps: { NOR: [...] } }
//       { laps: [{ driver, ... }] }

export interface ExtractedTelemetryLap {
  lap: any;
  lapNum: number;
  lapTime?: number;
  driverKey: string | null;
  driverLabel: string | null;
}

export interface ExtractedTelemetryFile {
  laps: ExtractedTelemetryLap[];
  multiDriver: boolean;
}

interface WalkCtx {
  driver?: any;
  team?: any;
  carSetup?: any;
  tyres?: any;
  track?: any;
  weather?: any;
  sessionType?: any;
  sessionUID?: any;
  game?: any;
  timestamp?: any;
  appVersion?: any;
  groupKey?: string;
}

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const s = value.trim();
  return s.length > 0 ? s : null;
}

function slug(value: unknown, max = 48): string | null {
  const s = nonEmptyString(String(value ?? ""));
  if (!s) return null;
  const out = s
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max);
  return out || null;
}

export function sanitizeDriverKey(value: unknown): string | null {
  return slug(value, 48);
}

// Some exports already carry the app's uploader-prefixed session UID
// ("<driver uuid>:<game session uid>") or a per-driver suffix
// ("<driver uuid>:<game session uid>:<driver key>"). Recover the game UID so
// re-uploading an exported file does not nest the prefix again.
export function cleanRawSessionUid(value: unknown): string {
  const s = nonEmptyString(String(value ?? "")) ?? "";
  if (!s) return "";
  const match = s.match(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:(\d+)(?::[^:]+)?$/i
  );
  return match ? match[1] : s;
}

export function buildDriverScopedSessionUid(
  uploaderId: string,
  rawSessionUid: string,
  driverKey?: string | null
): string {
  const key = sanitizeDriverKey(driverKey);
  return key
    ? `${uploaderId}:${rawSessionUid}:${key}`
    : `${uploaderId}:${rawSessionUid}`;
}

function parseLapTime(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return undefined;
  const s = value.trim();
  if (!s) return undefined;
  if (s.includes(":")) {
    const parts = s.split(":");
    if (parts.length === 2) {
      const mins = Number(parts[0]);
      const secs = Number(parts[1]);
      if (Number.isFinite(mins) && Number.isFinite(secs)) return mins * 60 + secs;
    }
    return undefined;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function isLapLike(x: any): boolean {
  if (!x || typeof x !== "object" || Array.isArray(x)) return false;
  const hasNum =
    typeof x.lapNum === "number" ||
    typeof x.lap_num === "number" ||
    typeof x.lapNumber === "number" ||
    typeof x.lap === "number";
  if (!hasNum) return false;
  return (
    Array.isArray(x.telemetry) ||
    Array.isArray(x.frames) ||
    "lapTime" in x ||
    "lap_time" in x ||
    "lapTimeSeconds" in x ||
    "sector1Time" in x ||
    "sector1" in x
  );
}

function driverLabelFrom(driver: any): string | null {
  if (typeof driver === "string") return nonEmptyString(driver);
  if (!driver || typeof driver !== "object") return null;
  const full =
    nonEmptyString(driver.fullName) ??
    nonEmptyString(driver.name) ??
    nonEmptyString(driver.driverName) ??
    [nonEmptyString(driver.firstName), nonEmptyString(driver.lastName)]
      .filter(Boolean)
      .join(" ");
  return (
    nonEmptyString(full) ??
    nonEmptyString(driver.shortName) ??
    nonEmptyString(driver.abbreviation) ??
    nonEmptyString(driver.abbr) ??
    (driver.id != null && String(driver.id).trim() !== "" ? `Driver ${driver.id}` : null)
  );
}

function driverKeyFrom(driver: any): string | null {
  if (typeof driver === "string") {
    const s = slug(driver);
    return s ? `driver-${s}` : null;
  }
  if (!driver || typeof driver !== "object") return null;
  const id = driver.id ?? driver.driverId ?? driver.carIndex ?? driver.driverIndex;
  if (id != null && String(id).trim() !== "") {
    const s = slug(id);
    if (s) return `driver-${s}`;
  }
  const short = driver.shortName ?? driver.abbreviation ?? driver.abbr;
  if (short) {
    const s = slug(short);
    if (s) return `driver-${s}`;
  }
  const label = driverLabelFrom(driver);
  if (label) {
    const s = slug(label);
    if (s) return `driver-${s}`;
  }
  return null;
}

function normalizeDriver(value: any): any {
  if (typeof value === "string") {
    const name = nonEmptyString(value) ?? value;
    return { name, shortName: name.slice(0, 3).toUpperCase() };
  }
  if (!value || typeof value !== "object") return value;
  const name =
    nonEmptyString(value.name) ??
    nonEmptyString(value.fullName) ??
    [nonEmptyString(value.firstName), nonEmptyString(value.lastName)].filter(Boolean).join(" ") ??
    "";
  const shortName =
    nonEmptyString(value.shortName) ??
    nonEmptyString(value.abbreviation) ??
    nonEmptyString(value.abbr) ??
    (name ? name.slice(0, 3).toUpperCase() : "");
  return { ...value, name: name || value.name, shortName: shortName || value.shortName };
}

function pickDriverFields(node: any): any {
  const name =
    nonEmptyString(node.name) ??
    nonEmptyString(node.driverName) ??
    nonEmptyString(node.fullName) ??
    [nonEmptyString(node.firstName), nonEmptyString(node.lastName)].filter(Boolean).join(" ");
  if (!name && !node.shortName && !node.abbreviation && node.id == null) return undefined;
  const out: any = { name: name || undefined };
  if (node.id != null) out.id = node.id;
  const short = node.shortName ?? node.abbreviation ?? node.abbr;
  if (short) out.shortName = short;
  else if (name) out.shortName = name.slice(0, 3).toUpperCase();
  return out;
}

function normalizeTeam(value: any): any {
  if (typeof value === "string") {
    return { name: value, shortName: value.slice(0, 3).toUpperCase() };
  }
  return value;
}

function normalizeTrack(value: any): any {
  if (typeof value === "string") {
    const name = nonEmptyString(value);
    return name ? { name } : value;
  }
  if (value && typeof value === "object") {
    if (nonEmptyString(value.name)) return value;
    const name =
      nonEmptyString(value.trackName) ??
      nonEmptyString(value.circuit) ??
      nonEmptyString(value.fullName);
    if (name) return { ...value, name };
  }
  return value;
}

function normalizeTyres(value: any): any {
  if (typeof value === "string") {
    return { tyres: value, tyreCompound: value };
  }
  if (value && typeof value === "object") {
    const compound =
      nonEmptyString(value.tyreCompound) ??
      nonEmptyString(value.compound) ??
      nonEmptyString(value.tyres) ??
      "";
    return { ...value, tyres: value.tyres ?? compound, tyreCompound: compound || value.tyreCompound };
  }
  return value;
}

function normalizeWeather(value: any, lap: any): any {
  if (typeof value === "number") {
    return { weather: value, trackTemperature: 0, airTemperature: 0 };
  }
  if (value && typeof value === "object") {
    return {
      ...value,
      weather: numberOr(value.weather ?? value.code, 0),
      trackTemperature: numberOr(
        value.trackTemperature ?? value.trackTemp ?? lap.trackTemperature ?? lap.trackTemp,
        0
      ),
      airTemperature: numberOr(
        value.airTemperature ?? value.airTemp ?? lap.airTemperature ?? lap.airTemp,
        0
      ),
    };
  }
  return {
    weather: 0,
    trackTemperature: numberOr(
      lap.trackTemperature ?? lap.trackTemp ?? lap.track_temperature ?? lap.track_temp,
      0
    ),
    airTemperature: numberOr(
      lap.airTemperature ?? lap.airTemp ?? lap.air_temperature ?? lap.air_temp,
      0
    ),
  };
}

function normalizeLap(raw: any, ctx: WalkCtx): any {
  const lap: any = { ...raw };

  const lapNum =
    lap.lapNum ?? lap.lap_num ?? lap.lapNumber ?? lap.lap;
  if (typeof lapNum === "number") lap.lapNum = lapNum;

  const lapTime = parseLapTime(lap.lapTime ?? lap.lap_time ?? lap.lapTimeSeconds ?? lap.lap_time_s);
  if (lapTime !== undefined) lap.lapTime = lapTime;

  const s1 = parseLapTime(lap.sector1Time ?? lap.sector1 ?? lap.sector_1 ?? lap.sector1_time ?? lap.sector1_s);
  const s2 = parseLapTime(lap.sector2Time ?? lap.sector2 ?? lap.sector_2 ?? lap.sector2_time ?? lap.sector2_s);
  const s3 = parseLapTime(lap.sector3Time ?? lap.sector3 ?? lap.sector_3 ?? lap.sector3_time ?? lap.sector3_s);
  if (lap.sector1Time == null) lap.sector1Time = s1 ?? 0;
  if (lap.sector2Time == null) lap.sector2Time = s2 ?? 0;
  if (lap.sector3Time == null) lap.sector3Time = s3 ?? 0;

  const frames = Array.isArray(lap.telemetry)
    ? lap.telemetry
    : Array.isArray(lap.frames)
    ? lap.frames
    : null;
  if (frames && lap.telemetry !== frames) lap.telemetry = frames;
  else if (lap.telemetry == null) lap.telemetry = [];
  if (Array.isArray(lap.frames)) delete lap.frames;

  lap.driver = normalizeDriver(lap.driver ?? ctx.driver);
  lap.team = normalizeTeam(lap.team ?? ctx.team);
  lap.carSetup =
    lap.carSetup &&
    typeof lap.carSetup === "object" &&
    Object.keys(lap.carSetup).length > 0
      ? lap.carSetup
      : ctx.carSetup ?? lap.carSetup;
  lap.tyres = normalizeTyres(lap.tyres ?? ctx.tyres);
  lap.track = normalizeTrack(lap.track ?? ctx.track);
  lap.weather = normalizeWeather(
    lap.weather ??
      (lap.weatherCode != null || lap.weather_code != null
        ? {
            weather: lap.weatherCode ?? lap.weather_code,
            trackTemperature: lap.trackTemperature ?? lap.trackTemp,
            airTemperature: lap.airTemperature ?? lap.airTemp,
          }
        : ctx.weather),
    lap
  );

  const sessionUID = cleanRawSessionUid(
    lap.sessionUID ?? lap.sessionUid ?? lap.session_uid ?? ctx.sessionUID
  );
  if (sessionUID) lap.sessionUID = sessionUID;

  if (lap.sessionType == null) {
    lap.sessionType = lap.session_type ?? lap.session_type_name ?? ctx.sessionType;
  }
  if (lap.game == null && ctx.game != null) lap.game = ctx.game;
  if (lap.appVersion == null && ctx.appVersion != null) lap.appVersion = ctx.appVersion;
  if (lap.timestamp == null && ctx.timestamp != null) lap.timestamp = ctx.timestamp;

  if (typeof lap.lapValid !== "boolean") {
    const valid = lap.lapValid ?? lap.lap_valid ?? lap.valid;
    lap.lapValid = valid == null ? true : Boolean(valid);
  }

  return lap;
}

function extendCtx(ctx: WalkCtx, node: any): WalkCtx {
  if (!node || typeof node !== "object") return { ...ctx };
  const next: WalkCtx = { ...ctx };
  const setIf = (key: keyof WalkCtx, value: any) => {
    if (value === undefined || value === null) return;
    if (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0) return;
    (next as any)[key] = value;
  };
  if (node.driver !== undefined) setIf("driver", node.driver);
  if (node.team !== undefined) setIf("team", node.team);
  if (node.carSetup !== undefined) setIf("carSetup", node.carSetup);
  if (node.tyres !== undefined) setIf("tyres", node.tyres);
  if (node.track !== undefined) setIf("track", node.track);
  if (node.weather !== undefined) setIf("weather", node.weather);
  if (node.sessionType !== undefined) setIf("sessionType", node.sessionType);
  if (node.session_type !== undefined) setIf("sessionType", node.session_type);
  const uid = node.sessionUID ?? node.sessionUid ?? node.session_uid;
  if (uid !== undefined) setIf("sessionUID", uid);
  if (node.game !== undefined) setIf("game", node.game);
  if (node.timestamp !== undefined) setIf("timestamp", node.timestamp);
  if (node.appVersion !== undefined) setIf("appVersion", node.appVersion);

  if (
    !next.driver &&
    (node.laps !== undefined || node.frames !== undefined) &&
    (node.name || node.shortName || node.driverName || node.abbreviation)
  ) {
    next.driver = pickDriverFields(node);
  }
  return next;
}

function groupDriver(key: string, value: any): any {
  if (value && typeof value === "object") {
    if (value.driver !== undefined) return value.driver;
    const picked = pickDriverFields(value);
    if (picked) return picked;
  }
  if (/^\d+$/.test(key)) return { id: Number(key), name: `Driver ${key}`, shortName: key };
  return { name: key, shortName: key.slice(0, 3).toUpperCase() };
}

function collectLaps(json: any): Array<{ lap: any; ctx: WalkCtx }> {
  const out: Array<{ lap: any; ctx: WalkCtx }> = [];
  const seen = new Set<any>();

  const visitGroup = (key: string, value: any, ctx: WalkCtx, depth: number) => {
    const groupCtx: WalkCtx = { ...ctx, groupKey: key };
    if (Array.isArray(value)) {
      const first = value.find((v) => v && typeof v === "object");
      const driver = groupDriver(key, first);
      const childCtx: WalkCtx = driver ? { ...groupCtx, driver } : groupCtx;
      for (const item of value) visit(item, childCtx, depth);
      return;
    }
    if (value && typeof value === "object") {
      const derived = groupDriver(key, value);
      const next = extendCtx(groupCtx, value);
      if (!next.driver && derived) next.driver = derived;
      visit(value, next, depth);
    }
  };

  const visit = (node: any, ctx: WalkCtx, depth: number) => {
    if (node == null || depth > 8) return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item, ctx, depth + 1);
      return;
    }
    if (typeof node !== "object") return;

    // Wrapper around one raw lap: { telemetry: <lap> }
    if (
      !isLapLike(node) &&
      node.telemetry &&
      !Array.isArray(node.telemetry) &&
      typeof node.telemetry === "object" &&
      isLapLike(node.telemetry)
    ) {
      if (seen.has(node.telemetry)) return;
      seen.add(node.telemetry);
      out.push({ lap: node.telemetry, ctx: extendCtx(ctx, node) });
      return;
    }

    if (isLapLike(node)) {
      if (seen.has(node)) return;
      seen.add(node);
      out.push({ lap: node, ctx });
      return;
    }

    let next = extendCtx(ctx, node);
    if (node.session && typeof node.session === "object" && !Array.isArray(node.session)) {
      next = extendCtx(next, node.session);
      // Some files put laps inside the nested session object instead of next to it.
      if (node.session.laps !== undefined || node.session.drivers !== undefined || node.session.sessions !== undefined) {
        visit(node.session, next, depth + 1);
      }
    }

    if (node.laps !== undefined) {
      if (Array.isArray(node.laps)) {
        for (const item of node.laps) visit(item, next, depth + 1);
      } else if (node.laps && typeof node.laps === "object") {
        for (const [key, value] of Object.entries(node.laps)) {
          visitGroup(key, value, next, depth + 1);
        }
      }
    }

    if (node.drivers !== undefined) {
      if (Array.isArray(node.drivers)) {
        for (const item of node.drivers) visit(item, next, depth + 1);
      } else if (node.drivers && typeof node.drivers === "object") {
        for (const [key, value] of Object.entries(node.drivers)) {
          visitGroup(key, value, next, depth + 1);
        }
      }
    }

    if (node.sessions !== undefined) {
      if (Array.isArray(node.sessions)) {
        for (const item of node.sessions) visit(item, next, depth + 1);
      } else if (node.sessions && typeof node.sessions === "object") {
        for (const [key, value] of Object.entries(node.sessions)) {
          visitGroup(key, value, next, depth + 1);
        }
      }
    }
  };

  visit(json, {}, 0);
  return out;
}

export function extractTelemetryLaps(json: any): ExtractedTelemetryFile {
  const found = collectLaps(json);
  const labelsByKey = new Map<string, string>();
  const laps: ExtractedTelemetryLap[] = [];

  for (const entry of found) {
    const lap = normalizeLap(entry.lap, entry.ctx);
    let key = driverKeyFrom(lap.driver);
    if (!key && entry.ctx.groupKey) {
      key = sanitizeDriverKey(`driver-${entry.ctx.groupKey}`);
    }
    const label =
      driverLabelFrom(lap.driver) ??
      nonEmptyString(entry.ctx.groupKey) ??
      null;

    if (key) {
      const existingLabel = labelsByKey.get(key);
      if (existingLabel != null && existingLabel !== (label ?? key)) {
        let n = 2;
        while (labelsByKey.has(`${key}-${n}`) && labelsByKey.get(`${key}-${n}`) !== (label ?? key)) {
          n++;
        }
        key = `${key}-${n}`;
      }
      labelsByKey.set(key, label ?? key);
    }

    laps.push({
      lap,
      lapNum: lap.lapNum,
      lapTime: typeof lap.lapTime === "number" ? lap.lapTime : undefined,
      driverKey: key,
      driverLabel: label,
    });
  }

  const distinctKeys = new Set(laps.map((l) => l.driverKey).filter(Boolean));
  const distinctLabels = new Set(laps.map((l) => l.driverLabel).filter(Boolean));
  return {
    laps,
    multiDriver: distinctKeys.size > 1 || distinctLabels.size > 1,
  };
}

// True only for the original single raw lap shape (or its { telemetry: lap }
// wrapper). Those keep the existing direct upload flow; anything else goes
// through the per-lap importer.
export function getSingleRawLap(json: any): any | null {
  if (
    json &&
    typeof json === "object" &&
    !Array.isArray(json) &&
    typeof json.lapNum === "number" &&
    Array.isArray(json.telemetry)
  ) {
    return json;
  }
  const inner = json?.telemetry;
  if (
    inner &&
    typeof inner === "object" &&
    !Array.isArray(inner) &&
    typeof inner.lapNum === "number" &&
    Array.isArray(inner.telemetry)
  ) {
    return inner;
  }
  return null;
}
