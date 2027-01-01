// File: src/lib/pitboss/fm-setup-engine.ts
//
// Pure logic for the F1 Manager setup solver. No Supabase calls in here —
// routes fetch pitboss.fm_setup_params ranges and pass them in, same
// convention as setup-engine.ts for the F1 25 generator.
//
// This is a from-scratch TypeScript port of the algorithm published at
// f1setup.it (iebb/F1Manager-Calc, MIT licensed) — reimplemented against
// pitboss's own schema and coding conventions rather than copied, but the
// coefficient matrices and breakpoint constants below are the actual game
// physics constants and must match the source exactly, not approximations.
//
// Core idea: five setup sliders (Front Angle, Rear Angle, Anti-Roll,
// Tyre Camber, Toe-Out) linearly combine into five performance biases
// (Oversteer, Braking, Cornering, Traction, Straights). Practice feedback
// on each bias ("optimal"/"great"/"good"/"bad") is a constraint, not a
// bound — every feedback point ever given is kept and re-validated against
// every candidate setup on each search. The search walks the full grid of
// ~1,000,000 valid setups, pruning branches whose running rule-break count
// already exceeds the best candidate found.

export type FmSetupParamKey =
  | "front_wing_angle"
  | "rear_wing_angle"
  | "anti_roll_bar"
  | "tyre_camber"
  | "toe_out";

export type FmBiasKey =
  | "oversteer"
  | "braking"
  | "cornering"
  | "traction"
  | "straights";

// "bad+"/"bad-" removed — they don't correspond to any real in-game
// feedback option (the game only exposes optimal/great/good/bad), so they
// were unreachable from actual play and only ever set by test data.
export type FmFeedbackValue = "optimal" | "great" | "good" | "bad" | "unknown";

export interface FmFeedbackPoint {
  value: number; // the computed bias (0-1) at the moment this feedback was given
  feedback: FmFeedbackValue;
}

export type FmFeedbackByBias = Record<FmBiasKey, FmFeedbackPoint[]>;

export interface FmParamRange {
  param_key: FmSetupParamKey;
  min_value: number;
  max_value: number;
  step: number;
}

// Fixed order both arrays are indexed by throughout this file — matches the
// source's index convention exactly, since the effect matrices below are
// only valid in this order.
export const FM_SETUP_PARAM_ORDER: FmSetupParamKey[] = [
  "front_wing_angle",
  "rear_wing_angle",
  "anti_roll_bar",
  "tyre_camber",
  "toe_out",
];

export const FM_BIAS_ORDER: FmBiasKey[] = [
  "oversteer",
  "braking",
  "cornering",
  "traction",
  "straights",
];

// ---------------------------------------------------------------------------
// Game physics constants — DO NOT approximate. Sourced from f1setup.it's
// consts/params.js (CarSetupParams / BiasParams). effect[i] within a setup
// param's row is that param's contribution to bias index i; effect[j] within
// a bias row is that bias's sensitivity to setup param index j. Both express
// the same 5x5 linear map, just transposed for convenience at each call site.
// ---------------------------------------------------------------------------

/** Each setup param's contribution to each of the 5 biases, in FM_BIAS_ORDER. */
const CAR_SETUP_EFFECT: Record<FmSetupParamKey, number[]> = {
  front_wing_angle: [99 / 32, -3 / 8, -3 / 2, 9 / 32, -115 / 64],
  rear_wing_angle: [-11 / 32, 1 / 24, 1 / 6, -1 / 32, -175 / 192],
  anti_roll_bar: [7 / 16, 1 / 4, 1, 37 / 16, 25 / 32],
  tyre_camber: [-53 / 16, 23 / 12, 23 / 3, 17 / 16, 415 / 96],
  toe_out: [-33 / 32, 163 / 24, 43 / 6, -3 / 32, 755 / 192],
};

/** Each bias's offset and its sensitivity to each of the 5 setup params, in FM_SETUP_PARAM_ORDER. */
const BIAS_PARAMS: Record<FmBiasKey, { offset: number; effect: number[] }> = {
  oversteer: { offset: 0.5, effect: [0.4, -0.4, -0.1, 0.1, 0] },
  braking: { offset: 0.45, effect: [-0.2, 0.2, 0.15, -0.25, 0.2] },
  cornering: { offset: 0.2, effect: [0.3, 0.25, -0.15, 0.25, -0.05] },
  traction: { offset: 0.25, effect: [-0.15, 0.25, 0.5, -0.1, 0] },
  straights: { offset: 1, effect: [-0.1, -0.9, 0, 0, 0] },
};

// Only Toe-Out (index 4) has a nonzero effect on Braking (1) and Cornering (2);
// Straights (4) only depends on Front+Rear Angle (0,1); Oversteer (0) and
// Traction (3) don't depend on Toe-Out at all. This is what makes the
// pruning schedule below valid — it is a direct consequence of the zeros
// in BIAS_PARAMS above, not an arbitrary ordering choice.

export const MAX_SETUP_CANDIDATES = 99;
export const EPS = 1e-6;
export const OPTIMAL_BREAKPOINT = 0.007;
export const GREAT_BREAKPOINT = 0.04 + EPS;
export const GOOD_BREAKPOINT = 0.1 + EPS;
const ERROR_CONST = 1e20;
const BIAS_ROUNDING = 56000;

// ---------------------------------------------------------------------------
// Normalization — ranges are data-driven (from pitboss.fm_setup_params),
// coefficients are not. A raw slider value must be converted to its
// normalized step-fraction (0-1) before any bias math, since the effect
// coefficients are calibrated against that normalized space, not physical
// units.
// ---------------------------------------------------------------------------

function stepsFor(range: FmParamRange): number {
  return Math.round((range.max_value - range.min_value) / range.step);
}

export function rawToStepIndex(raw: number, range: FmParamRange): number {
  const steps = stepsFor(range);
  const idx = Math.round((raw - range.min_value) / range.step);
  return Math.min(steps, Math.max(0, idx));
}

export function stepIndexToRaw(stepIndex: number, range: FmParamRange): number {
  return range.min_value + stepIndex * range.step;
}

export function rawToNormalized(raw: number, range: FmParamRange): number {
  const steps = stepsFor(range);
  if (steps === 0) return 0;
  return rawToStepIndex(raw, range) / steps;
}

export function normalizedToRaw(v: number, range: FmParamRange): number {
  const steps = stepsFor(range);
  const stepIndex = Math.round(v * steps);
  return stepIndexToRaw(stepIndex, range);
}

function rangesByKey(ranges: FmParamRange[]): Record<FmSetupParamKey, FmParamRange> {
  const map = {} as Record<FmSetupParamKey, FmParamRange>;
  for (const r of ranges) map[r.param_key] = r;
  return map;
}

// ---------------------------------------------------------------------------
// setupToBias — the core linear transform, in normalized (0-1) space.
// ---------------------------------------------------------------------------

export function setupToBias(
  normalizedSetup: number[], // ordered per FM_SETUP_PARAM_ORDER
): number[] {
  // ordered per FM_BIAS_ORDER
  return FM_BIAS_ORDER.map((biasKey) => {
    const { offset, effect } = BIAS_PARAMS[biasKey];
    const raw = normalizedSetup.reduce((sum, v, i) => sum + v * effect[i], offset);
    return Math.round(raw * BIAS_ROUNDING) / BIAS_ROUNDING;
  });
}

/** Neutral anchor bias (each bias's base offset, no setup applied yet) — used when a driver has no prior setup to anchor the search's tie-breaking distance against. */
export function neutralAnchorBias(): number[] {
  return FM_BIAS_ORDER.map((key) => BIAS_PARAMS[key].offset);
}

/** Convenience wrapper taking/returning keyed objects instead of ordered arrays. */
export function setupToBiasKeyed(
  rawSetup: Record<FmSetupParamKey, number>,
  ranges: FmParamRange[],
): Record<FmBiasKey, number> {
  const rbk = rangesByKey(ranges);
  const normalized = FM_SETUP_PARAM_ORDER.map((key) => rawToNormalized(rawSetup[key], rbk[key]));
  const biasArr = setupToBias(normalized);
  const out = {} as Record<FmBiasKey, number>;
  FM_BIAS_ORDER.forEach((key, i) => (out[key] = biasArr[i]));
  return out;
}

// ---------------------------------------------------------------------------
// validateFeedbackBreaks — score a candidate bias vector against every
// feedback point recorded so far. A feedback point "breaks" if the
// candidate's bias for that category falls outside the band its feedback
// claims. Short-circuits as soon as maxBreaks is exceeded.
// ---------------------------------------------------------------------------

/** True when a candidate bias value x falls outside the band one feedback point claims. */
function pointBreaks(x: number, fb: FmFeedbackPoint): boolean {
  if (fb.feedback === "unknown") return false;
  const dx = Math.abs(x - fb.value);
  const f = fb.feedback;
  return (
    (f === "bad" && dx < GOOD_BREAKPOINT) ||
    (f === "good" && (dx > GOOD_BREAKPOINT || dx < GREAT_BREAKPOINT)) ||
    (f === "great" && (dx > GREAT_BREAKPOINT || dx < OPTIMAL_BREAKPOINT)) ||
    (f === "optimal" && dx >= OPTIMAL_BREAKPOINT)
  );
}

export interface BrokenFeedbackPoint {
  bias: FmBiasKey;
  /** Bias value at the moment the feedback was given. */
  value: number;
  feedback: FmFeedbackValue;
}

