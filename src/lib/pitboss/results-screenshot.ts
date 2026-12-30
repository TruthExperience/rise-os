// results-screenshot.ts — pure helpers for reading race results from a picture.
// The vision call and database reads live in
// src/app/api/pitboss/results/screenshot/route.ts; this file holds the prompt,
// the answer parser and the points math so the API and the browser agree.
// Keep it free of server imports: the results page imports it too.

export type ScreenshotSession = "race" | "qualifying" | "sprint";

export interface ScreenshotDriver {
  code: string;
  id: string;
  name: string;
  tokens: string[];
}

export interface ScreenshotFill {
  driver_id: string;
  driver_name: string;
  /** The name exactly as the picture showed it. */
  name: string;
  position: number | null;
  dnf: boolean;
  fastest_lap: boolean;
}

export interface ScreenshotUnmatched {
  name: string;
  position: number | null;
}

export type ScreenshotParseResult =
  | {
      ok: true;
      session: ScreenshotSession;
      fills: ScreenshotFill[];
      unmatched: ScreenshotUnmatched[];
    }
  | { ok: false; error: string };

export interface PointsTableData {
  positions: Record<string, { points: number; sprint: number }>;
  fastest_lap_bonus: number;
  cleanest_driver_bonus: number;
  pole_bonus: number;
}

export interface ResultFields {
  qualifying_position: number | null;
  finish_position: number | null;
  dnf: boolean;
  fastest_lap: boolean;
  cleanest_driver: boolean;
  points_earned: number;
  sprint_qualifying_position: number | null;
  sprint_finish_position: number | null;
  sprint_dnf: boolean;
  sprint_fastest_lap: boolean;
  sprint_points_earned: number;
}

/** The prompt the vision model reads with the screenshot. */
export function buildScreenshotPrompt(drivers: ScreenshotDriver[]): string {
  const list = drivers.map((d) => {
    const others = d.tokens.filter(Boolean);
    return `- ${d.code}: ${d.name}${others.length ? ` (other names: ${others.join(", ")})` : ""}`;
  });
  return [
    "This is a screenshot of a results screen in a Formula 1 racing game.",
    "Read the classification shown and tell me the session type.",
    "Answer with JSON only, no prose:",
    '{"session":"race","rows":[{"driver":"D1","name":"Name on screen","position":1,"dnf":false,"fastest_lap":false}]}',
    "",
    "Rules:",
    '- session is "qualifying" for a qualifying session, "sprint" for a sprint race result, and "race" for the main race result.',
    "- driver is the code from the driver list below (D1, D2, ...) that matches the name on screen. Use null when no listed driver matches.",
    "- name is the driver name exactly as shown on the screen.",
    "- position is the position number shown for the driver. Use null when the screen shows no position (for example a retirement with no classification).",
    "- dnf is true when the screen marks the driver DNF, DNS, DSQ or retired.",
    "- fastest_lap is true only when the screen marks that driver's fastest lap.",
    "- Never guess a driver, position, or flag that the picture does not show.",
    "- List every driver shown on the screen, in the order shown.",
    "",
    "Drivers:",
    ...list,
  ].join("\n");
}

