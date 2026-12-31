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
  BALANCE_EFFECT_CANDIDATES,
  MAX_CORRECTION_MOVES,
  MAX_TELEMETRY_INSIGHT_DELTA_FRACTION,
  clamp,
  isProtectedBackgroundParam,
  paramCanMove,
  resolveBounds,
  type BalanceEffect,
  type DeltaAdjustment,
  type ParamRange,
  type TrackOverride,
} from "./setup-engine";
import { setupParamLabel } from "./setup-labels";
import type { CornerDrivingSummary } from "./setup-engine-telemetry";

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
  /**
   * One-line balance read from the driver's analysed corners. Null when there
   * is no corner data for this driver at this track.
   */
  balanceDiagnosis: string | null;
  /**
   * Setup changes the corner data points at, in slider steps. The route turns
   * these into test-plan steps (from -> to) so the driver knows what to try
   * on the next run.
   */
  cornerMoves: { param_key: string; delta: number; reason: string }[];
}

// How many slider steps the corner signal is worth at full strength. Small on
// purpose: this is a test plan, not a replacement for the blend.
const MAX_CORNER_MOVE_STEPS = 4;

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
  driving?: CornerDrivingSummary | null;
  /**
   * Number of distinct telemetry setups the engine ranked for this bucket.
   * When it is above the summary's own count (the driver's recent laps ran
   * one setup, but the pool has several), the "only one setup" line is wrong
   * and is left out — the ranking line explains the setups instead.
   */
  rankedSetupCount?: number;
  /**
   * Setup the correction moves start from (the generated values before this
   * layer). When given, a slider already at its limit is skipped so the next
   * parameter for the same balance effect takes its place.
   */
  currentSetup?: Record<string, number> | null;
}): TelemetryInsightResult {
  const { context, paramRanges, overrides, driving, rankedSetupCount, currentSetup } = params;
  const insights: string[] = [];
  const adjustments: DeltaAdjustment[] = [];
  const cornerMoves: { param_key: string; delta: number; reason: string }[] = [];
  let balanceDiagnosis: string | null = null;

  // Corner + compound signals come from the driver's own analysed laps, so
  // they apply even when the summary has no tyre arrays yet.
  const rangeByKeyForDriving = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKeyForDriving = new Map(overrides.map((o) => [o.param_key, o]));

  // Corner-driven test-plan moves: at most MAX_CORRECTION_MOVES. A slider
  // already at its limit (when currentSetup is known) is skipped so the next
  // parameter for the same effect takes its place.
  const pushCornerMove = (key: string, sign: number, steps: number, reason: string): boolean => {
    if (cornerMoves.length >= MAX_CORRECTION_MOVES) return false;
    if (cornerMoves.some((m) => m.param_key === key)) return false;
    const range = rangeByKeyForDriving.get(key);
    if (!range || range.step <= 0 || steps < 1) return false;
    const delta = sign * steps * range.step;
    if (currentSetup) {
      const canMove = paramCanMove({
        currentValue: currentSetup[key],
        range,
        override: overrideByKeyForDriving.get(key) ?? null,
        delta,
        maxDeltaFraction: MAX_TELEMETRY_INSIGHT_DELTA_FRACTION,
      });
      if (!canMove) return false;
    }
    cornerMoves.push({ param_key: key, delta, reason });
    return true;
  };

  // Walk the ordered fixes for one balance effect: the first usable ones are
  // taken; a value at its limit is named in the reason of the substitute.
  const addEffectCornerMoves = (effect: BalanceEffect, label: string) => {
    const atLimit: string[] = [];
    for (const candidate of BALANCE_EFFECT_CANDIDATES[effect]) {
      if (cornerMoves.length >= MAX_CORRECTION_MOVES) break;
      // Corner balance moves never touch the protected sliders (brake
      // pressure, camber, toe, tyre pressures): only a direct complaint or the
      // measured tyre-split signal below may move them.
      if (isProtectedBackgroundParam(candidate.param_key)) continue;
      const steps = Math.round(MAX_CORNER_MOVE_STEPS * clamp(candidate.strength, 0, 1));
      const reason =
        atLimit.length > 0
          ? `${label}: ${atLimit.join(", ")} at its limit, so ${candidate.reason}`
          : `${label}: ${candidate.reason}`;
      if (pushCornerMove(candidate.param_key, candidate.sign, steps, reason)) continue;
      const range = rangeByKeyForDriving.get(candidate.param_key);
      const alreadyChosen = cornerMoves.some((m) => m.param_key === candidate.param_key);
      const blockedByLimit =
        !alreadyChosen &&
        range !== undefined &&
        currentSetup != null &&
        !paramCanMove({
          currentValue: currentSetup[candidate.param_key],
          range,
          override: overrideByKeyForDriving.get(candidate.param_key) ?? null,
          delta: candidate.sign * steps * range.step,
          maxDeltaFraction: MAX_TELEMETRY_INSIGHT_DELTA_FRACTION,
        });
      if (blockedByLimit) atLimit.push(setupParamLabel(candidate.param_key));
    }
  };

  if (driving && driving.corners.length > 0) {
    const slowest = [...driving.corners].sort((a, b) => a.avg_min_speed - b.avg_min_speed).slice(0, 3);
    if (slowest.length > 0) {
      insights.push(
        `Slowest corners in your analysed laps: ${slowest
          .map((c) => `T${c.corner_id + 1} (${c.avg_min_speed.toFixed(0)} km/h average minimum)`)
          .join(", ")}.`
      );
    }
    if (driving.balance === "understeer") {
      balanceDiagnosis =
        `Your telemetry points to understeer: ${driving.understeer_corners} corners had no trail braking and a brake point that moves around. ` +
        `The setup moves a little front grip forward to help the car turn in.`;
    } else if (driving.balance === "oversteer") {
      balanceDiagnosis =
        `Your telemetry points to oversteer: ${driving.oversteer_corners} corners needed heavy trail braking with a brake point that moves around. ` +
        `The setup adds a little rear stability.`;
    } else if (driving.balance === "neutral") {
      balanceDiagnosis = `Your telemetry looks balanced across ${driving.corners.length} corners.`;
    }
    if (driving.balance === "understeer") {
      addEffectCornerMoves("front_grip", "Understeer in your telemetry");
    } else if (driving.balance === "oversteer") {
      addEffectCornerMoves("rear_grip", "Oversteer in your telemetry");
    }
    if (driving.compound) {
      const { name, wear_level } = driving.compound;
      if (wear_level === "soft") {
        insights.push(
          `Your fastest lap ran on ${name} (a soft compound). Soft tyres give more grip, so this setup leans toward qualifying pace. ` +
          `For a race, soften the wish for grip: more rear wing and lower tyre pressures to protect the tyres.`
        );
        pushCornerMove(
          "rear_wing_aero",
          1,
          Math.round(MAX_CORNER_MOVE_STEPS * 0.25),
          "Soft tyre compound: a little more rear wing protects the tyres over a stint"
        );
      } else if (wear_level === "hard") {
        insights.push(
          `Your fastest lap ran on ${name} (a hard compound). Hard tyres need heat to work, so this setup leans toward race pace.`
        );
      } else if (wear_level === "medium") {
        insights.push(`Your fastest lap ran on ${name} (a medium compound).`);
      }
    }
  }

  if (!context || context.available !== true || context.scope === "none") {
    return { insights, adjustments, balanceDiagnosis, cornerMoves };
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
    if (tried === 1) {
      // Only say there is one setup when the generator did not rank several
      // from the wider pool; otherwise the two lines contradict each other.
      if (!rankedSetupCount || rankedSetupCount <= 1) {
        insights.push(
          "Only one setup was uploaded for these laps, so there are no other setups to compare it with."
        );
      }
    } else {
      insights.push(`${tried} different setups were tried across those laps.`);
    }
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

  return { insights, adjustments, balanceDiagnosis, cornerMoves };
}