/**
 * Every recorded feedback point the given bias vector violates. When the
 * search cannot reach zero rule breaks, this names the old ratings that
 * conflict with the answer, so the driver knows which one to reset.
 */
export function brokenFeedbackFor(
  biasVector: number[], // ordered per FM_BIAS_ORDER
  feedbackByBias: FmFeedbackByBias,
): BrokenFeedbackPoint[] {
  const out: BrokenFeedbackPoint[] = [];
  FM_BIAS_ORDER.forEach((biasKey, idx) => {
    const x = biasVector[idx];
    for (const fb of feedbackByBias[biasKey] ?? []) {
      if (pointBreaks(x, fb)) out.push({ bias: biasKey, value: fb.value, feedback: fb.feedback });
    }
  });
  return out;
}

export function validateFeedbackBreaks(
  biasVector: number[], // ordered per FM_BIAS_ORDER
  feedbackByBias: FmFeedbackByBias,
  maxBreaks: number,
  validateIndices: number[] = [0, 1, 2, 3, 4],
): number {
  let ruleBreaks = 0;
  for (const idx of validateIndices) {
    const x = biasVector[idx];
    const biasKey = FM_BIAS_ORDER[idx];
    for (const fb of feedbackByBias[biasKey] ?? []) {
      if (pointBreaks(x, fb)) {
        ruleBreaks += 1;
        if (ruleBreaks > maxBreaks) return ruleBreaks;
      }
    }
  }
  return ruleBreaks;
}

// ---------------------------------------------------------------------------
// nearestSetup — the branch-and-bound search over the full setup grid.
// Pruning schedule (fixed by the zeros in BIAS_PARAMS, see note above):
//   after Front+Rear Angle  -> Straights (idx 4) fully determined
//   after Anti-Roll+Camber  -> Oversteer (0) + Traction (3) fully determined
//   after Toe-Out           -> Braking (1) + Cornering (2) fully determined
// ---------------------------------------------------------------------------

export interface NearestSetupCandidate {
  /** Raw physical values, ordered per FM_SETUP_PARAM_ORDER. */
  setup: number[];
  diff: number;
}

export interface NearestSetupResult {
  best: number[] | null; // raw physical values, ordered per FM_SETUP_PARAM_ORDER
  possibleSetups: number;
  lowestRuleBreak: number;
  candidates: NearestSetupCandidate[]; // top MAX_SETUP_CANDIDATES, sorted by diff
  /** Feedback points the returned best setup still violates (empty when fully consistent). */
  brokenFeedback: BrokenFeedbackPoint[];
}

export function nearestSetup(params: {
  ranges: FmParamRange[];
  feedbackByBias: FmFeedbackByBias;
  /** Anchor bias vector (ordered per FM_BIAS_ORDER) to rank tied candidates against — typically the driver's current setup's computed bias. */
  anchorBias: number[];
  /**
   * Anchor setup raw values (ordered per FM_SETUP_PARAM_ORDER). When given,
   * fewer slider steps from this setup rank first among setups with the same
   * rule-break count, with bias distance only as the tie-break — so the car
   * changes as little as the feedback allows.
   */
  anchorSetup?: number[] | null;
}): NearestSetupResult {
  const { feedbackByBias, anchorBias } = params;
  const rbk = rangesByKey(params.ranges);
  const rangesOrdered = FM_SETUP_PARAM_ORDER.map((key) => rbk[key]);
  const stepsOrdered = rangesOrdered.map(stepsFor);
  const anchorNormalized =
    params.anchorSetup && params.anchorSetup.length >= FM_SETUP_PARAM_ORDER.length
      ? FM_SETUP_PARAM_ORDER.map((_key, j) => rawToNormalized(params.anchorSetup![j], rangesOrdered[j]))
      : null;

  let nearestResult: number[] | null = null;
  // Bias vector of the current nearest candidate, kept so the broken
  // feedback points can be named once the search ends.
  let nearestBias: number[] | null = null;
  let nearestDiff = ERROR_CONST;
  // FIX: this used to start at a fixed 15. That value doubles as both the
  // pruning threshold and the "no result at all" ceiling — once accumulated
  // feedback across enough iterations pushed the *true* minimum achievable
  // rule-break count above 15 (very possible after ~10+ iterations with
  // several bias points each), `ruleBreaks <= lowestRuleBreak` was never
  // true for any candidate in the entire grid, so `nearestResult` (and thus
  // `best_setup` in the API response) stayed null forever — with no error,
  // just silently nothing to show. The search always has at least one
  // candidate (the grid is never empty), so starting from an unbounded
  // sentinel guarantees the very first candidate populates a result, and
  // normal branch-and-bound pruning still kicks in immediately afterward as
  // this gets refined downward.
  let lowestRuleBreak = Number.POSITIVE_INFINITY;
  let possibleSetups = 0;
  let candidateList: NearestSetupCandidate[] = [];

  const si = [0, 0, 0, 0, 0];
  const v = [0, 0, 0, 0, 0];
  const bias = FM_BIAS_ORDER.map((key) => BIAS_PARAMS[key].offset);

  // IMPORTANT: this must be the forward (setup -> bias) matrix, i.e.
  // BIAS_PARAMS[bias].effect[setupParam] — the same coefficients setupToBias
  // uses — NOT CAR_SETUP_EFFECT, which is a separately-precomputed inverse
  // (bias -> setup) matrix meant only for a closed-form biasToSetup, and is
  // numerically wrong to use here. effectOrdered[j][i] = bias i's
  // sensitivity to setup param j, transposed from BIAS_PARAMS for this
  // loop's per-setup-param-level access pattern.
  const effectOrdered: number[][] = FM_SETUP_PARAM_ORDER.map((_key, j) =>
    FM_BIAS_ORDER.map((biasKey) => BIAS_PARAMS[biasKey].effect[j]),
  );

  for (si[0] = 0; si[0] <= stepsOrdered[0]; si[0]++) {
    v[0] = si[0] / stepsOrdered[0];
    for (let i = 0; i < 5; i++) bias[i] += effectOrdered[0][i] * v[0];

    for (si[1] = 0; si[1] <= stepsOrdered[1]; si[1]++) {
      v[1] = si[1] / stepsOrdered[1];
      for (let i = 0; i < 5; i++) bias[i] += effectOrdered[1][i] * v[1];

      // Straights (idx 4) is fully determined here.
      const breaks4 = validateFeedbackBreaks(bias, feedbackByBias, lowestRuleBreak, [4]);
      if (breaks4 <= lowestRuleBreak) {
        for (si[2] = 0; si[2] <= stepsOrdered[2]; si[2]++) {
          v[2] = si[2] / stepsOrdered[2];
          for (let i = 0; i < 5; i++) bias[i] += effectOrdered[2][i] * v[2];

          for (si[3] = 0; si[3] <= stepsOrdered[3]; si[3]++) {
            v[3] = si[3] / stepsOrdered[3];
            for (let i = 0; i < 5; i++) bias[i] += effectOrdered[3][i] * v[3];

            // Oversteer (0) + Traction (3) fully determined here.
            const breaks03 = validateFeedbackBreaks(
              bias,
              feedbackByBias,
              lowestRuleBreak - breaks4,
              [0, 3],
            );
            const partialBreaks = breaks4 + breaks03;
            if (partialBreaks <= lowestRuleBreak) {
              for (si[4] = 0; si[4] <= stepsOrdered[4]; si[4]++) {
                v[4] = si[4] / stepsOrdered[4];
                for (let i = 0; i < 5; i++) {
                  bias[i] += effectOrdered[4][i] * v[4];
                  bias[i] = Math.round(bias[i] * BIAS_ROUNDING) / BIAS_ROUNDING;
                }

                // Braking (1) + Cornering (2) fully determined here — the
                // only two biases with nonzero sensitivity to Toe-Out.
                const breaks12 = validateFeedbackBreaks(
                  bias,
                  feedbackByBias,
                  lowestRuleBreak - partialBreaks,
                  [1, 2],
                );
                const ruleBreaks = partialBreaks + breaks12;

                if (ruleBreaks <= lowestRuleBreak) {
                  if (ruleBreaks < lowestRuleBreak) {
                    lowestRuleBreak = ruleBreaks;
                    possibleSetups = 0;
                    nearestDiff = ERROR_CONST;
                    nearestResult = null;
                    nearestBias = null;
                    candidateList = [];
                  }

                  const rawSetup = v.map((x, idx) => stepIndexToRaw(si[idx], rangesOrdered[idx]));
                  const biasDiff = bias.reduce(
                    (sum, x, idx) => sum + Math.min(Math.abs(x - anchorBias[idx]), 0.2) * 100,
                    0,
                  );
                  // Slider distance from the anchor setup dominates when the
                  // anchor is known; bias distance stays as the tie-break.
                  const sliderDiff = anchorNormalized
                    ? anchorNormalized.reduce((sum, a, j) => sum + Math.abs(v[j] - a), 0) * 1000
                    : 0;
                  const diff = sliderDiff + biasDiff;

                  if (diff < nearestDiff) {
                    nearestDiff = diff;
                    nearestResult = rawSetup;
                    nearestBias = [...bias];
                  }
                  possibleSetups++;

                  if (
                    candidateList.length < MAX_SETUP_CANDIDATES ||
                    diff < candidateList[MAX_SETUP_CANDIDATES - 1].diff
                  ) {
                    candidateList.push({ setup: rawSetup, diff });
                    candidateList = candidateList
                      .sort((a, b) => a.diff - b.diff)
                      .slice(0, MAX_SETUP_CANDIDATES);
                  }
                }

                for (let i = 0; i < 5; i++) bias[i] -= effectOrdered[4][i] * v[4];
              }
            }
            for (let i = 0; i < 5; i++) bias[i] -= effectOrdered[3][i] * v[3];
          }
          for (let i = 0; i < 5; i++) bias[i] -= effectOrdered[2][i] * v[2];
        }
      }
      for (let i = 0; i < 5; i++) bias[i] -= effectOrdered[1][i] * v[1];
    }
    for (let i = 0; i < 5; i++) bias[i] -= effectOrdered[0][i] * v[0];
  }

  return {
    best: nearestResult,
    possibleSetups,
    lowestRuleBreak,
    candidates: candidateList.sort((a, b) => a.diff - b.diff).slice(0, MAX_SETUP_CANDIDATES),
    brokenFeedback: nearestBias ? brokenFeedbackFor(nearestBias, feedbackByBias) : [],
  };
}