function extractJson(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

function normalizeSession(value: unknown): ScreenshotSession {
  const s = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (s === "qualifying" || s === "quali" || s === "grid") return "qualifying";
  if (s.startsWith("sprint")) return "sprint";
  return "race";
}

function wholePosition(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Turns the model's JSON answer into matched drivers, using the same codes the prompt listed. */
export function parseScreenshotAnswer(raw: string, drivers: ScreenshotDriver[]): ScreenshotParseResult {
  const parsed = extractJson(raw);
  if (!parsed || typeof parsed !== "object") {
    return {
      ok: false,
      error: "The picture did not give a readable result. Try a tighter crop of the results screen.",
    };
  }
  const data = parsed as Record<string, unknown>;
  const session = normalizeSession(data.session);
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const byCode = new Map(drivers.map((d) => [d.code.toUpperCase(), d]));
  const seen = new Set<string>();
  const fills: ScreenshotFill[] = [];
  const unmatched: ScreenshotUnmatched[] = [];

  for (const item of rows) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const code = typeof row.driver === "string" ? row.driver.trim().toUpperCase() : "";
    const name = typeof row.name === "string" ? row.name.trim() : "";
    const position = wholePosition(row.position);
    const dnf = row.dnf === true;
    const fastestLap = row.fastest_lap === true;
    const driver = code ? byCode.get(code) : undefined;

    if (driver) {
      if (seen.has(driver.id)) continue;
      seen.add(driver.id);
      fills.push({
        driver_id: driver.id,
        driver_name: driver.name,
        name: name || driver.name,
        position,
        dnf,
        fastest_lap: fastestLap,
      });
    } else if (name) {
      unmatched.push({ name, position });
    }
  }

  if (fills.length === 0 && unmatched.length === 0) {
    return {
      ok: false,
      error: "The picture did not show any drivers I could read. Try a tighter crop of the results screen.",
    };
  }
  return { ok: true, session, fills, unmatched };
}

export function racePointsFor(
  finish: number | null,
  dnf: boolean,
  fastestLap: boolean,
  pole: boolean,
  table: PointsTableData,
  cleanestDriver = false
): number {
  if (dnf || finish == null) return 0;
  const row = table.positions[String(finish)];
  let points = row?.points ?? 0;
  if (fastestLap) points += Number(table.fastest_lap_bonus ?? 0);
  if (cleanestDriver) points += Number(table.cleanest_driver_bonus ?? 0);
  if (pole) points += Number(table.pole_bonus ?? 0);
  return points;
}

export function sprintPointsFor(
  finish: number | null,
  dnf: boolean,
  table: PointsTableData
): number {
  if (dnf || finish == null) return 0;
  return table.positions[String(finish)]?.sprint ?? 0;
}

/**
 * Applies one matched driver's picture row to an editable result row.
 * A qualifying picture fills qualifying_position; a sprint picture fills the
 * sprint columns; a race picture fills finish_position, DNF and fastest lap.
 * Points are recomputed from the league table when the table has rows.
 */
export function applyScreenshotFill<T extends ResultFields>(
  row: T,
  fill: ScreenshotFill,
  session: ScreenshotSession,
  table: PointsTableData
): T {
  const hasTable = Object.keys(table.positions ?? {}).length > 0;

  if (session === "qualifying") {
    const qualifying = fill.position ?? row.qualifying_position;
    const next = { ...row, qualifying_position: qualifying };
    if (hasTable && next.finish_position != null && !next.dnf) {
      next.points_earned = racePointsFor(
        next.finish_position,
        false,
        next.fastest_lap,
        qualifying === 1,
        table,
        next.cleanest_driver
      );
    }
    return next as T;
  }

  if (session === "sprint") {
    const dnf = fill.dnf || fill.position == null;
    const finish = dnf ? null : fill.position;
    return {
      ...row,
      sprint_finish_position: finish,
      sprint_dnf: fill.dnf,
      sprint_fastest_lap: !dnf && fill.fastest_lap,
      sprint_points_earned: dnf
        ? 0
        : hasTable
          ? sprintPointsFor(finish, false, table)
          : row.sprint_points_earned,
    } as T;
  }

  const dnf = fill.dnf || fill.position == null;
  const finish = dnf ? null : fill.position;
  const fastestLap = !dnf && fill.fastest_lap;
  return {
    ...row,
    finish_position: finish,
    dnf,
    fastest_lap: fastestLap,
    points_earned: hasTable
      ? racePointsFor(finish, dnf, fastestLap, row.qualifying_position === 1, table, row.cleanest_driver)
      : dnf
        ? 0
        : row.points_earned,
  } as T;
}
