// Shared car class detection for telemetry uploads.
//
// The page uses this to pre-fill the dropdown, and the ingest route uses it
// again on the server so a stale or wrong dropdown choice cannot file a lap
// under the wrong class.
//
// Signals:
//   - lap.formula: an explicit formula and season string from the capture
//     tool (e.g. "f1_2026"). F1 laps map straight to F1_2023..F1_2026.
//   - tyres.tyreCompound: F2 compounds start with "f2" (e.g. "f2SuperSoft").
//   - team.name: F2 team names carry the season year (e.g. "Prema Racing
//     2024").
//   - game is NOT used: the same game reports different values in different
//     captures (see telemetry-ingest route notes).
//
// When the payload has no clear signal (older captures with no formula, or
// an unknown season), the caller's current/fallback class is kept. A payload
// without F2 tyres is treated as F1, so a fallback left on an F2 class does
// not hold an F1 lap.

const F1_CLASS_CODES = new Set(["F1_2023", "F1_2024", "F1_2025", "F1_2026"]);
const DEFAULT_F1_CLASS_CODE = "F1_2025";

function f2ClassForYear(year: string | undefined, fallback: string): string {
  if (year === "2023") {
    return fallback === "F2_2023_F123" ? "F2_2023_F123" : "F2_2023_F124";
  }
  if (year === "2024") {
    return fallback === "F2_2024_F124" ? "F2_2024_F124" : "F2_2024_F125";
  }
  if (year === "2025") return "F2_2025";
  if (year === "2026") return "F2_2026";
  return fallback.startsWith("F2_") ? fallback : "F2_2026";
}

export function inferCarClassCode(lap: any, fallback: string): string {
  const formula = typeof lap?.formula === "string" ? lap.formula.trim().toLowerCase() : "";
  const formulaMatch = formula.match(/^f([1-4])[_-]?(20\d{2})$/);
  if (formulaMatch) {
    const category = `f${formulaMatch[1]}`;
    const year = formulaMatch[2];
    if (category === "f1") {
      const code = `F1_${year}`;
      if (F1_CLASS_CODES.has(code)) return code;
    } else if (category === "f2") {
      return f2ClassForYear(year, fallback);
    }
  }

  const tyreCompound = String(lap?.tyres?.tyreCompound ?? "");
  const teamName = String(lap?.team?.name ?? "");

  if (tyreCompound.toLowerCase().startsWith("f2")) {
    const yearMatch = teamName.match(/\b(20\d{2})\b/);
    return f2ClassForYear(yearMatch?.[1], fallback);
  }

  // Not F2: it is an F1 car, but without a formula season we cannot tell
  // which season from the payload. Keep an already-selected F1 class.
  return fallback.startsWith("F1_") ? fallback : DEFAULT_F1_CLASS_CODE;
}