// ---------------------------------------------------------------------------
// optimalRanges — per-bias indicator of which positions are still consistent
// with all recorded feedback for that bias alone. Cheap UI hint (e.g. a
// shaded band on a slider) distinct from the full 5-param joint search above.
// ---------------------------------------------------------------------------

type Interval = [number, number];

function clampSet(intervals: Interval[]): Interval[] {
  return intervals
    .map(([a, b]): Interval => [Math.max(0, a), Math.min(1, b)])
    .filter(([a, b]) => b - a > 1e-9);
}

function allowedIntervalsFor(fb: FmFeedbackPoint): Interval[] {
  const v = fb.value;
  const O = OPTIMAL_BREAKPOINT;
  const G = GREAT_BREAKPOINT;
  const D = GOOD_BREAKPOINT;
  switch (fb.feedback) {
    case "optimal":
      return clampSet([[v - O, v + O]]);
    case "great":
      return clampSet([
        [v - G, v - O],
        [v + O, v + G],
      ]);
    case "good":
      return clampSet([
        [v - D, v - G],
        [v + G, v + D],
      ]);
    case "bad":
      return clampSet([
        [0, v - D],
        [v + D, 1],
      ]);
    default:
      return [[0, 1]];
  }
}

function mergeSet(intervals: Interval[]): Interval[] {
  if (intervals.length <= 1) return intervals;
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: Interval[] = [[...sorted[0]] as Interval];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    if (sorted[i][0] <= last[1] + 1e-9) last[1] = Math.max(last[1], sorted[i][1]);
    else merged.push([...sorted[i]] as Interval);
  }
  return merged;
}

function intersectSets(a: Interval[], b: Interval[]): Interval[] {
  const out: Interval[] = [];
  for (const [a0, a1] of a) {
    for (const [b0, b1] of b) {
      const lo = Math.max(a0, b0);
      const hi = Math.min(a1, b1);
      if (hi - lo > 1e-9) out.push([lo, hi]);
    }
  }
  return mergeSet(out);
}

/** Disjoint [lo,hi] ranges (in 0-1 bias space) consistent with every recorded feedback point for one bias. Empty array = contradictory feedback. */
export function optimalRanges(feedbackForBias: FmFeedbackPoint[]): Interval[] {
  let ranges: Interval[] = [[0, 1]];
  for (const fb of feedbackForBias ?? []) {
    if (!fb || fb.feedback === "unknown") continue;
    ranges = intersectSets(ranges, allowedIntervalsFor(fb));
    if (ranges.length === 0) break;
  }
  return ranges;
}

export interface NextFeedbackHint {
  bias: FmBiasKey;
  /** Combined width (0..1) of this bias's still-allowed interval(s); wider means more room for feedback to narrow the search. */
  uncertainty: number;
  /** True when this bias has no usable feedback yet. */
  unrated: boolean;
}

/**
 * Which bias feedback would narrow the search most: the first unrated bias
 * (its allowed band is still the whole 0-1 range), else the rated bias with
 * the widest remaining allowed band. Null when every bias is already pinned
 * to a single point or the feedback contradicts itself.
 */
