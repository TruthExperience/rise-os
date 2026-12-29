// src/lib/pitboss/setup-engine-telemetry-insights.ts
//
// Pure logic that turns the stored telemetry summary for this track / car
// class / session (pitboss.get_telemetry_context — see
// setup-engine-telemetry.ts) into:
//
//   1. plain-English insights about the measured laps (pace, setups tried,
//      conditions, tyre surface temperature and wear per corner), and
//   2. small deterministic setup changes where the measured tyre data points
//      at one.
//
// The only change this layer makes is on tyre pressures, for a left / right
// temperature split on one axle measured in the driver's OWN uploaded laps.
// The hotter tyre is working harder: raising its pressure shrinks the contact
// patch and limits heat, while lowering the cooler corner's pressure buys it
// grip and heat (the same directions as SETUP_PARAM_EFFECTS in
// setup-labels.ts). Left / right gaps also come from the circuit's corner
// direction, so a split below MIN_TEMP_SPLIT_C is left alone and the move is
// sized to a fraction of the pressure range (about one or two slider steps).
// Community ("pool") uploads produce insights only — they are not the
// driver's own car data, so they never move the setup.
//
// The arrays arrive in F1 UDP order [RL, RR, FL, FR] (see lib/telemetry.ts).

import {
  clamp,
  resolveBounds,
  type DeltaAdjustment,
  type ParamRange,
  type TrackOverride,
} from "./setup-engine";
import { setupParamLabel } from "./setup-labels";

export interface TelemetrySummaryInput {
  available?: boolean;
  scope?: "driver" | "pool" | "none";
  laps_used?: number;
  best_lap_s?: number;
  avg_lap_s?: number;
  // [RL, RR, FL, FR]
  avg_tyre_surface_temp_c?: number[];
  avg_tyre_wear_delta_pct?: number[];
  distinct_setups_tried?: number;
  conditions?: { avg_track_temp_c?: number | null; avg_air_temp_c?: number | null };
}

export interface TelemetryInsightResult {
  insights: string[];
  adjustments: DeltaAdjustment[];
}

// A left / right temperature gap below this is normal noise (and track
// direction); 20 °C is where the pressure move reaches its full size.
const MIN_TEMP_SPLIT_C = 5;
const TEMP_SPLIT_CEILING_C = 20;
// Share of the pressure range moved at a 20 °C split. On the 7 psi F1 range
// that is 0.2 psi, two 0.1 psi slider steps.
const MAX_PRESSURE_SPLIT_FRACTION = 0.03;

const CORNER_NAMES = ["RL", "RR", "FL", "FR"] as const;

const AXLES = [
  {
    name: "Front",
    leftIndex: 2,
    rightIndex: 3,
    leftKey: "front_left_tyre_pressure",
    rightKey: "front_right_tyre_pressure",
  },
  {
    name: "Rear",
    leftIndex: 0,
    rightIndex: 1,
    leftKey: "rear_left_tyre_pressure",
    rightKey: "rear_right_tyre_pressure",
  },
] as const;

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function fourNumbers(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.length !== 4) return null;
  const out = value.map(finiteNumber);
  return out.every((v): v is number => v !== null) ? out : null;
}

function formatLapTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  if (minutes === 0) return `${rest.toFixed(3)} s`;
  return `${minutes}:${rest.toFixed(3).padStart(6, "0")}`;
}

export function deriveTelemetryInsights(params: {
  context: TelemetrySummaryInput | null | undefined;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
}): TelemetryInsightResult {
  const { context, paramRanges, overrides } = params;
  const insights: string[] = [];
  const adjustments: DeltaAdjustment[] = [];

  if (!context || context.available !== true || context.scope === "none") {
    return { insights, adjustments };
  }

  const own = context.scope === "driver";
  const whose = own ? "your uploaded laps" : "community uploads at this track";
  const laps = finiteNumber(context.laps_used);
  const best = finiteNumber(context.best_lap_s);
  const avg = finiteNumber(context.avg_lap_s);

  if (laps !== null && laps > 0) {
    const times =
      best !== null
        ? `; best ${formatLapTime(best)}${avg !== null && avg > 0 ? `, average ${formatLapTime(avg)}` : ""}`
        : "";
    insights.push(`Telemetry from ${laps} valid lap${laps === 1 ? "" : "s"} (${whose}${times}).`);
  }

  const tried = finiteNumber(context.distinct_setups_tried);
  if (tried !== null && tried > 0) {
    insights.push(
      tried === 1
        ? "Only one setup was uploaded for these laps, so there are no other setups to compare it with."
        : `${tried} different setups were tried across those laps.`
    );
  }

  const trackTemp = finiteNumber(context.conditions?.avg_track_temp_c);
  const airTemp = finiteNumber(context.conditions?.avg_air_temp_c);
  if (trackTemp !== null || airTemp !== null) {
    const parts: string[] = [];
    if (trackTemp !== null) parts.push(`track ${trackTemp.toFixed(1)} °C`);
    if (airTemp !== null) parts.push(`air ${airTemp.toFixed(1)} °C`);
    insights.push(`Conditions in those laps: ${parts.join(", ")}.`);
  }

  const surface = fourNumbers(context.avg_tyre_surface_temp_c);
  if (surface) {
    insights.push(
      `Average tyre surface temperature: ${CORNER_NAMES.map(
        (name, i) => `${name} ${surface[i].toFixed(1)} °C`
      ).join(", ")}.`
    );
  }

  const wear = fourNumbers(context.avg_tyre_wear_delta_pct);
  if (wear) {
    insights.push(
      `Average tyre wear over each lap: ${CORNER_NAMES.map(
        (name, i) => `${name} ${wear[i].toFixed(2)}%`
      ).join(", ")}.`
    );
  }

  // Only the driver's own car data moves the setup, and only for a clear
  // left / right temperature split on an axle.
  if (own && surface) {
    const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
    const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));

    for (const axle of AXLES) {
      const leftTemp = surface[axle.leftIndex];
      const rightTemp = surface[axle.rightIndex];
      const diff = leftTemp - rightTemp;
      if (Math.abs(diff) < MIN_TEMP_SPLIT_C) continue;

      const leftHot = diff > 0;
      const hotKey = leftHot ? axle.leftKey : axle.rightKey;
      const coolKey = leftHot ? axle.rightKey : axle.leftKey;
      const normalised = clamp(Math.abs(diff) / TEMP_SPLIT_CEILING_C, 0, 1);
      const sides = `left ${leftTemp.toFixed(1)} °C vs right ${rightTemp.toFixed(1)} °C`;

      for (const [key, sign] of [
        [hotKey, 1],
        [coolKey, -1],
      ] as const) {
        const range = rangeByKey.get(key);
        if (!range) continue;
        const { min, max } = resolveBounds(range, overrideByKey.get(key));
        const delta = sign * (max - min) * MAX_PRESSURE_SPLIT_FRACTION * normalised;
        // A move smaller than half a slider step cannot change the value.
        if (Math.abs(delta) < range.step / 2) continue;
        adjustments.push({
          param_key: key,
          delta,
          reason:
            `${axle.name} tyre temperatures over ${whose}: ${sides}; ` +
            (sign > 0
              ? `raise ${setupParamLabel(key)} on the hotter tyre to shrink its contact patch and limit heat`
              : `lower ${setupParamLabel(key)} on the cooler tyre for more grip and heat`),
        });
      }
    }
  }

  return { insights, adjustments };
}
