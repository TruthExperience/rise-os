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

// ---------------------------------------------------------------------------
// Known driver preferences — per-driver starting point
// ---------------------------------------------------------------------------
//
// F1 Manager gives each driver a slightly different ideal balance, so the
// same starting setup can be good for one driver and bad for the other. This
// table holds small bias shifts for every named driver on the F1 Manager 2024
// roster (F1, F2, F3, non-racing F1 affiliates and real-life free agents)
// plus newer F1 drivers. F1 summaries follow each driver's usual real-world
// preference; F2, F3 and affiliate summaries follow their in-game
// driving-style ratings. It only moves the starting point for a new session:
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

const MAX_DRIVER_PREFERENCE_SHIFT = 0.12;

const FM_DRIVER_PREFERENCES: FmDriverPreference[] = [
  {
    name: "Max Verstappen",
    aliases: ["max verstappen", "verstappen"],
    summary: "sharp front end, strong rotation and confident entry",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.01, traction: 0.004, straights: 0.002 },
  },
  {
    name: "Sergio Perez",
    aliases: ["sergio perez", "checo perez", "checo", "perez"],
    summary: "stable rear, late braking and strong traction",
    biasShift: { oversteer: -0.012, braking: 0.012, cornering: 0.002, traction: 0.012 },
  },
  {
    name: "Valtteri Bottas",
    aliases: ["valtteri bottas", "bottas"],
    summary: "sharp front end and rotation for qualifying",
    biasShift: { oversteer: 0.02, braking: 0.002, cornering: 0.012, straights: 0.004 },
  },
  {
    name: "Lewis Hamilton",
    aliases: ["lewis hamilton", "hamilton"],
    summary: "late braking, smooth inputs and strong traction",
    biasShift: { oversteer: -0.004, braking: 0.014, cornering: 0.004, traction: 0.01 },
  },
  {
    name: "Charles Leclerc",
    aliases: ["charles leclerc", "leclerc"],
    summary: "sharp front end and aggressive rotation on entry",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.01, straights: 0.004 },
  },
  {
    name: "Carlos Sainz",
    aliases: ["carlos sainz", "sainz"],
    summary: "stable rear, smooth inputs and strong traction",
    biasShift: { oversteer: -0.008, braking: 0.004, cornering: 0.004, traction: 0.012 },
  },
  {
    name: "Lando Norris",
    aliases: ["lando norris", "norris"],
    summary: "smooth cornering with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.008, cornering: 0.012, traction: 0.006, straights: 0.002 },
  },
  {
    name: "Oscar Piastri",
    aliases: ["oscar piastri", "piastri"],
    summary: "smooth, strong cornering and stable entry",
    biasShift: { oversteer: 0.004, braking: 0.006, cornering: 0.01, traction: 0.006 },
  },
  {
    name: "Fernando Alonso",
    aliases: ["fernando alonso", "alonso"],
    summary: "sharp front end, late braking and rotation",
    biasShift: { oversteer: 0.01, braking: 0.012, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "George Russell",
    aliases: ["george russell", "russell"],
    summary: "sharp qualifying front end",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.01, straights: 0.004 },
  },
  {
    name: "Pierre Gasly",
    aliases: ["pierre gasly", "gasly"],
    summary: "sharp front end and rotation on entry",
    biasShift: { oversteer: 0.01, braking: 0.006, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Alexander Albon",
    aliases: ["alexander albon", "alex albon", "albon"],
    summary: "stable rear and strong traction",
    biasShift: { oversteer: -0.008, braking: 0.006, cornering: 0.004, traction: 0.01 },
  },
  {
    name: "Lance Stroll",
    aliases: ["lance stroll", "stroll"],
    summary: "stable rear, smooth inputs and late braking",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Esteban Ocon",
    aliases: ["esteban ocon", "ocon"],
    summary: "stable rear, smooth inputs and strong traction",
    biasShift: { oversteer: -0.008, braking: 0.006, cornering: 0.004, traction: 0.01 },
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
    summary: "sharp front end, aggressive rotation and strong cornering",
    biasShift: { oversteer: 0.014, braking: 0.008, cornering: 0.01, straights: 0.002 },
  },
  {
    name: "Daniel Ricciardo",
    aliases: ["daniel ricciardo", "ricciardo"],
    summary: "late braking, confident trail braking and strong traction",
    biasShift: { oversteer: -0.002, braking: 0.014, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Zhou Guanyu",
    aliases: ["zhou guanyu", "guanyu zhou", "zhou"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Nico Hulkenberg",
    aliases: ["nico hulkenberg", "hulkenberg"],
    summary: "consistent, stable and strong under braking",
    biasShift: { oversteer: -0.004, braking: 0.012, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Kevin Magnussen",
    aliases: ["kevin magnussen", "magnussen"],
    summary: "aggressive with a sharp front end",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.008, straights: 0.004 },
  },
  {
    name: "Kimi Antonelli",
    aliases: ["kimi antonelli", "andrea kimi antonelli", "antonelli"],
    summary: "sharp front end, strong rotation and qualifying pace",
    biasShift: { oversteer: 0.012, braking: 0.004, cornering: 0.01, straights: 0.006 },
  },
  {
    name: "Oliver Bearman",
    aliases: ["oliver bearman", "ollie bearman", "bearman"],
    summary: "smooth, strong braking and a stable rear",
    biasShift: { oversteer: -0.004, braking: 0.01, cornering: 0.006, traction: 0.008 },
  },
  {
    name: "Gabriel Bortoleto",
    aliases: ["gabriel bortoleto", "bortoleto"],
    summary: "smooth with a stable rear and strong traction",
    biasShift: { oversteer: -0.006, braking: 0.006, cornering: 0.006, traction: 0.01 },
  },
  {
    name: "Jack Doohan",
    aliases: ["jack doohan", "doohan"],
    summary: "smooth with a stable rear and strong traction",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.008 },
  },
  {
    name: "Isack Hadjar",
    aliases: ["isack hadjar", "hadjar"],
    summary: "sharp front end and aggressive rotation for qualifying",
    biasShift: { oversteer: 0.012, braking: 0.004, cornering: 0.01, straights: 0.004 },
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
    summary: "sharp front end, late braking and aggressive rotation",
    biasShift: { oversteer: 0.01, braking: 0.008, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Arvid Lindblad",
    aliases: ["arvid lindblad", "lindblad"],
    summary: "sharp front end, strong cornering and smooth inputs",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.01, traction: 0.004 },
  },

  // F2 2024 roster
  {
    name: "Victor Martins",
    aliases: ["victor martins", "martins"],
    summary: "sharp front end and strong one-lap pace",
    biasShift: { oversteer: 0.012, braking: 0.008, cornering: 0.01, straights: 0.002 },
  },
  {
    name: "Zak O'Sullivan",
    aliases: ["zak o sullivan", "zak osullivan", "o sullivan", "osullivan"],
    summary: "aggressive with a sharp front end",
    biasShift: { oversteer: 0.01, braking: 0.006, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Zane Maloney",
    aliases: ["zane maloney", "maloney"],
    summary: "stable rear and smooth inputs",
    biasShift: { oversteer: -0.008, braking: 0.006, cornering: 0.004, traction: 0.01 },
  },
  {
    name: "Ritomo Miyata",
    aliases: ["ritomo miyata", "miyata"],
    summary: "smooth with a stable rear and strong entry",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Jak Crawford",
    aliases: ["jak crawford", "crawford"],
    summary: "aggressive with a sharp front end and strong cornering",
    biasShift: { oversteer: 0.01, braking: 0.006, cornering: 0.01, straights: 0.002 },
  },
  {
    name: "Juan Manuel Correa",
    aliases: ["juan manuel correa", "correa"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.004, traction: 0.008 },
  },
  {
    name: "Kush Maini",
    aliases: ["kush maini", "maini"],
    summary: "consistent and stable under braking",
    biasShift: { oversteer: -0.004, braking: 0.012, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Dennis Hauger",
    aliases: ["dennis hauger", "hauger"],
    summary: "strong braking and consistent cornering",
    biasShift: { oversteer: 0.002, braking: 0.012, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Enzo Fittipaldi",
    aliases: ["enzo fittipaldi"],
    summary: "smooth with a stable rear and strong braking",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.008 },
  },
  {
    name: "Rafael Villagomez",
    aliases: ["rafael villagomez", "rafael villagómez", "villagomez"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Paul Aron",
    aliases: ["paul aron", "aron"],
    summary: "aggressive with a sharp front end and strong entry",
    biasShift: { oversteer: 0.012, braking: 0.006, cornering: 0.006, straights: 0.002 },
  },
  {
    name: "Amaury Cordeel",
    aliases: ["amaury cordeel", "cordeel"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.006, braking: 0.008, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Pepe Marti",
    aliases: ["pepe marti", "pepe martí", "josep maria marti", "josep maría martí", "jose maria marti", "marti"],
    summary: "confident rotation with strong braking and traction",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Richard Verschoor",
    aliases: ["richard verschoor", "verschoor"],
    summary: "late braking, smooth inputs and strong consistency",
    biasShift: { oversteer: -0.002, braking: 0.012, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Roman Stanek",
    aliases: ["roman stanek", "roman staněk", "stanek"],
    summary: "consistent and strong under braking",
    biasShift: { oversteer: -0.004, braking: 0.012, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Joshua Durksen",
    aliases: ["joshua durksen", "joshua dürksen", "joshua duerksen", "durksen", "duerksen"],
    summary: "aggressive with a sharp front end",
    biasShift: { oversteer: 0.008, braking: 0.006, cornering: 0.006, straights: 0.002 },
  },
  {
    name: "Taylor Barnard",
    aliases: ["taylor barnard", "barnard"],
    summary: "smooth with quick turn-in and strong overtaking",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.008, traction: 0.004 },
  },

  // F3 2024 roster
  {
    name: "Dino Beganovic",
    aliases: ["dino beganovic", "beganovic"],
    summary: "strong cornering and braking with quick adaptation",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Gabriele Mini",
    aliases: ["gabriele mini", "gabriele minì", "mini"],
    summary: "sharp front end and strong braking",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.006, straights: 0.002 },
  },
  {
    name: "Leonardo Fornaroli",
    aliases: ["leonardo fornaroli", "fornaroli"],
    summary: "consistent cornering with a stable rear",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.01, traction: 0.004 },
  },
  {
    name: "Sami Meguetounif",
    aliases: ["sami meguetounif", "meguetounif"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Santiago Ramos",
    aliases: ["santiago ramos", "ramos"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Tim Tramnitz",
    aliases: ["tim tramnitz", "tramnitz"],
    summary: "sharp front end and strong cornering",
    biasShift: { oversteer: 0.01, braking: 0.004, cornering: 0.008, straights: 0.002 },
  },
  {
    name: "Kacper Sztuka",
    aliases: ["kacper sztuka", "sztuka"],
    summary: "aggressive with strong braking",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.004, straights: 0.002 },
  },
  {
    name: "Alex Dunne",
    aliases: ["alex dunne", "alexander dunne", "dunne"],
    summary: "sharp front end and strong overtaking",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.006, straights: 0.002 },
  },
  {
    name: "Oliver Goethe",
    aliases: ["oliver goethe", "goethe"],
    summary: "consistent cornering and strong braking",
    biasShift: { oversteer: -0.002, braking: 0.012, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Sebastian Montoya",
    aliases: ["sebastian montoya", "sebastián montoya", "montoya"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.006, braking: 0.004, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Mari Boya",
    aliases: ["mari boya", "boya"],
    summary: "smooth with quick turn-in",
    biasShift: { oversteer: 0.004, braking: 0.004, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "Luke Browning",
    aliases: ["luke browning", "browning"],
    summary: "aggressive with strong cornering",
    biasShift: { oversteer: 0.008, braking: 0.002, cornering: 0.01, straights: 0.004 },
  },
  {
    name: "Martinius Stenshorne",
    aliases: ["martinius stenshorne", "stenshorne"],
    summary: "sharp front end and strong entry",
    biasShift: { oversteer: 0.008, braking: 0.006, cornering: 0.006, traction: 0.002 },
  },
  {
    name: "Cian Shields",
    aliases: ["cian shields", "shields"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Charlie Wurz",
    aliases: ["charlie wurz", "wurz"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.004, braking: 0.004, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Max Esterson",
    aliases: ["max esterson", "esterson"],
    summary: "strong braking and confident cornering",
    biasShift: { oversteer: 0.004, braking: 0.01, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "Matias Zagazeta",
    aliases: ["matias zagazeta", "matías zagazeta", "zagazeta"],
    summary: "aggressive with strong braking",
    biasShift: { oversteer: 0.006, braking: 0.01, cornering: 0.002, straights: 0.002 },
  },
  {
    name: "Noel Leon",
    aliases: ["noel leon", "noel león", "leon"],
    summary: "strong braking and overtaking with quick adaptation",
    biasShift: { oversteer: 0.006, braking: 0.01, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "Tommy Smith",
    aliases: ["tommy smith", "smith"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Sophia Florsch",
    aliases: ["sophia florsch", "sophia flörsch", "florsch"],
    summary: "smooth with a stable rear and quick adaptation",
    biasShift: { oversteer: -0.004, braking: 0.002, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Christian Mansell",
    aliases: ["christian mansell", "mansell"],
    summary: "consistent with strong braking and a stable rear",
    biasShift: { oversteer: -0.004, braking: 0.01, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Laurens van Hoepen",
    aliases: ["laurens van hoepen", "laurens vanhoepen", "van hoepen", "vanhoepen"],
    summary: "strong braking and confident turn-in",
    biasShift: { oversteer: 0.006, braking: 0.008, cornering: 0.006, straights: 0.002 },
  },
  {
    name: "Nikola Tsolov",
    aliases: ["nikola tsolov", "tsolov"],
    summary: "aggressive with quick turn-in",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.004, straights: 0.002 },
  },
  {
    name: "Tasanapol Inthraphuvasak",
    aliases: ["tasanapol inthraphuvasak", "inthraphuvasak"],
    summary: "aggressive with a sharp front end",
    biasShift: { oversteer: 0.008, braking: 0.004, cornering: 0.004, straights: 0.002 },
  },
  {
    name: "Nikita Bedrin",
    aliases: ["nikita bedrin", "bedrin"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.004, braking: 0.002, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Joshua Dufek",
    aliases: ["joshua dufek", "dufek"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Callum Voisin",
    aliases: ["callum voisin", "voisin"],
    summary: "strong cornering with a stable rear",
    biasShift: { oversteer: 0.002, braking: 0.004, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Piotr Wisnicki",
    aliases: ["piotr wisnicki", "piotr wiśnicki", "wisnicki"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Joseph Loake",
    aliases: ["joseph loake", "loake"],
    summary: "strong braking with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.01, cornering: 0.004, traction: 0.006 },
  },

  // Non-racing F1 affiliates and real-life free agents
  {
    name: "Abbi Pulling",
    aliases: ["abbi pulling", "pulling"],
    summary: "smooth and consistent with a stable rear",
    biasShift: { oversteer: -0.006, braking: 0.004, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Antonio Giovinazzi",
    aliases: ["antonio giovinazzi", "giovinazzi"],
    summary: "consistent and smooth with strong braking",
    biasShift: { oversteer: -0.004, braking: 0.01, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Aurelia Nobels",
    aliases: ["aurelia nobels", "nobels"],
    summary: "stable and smooth under braking",
    biasShift: { oversteer: -0.002, braking: 0.006, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Ayumu Iwasa",
    aliases: ["ayumu iwasa", "iwasa"],
    summary: "smooth and consistent with strong cornering",
    biasShift: { oversteer: -0.004, braking: 0.008, cornering: 0.01, traction: 0.006 },
  },
  {
    name: "Bianca Bustamante",
    aliases: ["bianca bustamante", "bustamante"],
    summary: "smooth with strong braking",
    biasShift: { oversteer: 0, braking: 0.008, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Carrie Schreiner",
    aliases: ["carrie schreiner", "schreiner"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.002, traction: 0.002 },
  },
  {
    name: "Chloe Chambers",
    aliases: ["chloe chambers", "chambers"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Felipe Drugovich",
    aliases: ["felipe drugovich", "drugovich"],
    summary: "strong cornering and entry with late braking",
    biasShift: { oversteer: 0.008, braking: 0.01, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Frederik Vesti",
    aliases: ["frederik vesti", "vesti"],
    summary: "late braking, strong cornering and traction",
    biasShift: { oversteer: 0.004, braking: 0.014, cornering: 0.008, traction: 0.008 },
  },
  {
    name: "Jessica Hawkins",
    aliases: ["jessica hawkins", "hawkins"],
    summary: "quick reactions with a stable rear",
    biasShift: { oversteer: 0, braking: 0.004, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Kabir Anurag",
    aliases: ["kabir anurag", "anurag"],
    summary: "aggressive with a stable rear",
    biasShift: { oversteer: 0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Kean Nakamura-Berta",
    aliases: ["kean nakamura berta", "kean nakamura-berta", "nakamura berta"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Lena Buhler",
    aliases: ["lena buhler", "lena bühler", "buhler"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Maya Weug",
    aliases: ["maya weug", "weug"],
    summary: "smooth with strong braking and cornering",
    biasShift: { oversteer: 0.002, braking: 0.008, cornering: 0.006, traction: 0.004 },
  },
  {
    name: "Mick Schumacher",
    aliases: ["mick schumacher", "schumacher"],
    summary: "strong reactions and braking with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.01, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Nicola Lacorte",
    aliases: ["nicola lacorte", "lacorte"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.002, traction: 0.004 },
  },
  {
    name: "Pato O'Ward",
    aliases: ["pato o ward", "pato o'ward", "o ward", "oward"],
    summary: "strong cornering, accuracy and defending",
    biasShift: { oversteer: 0.002, braking: 0.006, cornering: 0.01, traction: 0.004 },
  },
  {
    name: "Pietro Fittipaldi",
    aliases: ["pietro fittipaldi", "fittipaldi"],
    summary: "accurate with strong cornering",
    biasShift: { oversteer: 0, braking: 0.006, cornering: 0.008, traction: 0.006 },
  },
  {
    name: "Robert Shwartzman",
    aliases: ["robert shwartzman", "shwartzman"],
    summary: "late braking, strong reactions and confident cornering",
    biasShift: { oversteer: 0.004, braking: 0.012, cornering: 0.008, traction: 0.006 },
  },
  {
    name: "Ryo Hirakawa",
    aliases: ["ryo hirakawa", "hirakawa"],
    summary: "late braking, smooth inputs and strong cornering",
    biasShift: { oversteer: 0.002, braking: 0.012, cornering: 0.006, traction: 0.006 },
  },
  {
    name: "Stoffel Vandoorne",
    aliases: ["stoffel vandoorne", "vandoorne"],
    summary: "accurate and smooth with strong cornering",
    biasShift: { oversteer: -0.002, braking: 0.006, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Theo Pourchaire",
    aliases: ["theo pourchaire", "théo pourchaire", "pourchaire"],
    summary: "strong cornering and braking with confident entry",
    biasShift: { oversteer: 0.006, braking: 0.01, cornering: 0.008, traction: 0.004 },
  },
  {
    name: "Tina Hausmann",
    aliases: ["tina hausmann", "hausmann"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.002, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Ugo Ugochukwu",
    aliases: ["ugo ugochukwu", "ugochukwu"],
    summary: "quick reactions with a stable rear",
    biasShift: { oversteer: 0, braking: 0.002, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Hamda Al Qubaisi",
    aliases: ["hamda al qubaisi", "hamda alqubaisi", "hamda"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.004, traction: 0.006 },
  },
  {
    name: "Amna Al Qubaisi",
    aliases: ["amna al qubaisi", "amna alqubaisi", "amna"],
    summary: "quick reactions with a stable rear",
    biasShift: { oversteer: 0, braking: 0.002, cornering: 0.002, traction: 0.006 },
  },
  {
    name: "Emely de Heus",
    aliases: ["emely de heus", "emely deheus", "de heus", "deheus"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.002, traction: 0.006 },
  },
  {
    name: "James Hedley",
    aliases: ["james hedley", "hedley"],
    summary: "smooth with a stable rear",
    biasShift: { oversteer: -0.002, braking: 0.004, cornering: 0.004, traction: 0.004 },
  },
  {
    name: "Tuukka Taponen",
    aliases: ["tuukka taponen", "taponen"],
    summary: "clean and strong through cornering",
    biasShift: { oversteer: 0.002, braking: 0.006, cornering: 0.008, traction: 0.004 },
  },
];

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
 * Applies a known driver's preference to a starting setup. Returns the base
 * setup unchanged and preference null when the name is not in the table.
 */
export function startingSetupForDriver(params: {
  ranges: FmParamRange[];
  baseSetup: Record<FmSetupParamKey, number>;
  driverName?: string | null;
}): { setup: Record<FmSetupParamKey, number>; preference: FmDriverPreference | null } {
  const { ranges, baseSetup, driverName } = params;
  const preference = knownDriverPreferenceFor(driverName);
  if (!preference) return { setup: baseSetup, preference: null };

  const rbk = rangesByKey(ranges);
  const out = {} as Record<FmSetupParamKey, number>;
  for (const key of FM_SETUP_PARAM_ORDER) {
    const range = rbk[key];
    const baseNorm = rawToNormalized(baseSetup[key], range);
    const inverseRow = CAR_SETUP_EFFECT[key];
    const rawShift = FM_BIAS_ORDER.reduce(
      (sum, biasKey, idx) => sum + inverseRow[idx] * (preference.biasShift[biasKey] ?? 0),
      0,
    );
    const shift = Math.max(
      -MAX_DRIVER_PREFERENCE_SHIFT,
      Math.min(MAX_DRIVER_PREFERENCE_SHIFT, rawShift),
    );
    const targetNorm = Math.max(0, Math.min(1, baseNorm + shift));
    const stepIndex = Math.round(targetNorm * stepsFor(range));
    out[key] = Number(stepIndexToRaw(stepIndex, range).toFixed(4));
  }
  return { setup: out, preference };
}