export function nextFeedbackHint(feedbackByBias: FmFeedbackByBias): NextFeedbackHint | null {
  let best: NextFeedbackHint | null = null;
  for (const biasKey of FM_BIAS_ORDER) {
    const points = (feedbackByBias[biasKey] ?? []).filter((p) => p.feedback !== "unknown");
    const ranges = optimalRanges(feedbackByBias[biasKey] ?? []);
    const uncertainty = ranges.reduce((sum, [a, b]) => sum + (b - a), 0);
    if (!(uncertainty > 1e-6)) continue;
    const unrated = points.length === 0;
    if (
      !best ||
      (unrated && !best.unrated) ||
      (unrated === best.unrated && uncertainty > best.uncertainty)
    ) {
      best = { bias: biasKey, uncertainty, unrated };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Per-circuit starting preset — downforce lean
// ---------------------------------------------------------------------------
//
// pitboss.fm_circuits.downforce_lean ('low' | 'medium' | 'high') exists to
// nudge a computed starting preset toward more/less downforce instead of
// storing exact per-circuit values (see that column's own table comment).
// This is the setup a brand-new circuit starts from before any driver feedback
// exists: every slider sits at its own range midpoint, and the two wing angles
// shift by a fraction of their legal span for the circuit's lean. Nothing else
// is moved, so the first search only has the opinion it was actually given.
//
// Without this, a circuit with no feedback and no converged memory anchored to
// neutralAnchorBias() — identical numbers at every track in the calendar.
//
// Magnitude is deliberately small. The five verified dry setups in
// fm_setup_memory do not show a monotonic lean split (high lean averages 6.25°
// front wing, low lean 7.0° on a 0–10 slider), so the lean is a nudge in the
// direction the column is documented for, not a claim the data supports
// strongly; driver feedback owns the rest. A 15%-of-span shift was three times
// what those setups justify.

export type TrackDownforceLean = "low" | "medium" | "high";

const DOWNFORCE_LEAN_WING_SHIFT: Record<TrackDownforceLean, { front: number; rear: number }> = {
  low: { front: -0.05, rear: -0.05 },
  medium: { front: 0, rear: 0 },
  high: { front: 0.05, rear: 0.05 },
};

/** Midpoint-based starting setup for a circuit's downforce lean, snapped to each slider's step grid. */
export function startingSetupForLean(
  ranges: FmParamRange[],
  lean: TrackDownforceLean,
): Record<FmSetupParamKey, number> {
  const rbk = rangesByKey(ranges);
  const shift = DOWNFORCE_LEAN_WING_SHIFT[lean] ?? DOWNFORCE_LEAN_WING_SHIFT.medium;
  const out = {} as Record<FmSetupParamKey, number>;

  for (const key of FM_SETUP_PARAM_ORDER) {
    const range = rbk[key];
    const span = range.max_value - range.min_value;
    const mid = range.min_value + span / 2;
    const fraction =
      key === "front_wing_angle" ? shift.front : key === "rear_wing_angle" ? shift.rear : 0;
    const stepIndex = Math.round((mid + span * fraction - range.min_value) / range.step);
    // Round away binary floating-point drift (e.g. 3.1000000000000005) so the
    // seeded values land on the exact step grid the solver searches.
    out[key] = Number(stepIndexToRaw(stepIndex, range).toFixed(4));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Wet starting preset
// ---------------------------------------------------------------------------
//
// fm_setup_memory is keyed by circuit + conditions, so wet memory exists per
// circuit once a wet session converges. A circuit with no wet memory yet used
// to fall back to the dry downforce-lean start, which is built for a dry track.
// The wet start instead:
//   1. averages the wet setups already converged at other circuits, when any
//      exist (snapped back to each slider's step grid and clamped to its range),
//   2. otherwise shifts the dry start toward a rain-safe shape on every one
//      of the five sliders, each by a small fraction of its span, snapped to
//      the slider's step grid: more front and rear wing (downforce), a softer
//      anti-roll bar, less tyre camber and less toe-out for a wider contact
//      patch and a calmer car in the wet.

const WET_PRESET_SPAN_SHIFT: Record<FmSetupParamKey, number> = {
  front_wing_angle: 0.08,
  rear_wing_angle: 0.08,
  anti_roll_bar: -0.08,
  tyre_camber: -0.05,
  toe_out: -0.06,
};

export type WetStartSource = "wet_memory" | "wet_preset";

/**
 * Starting setup for a wet session at a circuit with no wet memory yet.
 * `wetMemory` is the list of converged wet setups from other circuits, or null
 * when none exist. The returned `source` tells the caller which path was used,
 * so the UI can say plainly that this is a wet start.
 */
export function wetStartingSetup(
  ranges: FmParamRange[],
  lean: TrackDownforceLean,
  wetMemory: Record<FmSetupParamKey, number>[] | null | undefined,
): { setup: Record<FmSetupParamKey, number>; source: WetStartSource } {
  const rbk = rangesByKey(ranges);
  const base = startingSetupForLean(ranges, lean);
  const out = { ...base } as Record<FmSetupParamKey, number>;

  const rows = (wetMemory ?? []).filter(
    (r): r is Record<FmSetupParamKey, number> => !!r && typeof r === "object",
  );

  if (rows.length > 0) {
    for (const key of FM_SETUP_PARAM_ORDER) {
      const range = rbk[key];
      const vals = rows.map((r) => Number(r[key])).filter((v) => Number.isFinite(v));
      if (vals.length === 0) continue;
      const avg = vals.reduce((sum, v) => sum + v, 0) / vals.length;
      const stepIndex = rawToStepIndex(avg, range);
      out[key] = Number(stepIndexToRaw(stepIndex, range).toFixed(4));
    }
    return { setup: out, source: "wet_memory" };
  }

  for (const key of FM_SETUP_PARAM_ORDER) {
    const fraction = WET_PRESET_SPAN_SHIFT[key];
    if (!fraction) continue;
    const range = rbk[key];
    const span = range.max_value - range.min_value;
    const stepIndex = rawToStepIndex(base[key] + span * fraction, range);
    out[key] = Number(stepIndexToRaw(stepIndex, range).toFixed(4));
  }
  return { setup: out, source: "wet_preset" };
}

/**
 * Averages complete setups, snapped to each slider's step grid and rounded
 * away from binary floating-point drift. Returns null when there is no
 * complete setup to average.
 */
export function averageSetupValues(
  ranges: FmParamRange[],
  setups: Record<FmSetupParamKey, number>[],
): Record<FmSetupParamKey, number> | null {
  const rows = (setups ?? []).filter((r) => r && typeof r === "object");
  if (rows.length === 0) return null;
  const rbk = rangesByKey(ranges);
  const out = {} as Record<FmSetupParamKey, number>;
  for (const key of FM_SETUP_PARAM_ORDER) {
    const vals = rows.map((r) => Number(r[key])).filter((v) => Number.isFinite(v));
    if (vals.length === 0) return null;
    const range = rbk[key];
    const avg = vals.reduce((sum, v) => sum + v, 0) / vals.length;
    const stepIndex = rawToStepIndex(avg, range);
    out[key] = Number(stepIndexToRaw(stepIndex, range).toFixed(4));
  }
  return out;
}

const MAX_PRIOR_POINTS_PER_BIAS = 8;

/**
 * Uses feedback from similar tracks only for bias categories the current
 * session has not rated yet. Once the driver rates a category here, their own
 * local rating replaces the transferred points for that category. Unknown
 * points are ignored. Keeps at most the newest MAX_PRIOR_POINTS_PER_BIAS
 * transferred points per category.
 */
export function combinePriorFeedback(
  local: FmFeedbackByBias,
  priorList: FmFeedbackByBias[],
): FmFeedbackByBias {
  const out = {} as FmFeedbackByBias;
  for (const key of FM_BIAS_ORDER) {
    const localPoints = Array.isArray(local?.[key]) ? local[key] : [];
    if (localPoints.some((p) => p.feedback !== "unknown")) {
      out[key] = localPoints;
      continue;
    }
    const priorRated: FmFeedbackPoint[] = [];
    for (const prior of priorList) {
      const points = Array.isArray(prior?.[key]) ? prior[key] : [];
      for (const p of points) {
        if (!p || typeof p.value !== "number" || !Number.isFinite(p.value)) continue;
        if (p.feedback === "unknown") continue;
        priorRated.push(p);
      }
    }
    out[key] = [...localPoints, ...priorRated.slice(-MAX_PRIOR_POINTS_PER_BIAS)];
  }
  return out;
}

// ---------------------------------------------------------------------------
// Known driver preferences — per-driver starting point
// ---------------------------------------------------------------------------
//
// F1 Manager gives each driver a slightly different ideal balance, so the
// same starting setup can be good for one driver and bad for the other. This
// table holds small bias shifts for every named driver on the F1 Manager 2024
// roster (F1, F2, F3, non-racing F1 affiliates and real-life free agents),
// newer F1 drivers, and ex-F1 drivers such as Vettel, Raikkonen, Grosjean and
// Kvyat. Entries use each driver's known real-life balance and driving style
// where that is documented (quotes, trackside analysis or team reports); the
// rest keep their in-game driving-style ratings. It only moves the starting
// point for a new session:
// once the driver reports feedback on a setup, that feedback and the current
// setup own the anchor as before.
//
// biasShift is in normalized bias units (0-1 scale, neutral is 0.5). The
// precomputed inverse matrix CAR_SETUP_EFFECT converts it to a normalized
// slider shift, which is capped per slider, clamped to the slider range and
// snapped to its step grid. Unknown names return no match and keep the same
// start as before.

export interface FmDriverPreference {
  name: string;
  aliases: string[];
  summary: string;
  biasShift: Partial<Record<FmBiasKey, number>>;
}

const MAX_DRIVER_PREFERENCE_SHIFT = 0.25;
// The inverse matrix gives small slider moves for the bias shifts above. On
// the game's coarse slider steps (for example toe-out has 20 steps) a raw
// shift often rounds two different drivers to the same value. This gain
// keeps the driver difference visible in the starting setup.
const DRIVER_PREFERENCE_GAIN = 2;

// Size guide for quoted F2, F3 and affiliate drivers:
// - Preferred balance: a mild quote ("not too much") gives 0.004 to 0.008,
//   a clear quote gives 0.008 to 0.012, and a strong quote ("a hundred
//   percent", "loose is faster") gives 0.014 to 0.016.
// - Other biases: 0.002 to 0.006 by default. When the quote names a reason
//   (braking, rear traction, early throttle), that bias gets up to 0.012.
// All values are normalized bias units. The inverse matrix result is scaled
// by DRIVER_PREFERENCE_GAIN and capped at 0.25 per slider.

const FM_DRIVER_PREFERENCES: FmDriverPreference[] = [
  {
    name: "Max Verstappen",
    aliases: ["max verstappen", "verstappen"],
    summary: "very sharp front end, strong entry rotation and confident trail braking",
    biasShift: { oversteer: 0.02, braking: 0.008, cornering: 0.012, traction: 0.002, straights: 0.002 },
  },
  {
    name: "Sergio Perez",
    aliases: ["sergio perez", "checo perez", "checo", "perez"],
    summary: "stable rear, late braking and strong traction",
    biasShift: { oversteer: -0.018, braking: 0.012, cornering: 0.004, traction: 0.012 },
  },
  {
    name: "Valtteri Bottas",
    aliases: ["valtteri bottas", "bottas"],
    summary: "smooth entry, high apex speed and controlled braking",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.008, traction: 0.006 },
  },
  {
    name: "Lewis Hamilton",
    aliases: ["lewis hamilton", "hamilton"],
    summary: "late hard braking, early turn-in and rear rotation on release",
    biasShift: { oversteer: 0.008, braking: 0.016, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "Charles Leclerc",
    aliases: ["charles leclerc", "leclerc"],
    summary: "aggressive rotation on entry, confident rear and strong braking",
    biasShift: { oversteer: 0.012, braking: 0.008, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Carlos Sainz",
    aliases: ["carlos sainz", "sainz"],
    summary: "progressive turn-in, stable rear and smooth traction",
    biasShift: { oversteer: -0.01, braking: 0.006, cornering: 0.004, traction: 0.012 },
  },
  {
    name: "Lando Norris",
    aliases: ["lando norris", "norris"],
    summary: "late braking, smooth inputs and a dependable front end",
    biasShift: { oversteer: -0.004, braking: 0.012, cornering: 0.008, traction: 0.006, straights: 0.002 },
  },
  {
    name: "Oscar Piastri",
    aliases: ["oscar piastri", "piastri"],
    summary: "early throttle, high minimum speed and stable entry",
    biasShift: { oversteer: 0.002, braking: 0.004, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Fernando Alonso",
    aliases: ["fernando alonso", "alonso"],
    summary: "busy steering, sharp front end and aggressive rotation",
    biasShift: { oversteer: 0.012, braking: 0.01, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "George Russell",
    aliases: ["george russell", "russell"],
    summary: "early braking, decisive turn-in and calm rear",
    biasShift: { oversteer: 0.006, braking: 0.002, cornering: 0.01, traction: 0.006 },
  },
  {
    name: "Pierre Gasly",
    aliases: ["pierre gasly", "gasly"],
    summary: "late braking and aggressive turn-in with a responsive rear",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Alexander Albon",
    aliases: ["alexander albon", "alex albon", "albon"],
    summary: "smooth inputs, direct front end and stable rear",
    biasShift: { oversteer: 0.004, braking: 0.006, cornering: 0.006, traction: 0.008 },
  },
  {
    name: "Lance Stroll",
    aliases: ["lance stroll", "stroll"],
    summary: "responsive front end with a solid rear under braking",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Esteban Ocon",
    aliases: ["esteban ocon", "ocon"],
    summary: "confident front end and a neutral balance that protects the rear",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.006, traction: 0.008 },
  },
  {
    name: "Logan Sargeant",
    aliases: ["logan sargeant", "sargeant"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.006, braking: 0.004, cornering: 0.002, traction: 0.006 },
  },
  {
    name: "Yuki Tsunoda",
    aliases: ["yuki tsunoda", "tsunoda"],
    summary: "sharp front end, strong braking and aggressive rotation",
    biasShift: { oversteer: 0.014, braking: 0.012, cornering: 0.01, straights: 0.002 },
  },
  {
    name: "Daniel Ricciardo",
    aliases: ["daniel ricciardo", "ricciardo"],
    summary: "rolls speed into the corner and trails the brake smoothly",
    biasShift: { oversteer: 0.004, braking: 0.002, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Zhou Guanyu",
    aliases: ["zhou guanyu", "guanyu zhou", "zhou"],
    summary: "aggressive steering input with strong braking",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Nico Hulkenberg",
    aliases: ["nico hulkenberg", "hulkenberg"],
    summary: "early braking, precise placement and peak rear slip angle",
    biasShift: { oversteer: 0.006, braking: 0.01, cornering: 0.006, traction: 0.008 },
  },
  {
    name: "Kevin Magnussen",
    aliases: ["kevin magnussen", "magnussen"],
    summary: "hard braking, neutral balance and immediate turn-in",
    biasShift: { oversteer: -0.004, braking: 0.014, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Kimi Antonelli",
    aliases: ["kimi antonelli", "andrea kimi antonelli", "antonelli"],
    summary: "late aggressive rotation with quick constant corrections",
    biasShift: { oversteer: 0.014, braking: 0.008, cornering: 0.006, straights: 0.004 },
  },
  {
    name: "Oliver Bearman",
    aliases: ["oliver bearman", "ollie bearman", "bearman"],
    summary: "reactive positive front end and strong corner entry",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Gabriel Bortoleto",
    aliases: ["gabriel bortoleto", "bortoleto"],
    summary: "controllable rear, strong braking and patience on throttle",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.006, traction: 0.008 },
  },
  {
    name: "Jack Doohan",
    aliases: ["jack doohan", "doohan"],
    summary: "very sharp front end and tolerance for rear movement",
    biasShift: { oversteer: 0.012, braking: 0.01, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Isack Hadjar",
    aliases: ["isack hadjar", "hadjar"],
    summary: "sharp entry, strong braking and stable rear",
    biasShift: { oversteer: 0.008, braking: 0.012, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Liam Lawson",
    aliases: ["liam lawson", "lawson"],
    summary: "aggressive with a sharp front end",
    biasShift: { oversteer: 0.01, braking: 0.006, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Franco Colapinto",
    aliases: ["franco colapinto", "colapinto"],
    summary: "strong oversteer preference, calls understeer boring",
    biasShift: { oversteer: 0.014, braking: 0.004, cornering: 0.006, traction: 0.006 },
    // Source: fiaformula2.com, Would You Rather, May 2024. Sets oversteer +0.014 (strong: "Understeer is boring").
  },
  {
    name: "Arvid Lindblad",
    aliases: ["arvid lindblad", "lindblad"],
    summary: "controls the rear on entry, sharp braking focus and stable rear",
    biasShift: { oversteer: -0.002, braking: 0.01, cornering: 0.008, traction: 0.006 },
  },
  {
    name: "Daniil Kvyat",
    aliases: ["daniil kvyat", "danil kvyat", "dany kvyat", "kvyat"],
    summary: "likes slight oversteer with a loose rear on entry and a strong mid-corner front",
    biasShift: { oversteer: 0.01, braking: 0.004, cornering: 0.008, traction: 0.004 },
    // Source: kolesa.ru, interview, Oct 2015. Sets oversteer +0.010 (clear: likes a little oversteer with a slightly loose rear on entry), cornering +0.008 (wants a strong front mid-corner so the front does not wash out; accepts less straight-line stability).
  },
  {
    name: "Sebastian Vettel",
    aliases: ["sebastian vettel", "seb vettel", "vettel"],
    summary: "prefers a loose rear that rotates, dislikes understeer",
    biasShift: { oversteer: 0.012, braking: 0.008, cornering: 0.006, traction: 0.006 },
    // Source: espn.com, Mar 2021. Sets oversteer +0.012 (clear: prefers a bit loose at the rear, dislikes understeer) and braking +0.008 (very early on the throttle).
  },
  {
    name: "Kimi Raikkonen",
    aliases: ["kimi raikkonen", "kimi räikkönen", "kimi räikkonen", "raikkonen", "raikkönen"],
    summary: "oversteer preference, sharp front axle and big minimum speed",
    biasShift: { oversteer: 0.014, braking: 0.004, cornering: 0.008, straights: 0.002 },
    // Source: autosport.com, Dec 2012 and the-race.com, Jan 2022. Sets oversteer +0.014 (sharp front like Schumacher) and cornering +0.008.
  },
  {
    name: "Romain Grosjean",
    aliases: ["romain grosjean", "grosjean"],
    summary: "very late braking and hard turn-in with controllable oversteer",
    biasShift: { oversteer: 0.01, braking: 0.014, cornering: 0.008, traction: 0.004 },
    // Source: the-race.com, Oct 2020 and Jan 2021. Sets oversteer +0.010 (clear: relies on a good front end and oversteer) and braking +0.014 (strong: very late braking).
  },
  {
    name: "Victor Martins",
    aliases: ["victor martins", "martins"],
    summary: "oversteer preference, good front end and minimum-speed cornering",
    biasShift: { oversteer: 0.012, braking: 0.002, cornering: 0.008, traction: 0.006 },
    // Source: fiaformula2.com, "How I Race", Aug 2025. Sets oversteer +0.012 (clear preference), traction +0.006 (rear-tyre comment).
  },
  {
    name: "Zak O'Sullivan",
    aliases: ["zak o sullivan", "zak osullivan", "o sullivan", "osullivan"],
    summary: "calculated and aggressive, attacks corners and carries minimum speed",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Apr 2022; dive-bomb.com, interview, Oct 2025. Sets oversteer +0.006 (clear: aggressive when he needs to be) and cornering +0.006 (attacking style that carries minimum speed).
  },
  {
    name: "Zane Maloney",
    aliases: ["zane maloney", "maloney"],
    summary: "oversteer for balance control with a feel-based approach",
    biasShift: { oversteer: 0.01, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Oct 2023. Sets oversteer +0.010 (clear choice).
  },
  {
    name: "Ritomo Miyata",
    aliases: ["ritomo miyata", "miyata"],
    summary: "understeer preference, stable rear for traction and a very late brake release",
    biasShift: { oversteer: -0.012, braking: 0.008, cornering: 0.004, traction: 0.01 },
    // Source: fiaformula2.com, "How I Race", Aug 2025. Sets oversteer -0.012 (understeer preference), traction +0.010 (rear-tyre comment).
  },
  {
    name: "Jak Crawford",
    aliases: ["jak crawford", "crawford"],
    summary: "oversteer preference, loose is faster and aggressive entry",
    biasShift: { oversteer: 0.014, braking: 0.006, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Jan 2024. Sets oversteer +0.014 (strong: "loose is faster").
  },
  {
    name: "Juan Manuel Correa",
    aliases: ["juan manuel correa", "correa"],
    summary: "oversteer preference and good car management",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Apr 2024. Sets oversteer +0.008 (clear choice).
  },
  {
    name: "Kush Maini",
    aliases: ["kush maini", "maini"],
    summary: "oversteer for qualifying, late hard braking and throttle overlap",
    biasShift: { oversteer: 0.012, braking: 0.012, cornering: 0.006, traction: 0.006 },
    // Source: fiaformula2.com, Would You Rather, Sep 2023. Sets oversteer +0.010 (clear choice), braking +0.012 (late hard braking comment).
  },
  {
    name: "Dennis Hauger",
    aliases: ["dennis hauger", "hauger"],
    summary: "oversteer preference with a pointy front end",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, May 2023. Sets oversteer +0.010 (clear choice).
  },
  {
    name: "Enzo Fittipaldi",
    aliases: ["enzo fittipaldi"],
    summary: "slightly oversteer in qualifying, nervous entry, balance depends on session",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Jun 2023. Sets oversteer +0.008 (mild: leans slightly oversteer in qualifying, depends on session).
  },
  {
    name: "Rafael Villagomez",
    aliases: ["rafael villagomez", "rafael villagómez", "villagomez"],
    summary: "oversteer preference, faster but harder to manage",
    biasShift: { oversteer: 0.014, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Apr 2024. Sets oversteer +0.014 (strong: "much quicker").
  },
  {
    name: "Paul Aron",
    aliases: ["paul aron", "aron"],
    summary: "oversteer preference and aggressive corner entry",
    biasShift: { oversteer: 0.014, braking: 0.008, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Aug 2024 and fiaformula3.com, In Profile, May 2023. Sets oversteer +0.014 (strong: "quicker and my personal preference"), braking +0.008 (late-braking dives), cornering +0.008 (throws it into corners).
  },
  {
    name: "Amaury Cordeel",
    aliases: ["amaury cordeel", "cordeel"],
    summary: "mild oversteer preference, easier to manage than understeer",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Aug 2024. Sets oversteer +0.006 (mild, track-dependent).
  },
  {
    name: "Pepe Marti",
    aliases: ["pepe marti", "pepe martí", "josep maria marti", "josep maría martí", "jose maria marti", "marti"],
    summary: "oversteer preference and confident rotation",
    biasShift: { oversteer: 0.012, braking: 0.004, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, May 2024. Sets oversteer +0.012 (clear choice).
  },
  {
    name: "Richard Verschoor",
    aliases: ["richard verschoor", "verschoor"],
    summary: "mild oversteer preference, not too much, and balance tuning",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Apr 2023. Sets oversteer +0.004 (qualified: "not too much").
  },
  {
    name: "Roman Stanek",
    aliases: ["roman stanek", "roman staněk", "stanek"],
    summary: "understeer preference for rear traction and stability",
    biasShift: { oversteer: -0.014, braking: 0.008, cornering: 0.004, traction: 0.01 },
    // Source: fiaformula2.com, Would You Rather, May 2024. Sets oversteer -0.014 (clear understeer preference), traction +0.010 (rear-traction comment).
  },
  {
    name: "Joshua Durksen",
    aliases: ["joshua durksen", "joshua dürksen", "joshua duerksen", "durksen", "duerksen"],
    summary: "oversteer preference with a strong rear in qualifying",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.006, traction: 0.008 },
    // Source: fiaformula2.com, Would You Rather, Oct 2024. Sets oversteer +0.012 (clear choice).
  },
  {
    name: "Taylor Barnard",
    aliases: ["taylor barnard", "barnard"],
    summary: "strong oversteer preference and quick corner rotation",
    biasShift: { oversteer: 0.016, braking: 0.006, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Aug 2024. Sets oversteer +0.016 (strong: "a hundred percent").
  },
  {
    name: "Dino Beganovic",
    aliases: ["dino beganovic", "beganovic"],
    summary: "smooth and fluid, strong under braking and pushes on entry",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.008, traction: 0.004 },
    // Source: formulawebmagazine.com, May 2026. Sets braking +0.010 (very strong under braking), cornering +0.008 (pushes on entry); wants a stable car on entry.
  },
  {
    name: "Gabriele Mini",
    aliases: ["gabriele mini", "gabriele minì", "mini"],
    summary: "prefers a car that turns well with a strong front end",
    biasShift: { oversteer: 0.01, braking: 0.006, cornering: 0.008, straights: 0.002 },
    // Source: fiaformula2.com, "How I Race", Aug 2025. Sets oversteer +0.010 (clear preference for a turning car).
  },
  {
    name: "Leonardo Fornaroli",
    aliases: ["leonardo fornaroli", "fornaroli"],
    summary: "neutral and controlled, a little more aggressive once he knows the car",
    biasShift: { oversteer: 0, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Aug 2023. Sets oversteer 0 (says he is quite neutral and not too aggressive), braking +0.004 and cornering +0.004 (small defaults).
  },
  {
    name: "Sami Meguetounif",
    aliases: ["sami meguetounif", "meguetounif"],
    summary: "smooth driving style with late braking and a high-risk streak",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, My Ultimate Driver, Apr 2025; feederseries.net, Jul 2025. Sets oversteer -0.004 (clear: prefers a smooth style over aggressive) and braking +0.008 (late-braking decision at Silverstone).
  },
  {
    name: "Santiago Ramos",
    aliases: ["santiago ramos", "ramos"],
    summary: "aggressive and clean, strong in high-speed corners and traction",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.006, traction: 0.006 },
    // Source: fiaformula3.com, In Profile, Apr 2024; feederseries.net, May 2024. Sets oversteer +0.004 (says he became quite aggressive), cornering +0.006 and traction +0.006 (pushed on the limit in high-speed corners and traction everywhere).
  },
  {
    name: "Tim Tramnitz",
    aliases: ["tim tramnitz", "tramnitz"],
    summary: "late braking and an intelligent style, dislikes oversteer",
    biasShift: { oversteer: -0.008, braking: 0.01, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Mar 2024; fiaformula3.com, Jun 2025. Sets braking +0.010 (clear: goes late on the brakes) and oversteer -0.008 (clear: the car had too much oversteer for his comfort).
  },
  {
    name: "Kacper Sztuka",
    aliases: ["kacper sztuka", "sztuka"],
    summary: "smooth, gentle on the tyres and less aggressive",
    biasShift: { oversteer: -0.006, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: cyrkf1.pl, interview, Feb 2024. Sets oversteer -0.006 (clear: smooth style that saves the tyres and is less aggressive).
  },
  {
    name: "Alex Dunne",
    aliases: ["alex dunne", "alexander dunne", "dunne"],
    summary: "sharp front end, no understeer and smooth tyre use",
    biasShift: { oversteer: 0.012, braking: 0.004, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula3.com, driver profile. Sets oversteer +0.012 (clear dislike of understeer, sharp front end).
  },
  {
    name: "Oliver Goethe",
    aliases: ["oliver goethe", "goethe"],
    summary: "wants a good front end and rotation, limits oversteer to protect the rears",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.008, traction: 0.006 },
    // Source: fiaformula2.com, How I Race, Oct 2026. Sets cornering +0.008 (good front end, rotation) and traction +0.006 (limits oversteer when the rears overheat).
  },
  {
    name: "Sebastian Montoya",
    aliases: ["sebastian montoya", "sebastián montoya", "montoya"],
    summary: "mild understeer preference and strong exit traction",
    biasShift: { oversteer: -0.008, braking: 0.004, cornering: 0.004, traction: 0.01 },
    // Source: fiaformula2.com, "How I Race", 2026. Sets oversteer -0.008 (mild understeer lean), traction +0.010 (early power comment).
  },
  {
    name: "Mari Boya",
    aliases: ["mari boya", "boya"],
    summary: "aggressive on braking and entry, wants a stable rear on entry",
    biasShift: { oversteer: -0.004, braking: 0.01, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula2.com, How I Race, Aug 2026. Sets oversteer -0.004 (stable rear on entry), braking +0.010 (aggressive on braking), cornering +0.008 (pushes the entry hard).
  },
  {
    name: "Luke Browning",
    aliases: ["luke browning", "browning"],
    summary: "pushes corner entries and quick adaptation",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.01, straights: 0.002 },
    // Source: fiaformula3.com, driver profile. Sets oversteer +0.006 (entry-pushing style), cornering +0.010 (entry limit finding).
  },
  {
    name: "Martinius Stenshorne",
    aliases: ["martinius stenshorne", "stenshorne"],
    summary: "dislikes understeer, wants a good front end mid-corner and a slightly loose rear",
    biasShift: { oversteer: 0.008, braking: 0.006, cornering: 0.006, traction: 0.002 },
    // Source: fiaformula2.com, How I Race, Apr 2026. Sets oversteer +0.008 (clear: not a fan of understeer, prefers a slightly loose rear).
  },
  {
    name: "Cian Shields",
    aliases: ["cian shields", "shields"],
    summary: "calm and collected, pushes hard in fast corners",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Apr 2024. Sets oversteer -0.004 (calm and collected style) and cornering +0.006 (likes fast corners on the limit).
  },
  {
    name: "Charlie Wurz",
    aliases: ["charlie wurz", "wurz"],
    summary: "intelligent racer who enjoys a snappy car on the limit and slipstream battles",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, straights: 0.004 },
    // Source: fiaformula3.com, In Profile, Apr 2024. Sets oversteer +0.006 (clear: enjoys the car snapping on the limit at Monza), straights +0.004 (likes slipstream battles).
  },
  {
    name: "Max Esterson",
    aliases: ["max esterson", "esterson"],
    summary: "attacks the brakes, confident cornering",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.006, traction: 0.004 },
    // Source: formulascout.com, Oct 2023. Sets braking +0.010 (attacks the brakes because they work so well).
  },
  {
    name: "Matias Zagazeta",
    aliases: ["matias zagazeta", "matías zagazeta", "zagazeta"],
    summary: "calculated and smooth, looks after the rear tyres",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.006 },
    // Source: fiaformula3.com, In Profile, Apr 2024; lastwordonsports.com, Oct 2022. Sets oversteer -0.004 (calculated and conservative) and traction +0.006 (focus on looking after the rear tyres).
  },
  {
    name: "Noel Leon",
    aliases: ["noel leon", "noel león", "leon"],
    summary: "smooth but aggressive, likes long-range overtakes and late braking",
    biasShift: { oversteer: 0.004, braking: 0.008, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Jun 2024. Sets oversteer +0.004 (smooth but aggressive) and braking +0.008 (likes to overtake from a fair distance back).
  },
  {
    name: "Tommy Smith",
    aliases: ["tommy smith", "smith"],
    summary: "aggressive, strong on opening laps, working to be smoother",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, May 2023; fiaformula3.com, My Ultimate Driver, Aug 2023. Sets oversteer +0.006 (clear: aggressive style, strong on opening laps, learning to be smoother).
  },
  {
    name: "Sophia Florsch",
    aliases: ["sophia florsch", "sophia flörsch", "florsch"],
    summary: "aggressive style, prefers a direct steering rack for high-speed corners",
    biasShift: { oversteer: 0.004, braking: 0.002, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, May 2023. Sets oversteer +0.004 (mild: goes with aggressive overall) and cornering +0.006 (aggressive in high-speed corners).
  },
  {
    name: "Christian Mansell",
    aliases: ["christian mansell", "mansell"],
    summary: "consistent and smooth, aggressive in battles and protective of the rear",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Mar 2024; fiaformula3.com, Round 5 press conference, Jun 2024. Sets oversteer -0.004 (consistent and smooth, went toward more understeer to protect the rear).
  },
  {
    name: "Laurens van Hoepen",
    aliases: ["laurens van hoepen", "laurens vanhoepen", "van hoepen", "vanhoepen"],
    summary: "smooth with the wheel and calm, quick through corners",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Apr 2024; gpblog.com, Aug 2024. Sets oversteer -0.004 (smooth and calm, says he has to be calmer) and cornering +0.006 (quick through corners).
  },
  {
    name: "Nikola Tsolov",
    aliases: ["nikola tsolov", "tsolov"],
    summary: "smooth with the wheel, likes flowing corners, aggressive when racing",
    biasShift: { oversteer: 0.002, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Jun 2024; fiaformula3.com, Jul 2023. Sets oversteer +0.002 (smooth with the wheel, aggressive in racing) and cornering +0.006 (likes flowing chicanes).
  },
  {
    name: "Tasanapol Inthraphuvasak",
    aliases: ["tasanapol inthraphuvasak", "inthraphuvasak"],
    summary: "aggressive by nature, smoother and more precise to save the tyres",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.004, traction: 0.006 },
    // Source: fiaformula3.com, In Profile, Nov 2024; prestigeonline.com, Sep 2025. Sets oversteer +0.004 (aggressive by nature) and traction +0.006 (adapts to be smoother to save the tyres).
  },
  {
    name: "Nikita Bedrin",
    aliases: ["nikita bedrin", "bedrin"],
    summary: "aggressive with the car, works on brake shape and combines brake and steering",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Jun 2023; fiaformula3.com, My Ultimate Driver, Aug 2023. Sets oversteer +0.006 (clear: quite an aggressive driving style).
  },
  {
    name: "Joshua Dufek",
    aliases: ["joshua dufek", "dufek"],
    summary: "composed and controlled, aggressive when needed",
    biasShift: { oversteer: 0.002, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, May 2024. Sets oversteer +0.002 (composed, controlled but also aggressive).
  },
  {
    name: "Callum Voisin",
    aliases: ["callum voisin", "voisin"],
    summary: "wants a very pointy car with lots of front end, sacrifices entry for exit",
    biasShift: { oversteer: 0.014, braking: 0.006, cornering: 0.01, traction: 0.004 },
    // Source: fiaformula3.com, How I Race, Jul 2025. Sets oversteer +0.014 (strong: likes a very pointy car on the extreme side), cornering +0.010 (front end in low and high speed).
  },
  {
    name: "Piotr Wisnicki",
    aliases: ["piotr wisnicki", "piotr wiśnicki", "wisnicki"],
    summary: "smooth and patient, picks his spots carefully",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, Jun 2024. Sets oversteer -0.004 (smooth, patient and careful).
  },
  {
    name: "Joseph Loake",
    aliases: ["joseph loake", "loake"],
    summary: "aggressive and opportunistic, strong in high-speed corners",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, In Profile, May 2024; formulascout.com, Feb 2023. Sets oversteer +0.006 (clear: pretty aggressive, on it all the time) and cornering +0.006 (enjoys high-speed corners).
  },
  {
    name: "Abbi Pulling",
    aliases: ["abbi pulling", "pulling"],
    summary: "smooth driving style",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.004 },
    // Source: autosport.com, Jan 2025. Sets oversteer -0.004 (smooth style). Other biases are small defaults.
  },
  {
    name: "Antonio Giovinazzi",
    aliases: ["antonio giovinazzi", "giovinazzi"],
    summary: "likes a hint of controllable oversteer to feel the rear on entry",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: the-race.com, May 2021. Sets oversteer +0.006 (mild: a hint of controllable oversteer to feel the rear on entry). Other biases are small defaults.
  },
  {
    name: "Aurelia Nobels",
    aliases: ["aurelia nobels", "nobels"],
    summary: "clean and aggressive while looking after the tyres",
    biasShift: { oversteer: 0.002, braking: 0.006, cornering: 0.004, traction: 0.006 },
    // Source: f1academy.com, driver profile. Sets oversteer +0.002 (clean, aggressive, tyre care).
  },
  {
    name: "Ayumu Iwasa",
    aliases: ["ayumu iwasa", "iwasa"],
    summary: "oversteer preference and confident car control",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.008, traction: 0.006 },
    // Source: fiaformula2.com, Would You Rather, Sep 2023. Sets oversteer +0.012 (clear: "For sure, oversteer").
  },
  {
    name: "Bianca Bustamante",
    aliases: ["bianca bustamante", "bustamante"],
    summary: "aggressive in high-speed corners with entry commitment",
    biasShift: { oversteer: 0.006, braking: 0.008, cornering: 0.006, traction: 0.004 },
    // Source: mclaren.com, driver profile. Sets oversteer +0.006 (aggressive in high-speed corners).
  },
  {
    name: "Carrie Schreiner",
    aliases: ["carrie schreiner", "schreiner"],
    summary: "adaptable GT and single-seater driver, carries speed into corners",
    biasShift: { oversteer: 0, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: feederseries.net, Aug 2023; goodwood.com, Nov 2024. Sets cornering +0.006 (higher corner speeds in a single-seater); other biases small defaults. No stated balance preference.
  },
  {
    name: "Chloe Chambers",
    aliases: ["chloe chambers", "chambers"],
    summary: "aggressive high-speed corners with a direct front end",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.008, traction: 0.004 },
    // Source: fiaformula3.com, driver profile. Sets oversteer +0.008 (aggressive in high-speed corners).
  },
  {
    name: "Felipe Drugovich",
    aliases: ["felipe drugovich", "drugovich"],
    summary: "flexible style, focuses on braking and brakes late on street circuits",
    biasShift: { oversteer: 0.004, braking: 0.008, cornering: 0.004, traction: 0.004 },
    // Source: fiaformula2.com, Inside Scout, Apr 2020; fiaformula2.com, guest column, May 2022. Sets braking +0.008 (clear: focuses on braking and brakes late) and oversteer +0.004 (flexible style, aggressive when needed).
  },
  {
    name: "Frederik Vesti",
    aliases: ["frederik vesti", "vesti"],
    summary: "neutral balance, chooses a little oversteer when he has to pick",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Aug 2023. Sets oversteer +0.006 (mild: a little bit of oversteer). Other biases are small defaults.
  },
  {
    name: "Jessica Hawkins",
    aliases: ["jessica hawkins", "hawkins"],
    summary: "adaptable across cars, confident and precise under braking",
    biasShift: { oversteer: 0, braking: 0.006, cornering: 0.004, traction: 0.004 },
    // Source: astonmartinf1.com, Sep 2023; caranddriver.com, Nov 2024. Sets braking +0.006 (praises strong braking) and cornering +0.004; no published balance choice.
  },
  {
    name: "Kabir Anurag",
    aliases: ["kabir anurag", "anurag"],
    summary: "technical approach, no published balance preference",
    biasShift: { oversteer: 0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
    // Source: connectedtoindia.com, interview, Sep 2024. No stated balance or driving-style preference; small default shifts.
  },
  {
    name: "Kean Nakamura-Berta",
    aliases: ["kean nakamura berta", "kean nakamura-berta", "nakamura berta"],
    summary: "straight-line braking and confidence on the brakes, smooth on corner exit",
    biasShift: { oversteer: 0, braking: 0.01, cornering: 0.004, traction: 0.004 },
    // Source: feederseries.net, Oct 2026; race24.asia, Nov 2026. Sets braking +0.010 (clear: confident on the brakes, brakes in a straight line).
  },
  {
    name: "Lena Buhler",
    aliases: ["lena buhler", "lena bühler", "buhler"],
    summary: "progressive trail braking, smooth inputs and early throttle",
    biasShift: { oversteer: -0.002, braking: 0.01, cornering: 0.006, traction: 0.008 },
    // Source: motorsport.ch, driver profile. Sets braking +0.010 (trail-braking comment), traction +0.008 (early throttle comment).
  },
  {
    name: "Maya Weug",
    aliases: ["maya weug", "weug"],
    summary: "smooth and calculated, aggressive when racing",
    biasShift: { oversteer: 0.002, braking: 0.006, cornering: 0.006, traction: 0.004 },
    // Source: f1academy.com, driver profile. Sets oversteer +0.002 (calm, calculated style).
  },
  {
    name: "Mick Schumacher",
    aliases: ["mick schumacher", "schumacher"],
    summary: "tolerant of understeer, relies on the rear and likes a strong front end on turn-in",
    biasShift: { oversteer: -0.006, braking: 0.006, cornering: 0.006, traction: 0.004 },
    // Source: the-race.com, Aug 2021; autosport.com, Jun 2022. Sets oversteer -0.006 (tolerant of understeer, relies on the rear) and cornering +0.006 (prefers a strong front end on turn-in).
  },
  {
    name: "Nicola Lacorte",
    aliases: ["nicola lacorte", "lacorte"],
    summary: "aggressive and fast, prioritises straight-line speed",
    biasShift: { oversteer: 0.004, braking: 0.002, cornering: 0.004, traction: 0.004, straights: 0.004 },
    // Source: pitdebrief.com, Monza qualifying report, Sep 2026. Sets straights +0.004 (he takes the tow for straight-line speed).
  },
  {
    name: "Pato O'Ward",
    aliases: ["pato o ward", "pato o'ward", "o ward", "oward"],
    summary: "brakes sharply and attacks corners, adapts to oversteer",
    biasShift: { oversteer: 0.002, braking: 0.01, cornering: 0.01, traction: 0.004 },
    // Source: mclaren.com, Oct 2025 and the-race.com, May 2021. Sets braking +0.010 (brakes sharply), cornering +0.010 (attacks the corners); oversteer stays small because he adapts to it.
  },
  {
    name: "Pietro Fittipaldi",
    aliases: ["pietro fittipaldi", "fittipaldi"],
    summary: "very late braking and aggressive, enjoys a car that slides",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.004, traction: 0.004 },
    // Source: planetf1.com, Nov 2022; pitdebrief.com, Feb 2026. Sets oversteer +0.008 (clear: aggressive style that enjoys sliding) and braking +0.010 (clear: brakes very late).
  },
  {
    name: "Robert Shwartzman",
    aliases: ["robert shwartzman", "shwartzman"],
    summary: "wants a stable car without entry snaps and is strong on the brakes",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.004 },
    // Source: the-race.com, Jan 2023; pitdebrief.com, Oct 2024. Sets oversteer -0.006 (clear: entry snaps and exit oversteer did not suit his style) and braking +0.008 (strong on the brakes).
  },
  {
    name: "Ryo Hirakawa",
    aliases: ["ryo hirakawa", "hirakawa"],
    summary: "prioritises rear stability from braking to turn-in, strong on the brakes",
    biasShift: { oversteer: -0.008, braking: 0.008, cornering: 0.004, traction: 0.004 },
    // Source: as-web.jp, Nov 2019; motorsport.com, Mar 2023. Sets oversteer -0.008 (clear: prioritises rear stability from braking to turn-in) and braking +0.008 (sharp dive-in under braking is his strength).
  },
  {
    name: "Stoffel Vandoorne",
    aliases: ["stoffel vandoorne", "vandoorne"],
    summary: "oversteer preference and high corner entry speed",
    biasShift: { oversteer: 0.008, braking: 0.006, cornering: 0.008, traction: 0.004 },
    // Source: mclaren.com, "16 need to know Stoff facts", Mar 2018 and the-race.com, 2018. Sets oversteer +0.008 (clear: "Oversteer!") and cornering +0.008 (entry speed).
  },
  {
    name: "Theo Pourchaire",
    aliases: ["theo pourchaire", "théo pourchaire", "pourchaire"],
    summary: "understeer preference for stability and confidence",
    biasShift: { oversteer: -0.008, braking: 0.004, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula2.com, Would You Rather, Apr 2023. Sets oversteer -0.008 (clear: understeer is more stable). Other biases are small defaults.
  },
  {
    name: "Tina Hausmann",
    aliases: ["tina hausmann", "hausmann"],
    summary: "late braking with high corner entry speed",
    biasShift: { oversteer: 0.002, braking: 0.01, cornering: 0.004, traction: 0.004 },
    // Source: astonmartinf1.com, feature. Sets braking +0.010 (late braking, high entry speed).
  },
  {
    name: "Ugo Ugochukwu",
    aliases: ["ugo ugochukwu", "ugochukwu"],
    summary: "braking-focused entry, calm qualifying and managed exits",
    biasShift: { oversteer: 0.002, braking: 0.012, cornering: 0.006, traction: 0.004 },
    // Source: fiaformula3.com, "How I Race". Sets braking +0.012 (entry braking attack), oversteer +0.002 (neutral balance).
  },
  {
    name: "Hamda Al Qubaisi",
    aliases: ["hamda al qubaisi", "hamda alqubaisi", "hamda"],
    summary: "smooth steering inputs and calm cornering",
    biasShift: { oversteer: -0.004, braking: 0.002, cornering: 0.004, traction: 0.004 },
    // Source: f1academy.com, driver profile. Sets oversteer -0.004 (smooth steering inputs).
  },
  {
    name: "Amna Al Qubaisi",
    aliases: ["amna al qubaisi", "amna alqubaisi", "amna"],
    summary: "more aggressive than her sister with quick inputs",
    biasShift: { oversteer: 0.006, braking: 0.006, cornering: 0.004, traction: 0.004 },
    // Source: racers-behindthehelmet.com, interview. Sets oversteer +0.006 (more aggressive than her sister).
  },
  {
    name: "Emely de Heus",
    aliases: ["emely de heus", "emely deheus", "de heus", "deheus"],
    summary: "patient, saves the tyres by sacrificing fast corners",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.002, traction: 0.006 },
    // Source: nl.motorsport.com, Aug 2024. Sets traction +0.006 (saves the tyres and pushes harder at the end) and oversteer -0.004 (patient, gives up fast corners).
  },
  {
    name: "James Hedley",
    aliases: ["james hedley", "hedley"],
    summary: "strong corner exits and traction, especially in the wet",
    biasShift: { oversteer: 0.002, braking: 0.004, cornering: 0.004, traction: 0.006 },
    // Source: feederseries.net, Apr 2023. Sets traction +0.006 (clear: focuses on good exits and traction in the wet).
  },
  {
    name: "Tuukka Taponen",
    aliases: ["tuukka taponen", "taponen"],
    summary: "understeer preference to balance an already oversteery style",
    biasShift: { oversteer: -0.012, braking: 0.004, cornering: 0.006, traction: 0.006 },
    // Source: fiaformula3.com, "How I Race". Sets oversteer -0.012 (clear understeer preference).
  },

];

// Names only, for the driver pick-list in the setup generator UI. The input
// that uses it still accepts any typed name; unknown names get no preference
// shift.
export const FM_DRIVER_NAMES: string[] = FM_DRIVER_PREFERENCES.map((p) => p.name).sort(
  (a, b) => a.localeCompare(b),
);

// Driver slots per team: slots 1-2 are the two main race drivers, slots 3-12
// are the up to ten affiliates. Each slot has its own saved session.
export const FM_MAIN_DRIVER_SLOTS = 2;
export const FM_MAX_AFFILIATE_SLOTS = 10;
export const FM_MAX_DRIVER_SLOTS = FM_MAIN_DRIVER_SLOTS + FM_MAX_AFFILIATE_SLOTS;

function normalizeDriverName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function knownDriverPreferenceFor(
  driverName: string | null | undefined,
): FmDriverPreference | null {
  const normalized = normalizeDriverName(driverName ?? "");
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  for (const pref of FM_DRIVER_PREFERENCES) {
    for (const alias of pref.aliases) {
      const aliasTokens = alias.split(" ");
      if (aliasTokens.length === 1) {
        if (tokens.includes(alias)) return pref;
      } else if (normalized === alias || normalized.includes(alias)) {
        return pref;
      }
    }
  }
  return null;
}

/**
 * Applies a known driver's preference to a starting setup. The shift is
 * halved in the wet so the rain-safe start stays close to the wet preset.
 * Returns the base setup unchanged and preference null when the name is not
 * in the table.
 *
 * Slider steps are coarse (e.g. anti-roll bar has 8 steps), so a small shift
 * can round back to the base value. When every slider would round back, the
 * slider with the largest intended move is nudged one step in its direction,
 * so the preference shows in the starting values at every track, dry or wet.
 */
export function startingSetupForDriver(params: {
  ranges: FmParamRange[];
  baseSetup: Record<FmSetupParamKey, number>;
  driverName?: string | null;
  conditions?: "dry" | "wet";
}): { setup: Record<FmSetupParamKey, number>; preference: FmDriverPreference | null } {
  const { ranges, baseSetup, driverName, conditions = "dry" } = params;
  const preference = knownDriverPreferenceFor(driverName);
  if (!preference) return { setup: baseSetup, preference: null };
  const wetScale = conditions === "wet" ? 0.5 : 1;

  const rbk = rangesByKey(ranges);
  const out = {} as Record<FmSetupParamKey, number>;
  const baseSteps: Partial<Record<FmSetupParamKey, number>> = {};
  const intended: Partial<Record<FmSetupParamKey, number>> = {};
  let largestKey: FmSetupParamKey | null = null;
  let largestAbs = 0;
  for (const key of FM_SETUP_PARAM_ORDER) {
    const range = rbk[key];
    const baseNorm = rawToNormalized(baseSetup[key], range);
    const inverseRow = CAR_SETUP_EFFECT[key];
    const rawShift = FM_BIAS_ORDER.reduce(
      (sum, biasKey, idx) => sum + inverseRow[idx] * (preference.biasShift[biasKey] ?? 0),
      0,
    );
    const shift =
      Math.max(
        -MAX_DRIVER_PREFERENCE_SHIFT,
        Math.min(MAX_DRIVER_PREFERENCE_SHIFT, rawShift * DRIVER_PREFERENCE_GAIN),
      ) * wetScale;
    intended[key] = shift;
    if (Math.abs(shift) > largestAbs) {
      largestAbs = Math.abs(shift);
      largestKey = key;
    }
    const targetNorm = Math.max(0, Math.min(1, baseNorm + shift));
    const stepIndex = Math.round(targetNorm * stepsFor(range));
    baseSteps[key] = rawToStepIndex(baseSetup[key], range);
    out[key] = stepIndexToRaw(stepIndex, range);
  }

  const anyMoved = FM_SETUP_PARAM_ORDER.some(
    (key) => rawToStepIndex(out[key], rbk[key]) !== baseSteps[key],
  );
  if (!anyMoved && largestKey && largestAbs > 1e-9) {
    const range = rbk[largestKey];
    const steps = stepsFor(range);
    const dir = (intended[largestKey] ?? 0) > 0 ? 1 : -1;
    const nudged = Math.max(0, Math.min(steps, (baseSteps[largestKey] ?? 0) + dir));
    out[largestKey] = stepIndexToRaw(nudged, range);
  }

  for (const key of FM_SETUP_PARAM_ORDER) {
    out[key] = Number(out[key].toFixed(4));
  }
  return { setup: out, preference };
}
