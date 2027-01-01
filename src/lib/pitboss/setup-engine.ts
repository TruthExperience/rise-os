// File: src/lib/pitboss/setup-engine.ts
//
// Pure aggregation logic for turning multiple community/driver setup
// submissions into a single recommended setup, plus deterministic and
// LLM-driven delta layers on top. No Supabase calls in here — routes fetch
// rows and pass them in, which keeps this testable and reusable.

import {
  TYRE_CHOICE_LABELS,
  isTyreCompound,
  type TyreChoiceRule,
  type TyreCompound,
} from "./tyre-choice";

export { TYRE_CHOICE_LABELS, getTyreChoiceRule, isTyreCompound } from "./tyre-choice";
export type { TyreChoiceRule, TyreCompound } from "./tyre-choice";

export type SessionType = "race" | "qualifying" | "sprint" | "time_trial" | "practice";

export interface ParamRange {
  param_key: string;
  param_group: string;
  min_value: number;
  max_value: number;
  // Nullable because pitboss.setup_parameter_ranges genuinely has gaps —
  // several car classes (F1_2026, F1_2023 as of Aug 2026) have no
  // default_value seeded yet for ANY param. This used to be typed as a
  // required `number`, which forced fetchParamRanges to coerce a real
  // null into Number(null) === 0 to satisfy the type. That silently fed
  // 0 into buildRecommendation's "class_default" fallback below, which
  // clamp() then floors to min_value for any range where min > 0 (true
  // for every param in this table) — so an untouched, brand-new car
  // class with no submissions yet was confidently serving "every
  // parameter at its absolute minimum" as its recommended setup, with no
  // indication anything was missing. See buildRecommendation's fallback
  // chain below for the real fix.
  default_value: number | null;
  step: number;
  unit: string;
}

export interface TrackOverride {
  param_key: string;
  override_min: number | null;
  override_max: number | null;
  override_default: number | null;
  weight: number | null;
  basis: string | null;
}

export interface SetupSubmissionInput {
  id: string;
  league_id: string | null;
  setup_values: Record<string, number>;
  confidence: number; // 0-1
  verified: boolean;
  source_name: string | null;
  source_url: string | null;
  /**
   * "telemetry" for rows auto-created from an uploaded lap; null/undefined
   * for manual, admin and web submissions. Used only to collapse per-lap
   * telemetry rows into one vote per distinct setup.
   */
  source?: string | null;
  /** Fastest valid lap that ran this setup, when known (telemetry rows). */
  lap_time_seconds?: number | null;
}

export interface ParamContributor {
  submission_id: string;
  source_name: string | null;
  value: number;
  weight: number;
}

export interface ParamRationale {
  value: number;
  unit: string;
  origin:
    | "weighted_average"
    | "override_default"
    | "class_default"
    // Used when range.default_value itself is null (car class has no
    // seeded default for this param yet) — falls back to the midpoint of
    // min/max rather than silently landing on min via clamp(0, min, max).
    // See ParamRange.default_value's comment for the bug this replaced.
    | "range_midpoint"
    | "feedback_adjusted"
    | "trait_adjusted"
    | "session_adjusted"
    | "track_archetype"
    | "performance_adjusted"
    | "telemetry_adjusted"
    | "time_gain_adjusted"
    | "weather_adjusted"
    | "tyre_choice_adjusted"
    | "coach_adjusted";
  override_applied: boolean;
  contributors: ParamContributor[];
  /**
   * Value the blend produced before any adjustment layer ran. Set the first
   * time a layer moves this param.
   */
  baseline_value?: number;
  /**
   * Every layer that moved this value, in the order they ran. `adjustment`
   * below is kept equal to the last entry so existing readers still work.
   */
  adjustments?: ParamAdjustment[];
  adjustment?: {
    delta: number;
    reason: string;
    clamped: boolean;
  };
}

export interface ParamAdjustment {
  /** Short human name of the layer that moved the value. */
  layer: string;
  delta: number;
  reason: string;
  clamped: boolean;
}

export interface GeneratedRecommendation {
  generated_setup: Record<string, number>;
  rationale: Record<string, ParamRationale>;
  confidence: number;
  baseline_used: boolean;
  model: string;
  /**
   * Moves a base setup layer wanted to make on a slider parc fermé does not
   * allow. Those sliders keep the base setup value. Only set when parc fermé
   * is on.
   */
  parc_ferme_held_back?: ParcFermeHeldBackMove[];
  /**
   * Set when the setup was built with parc fermé on. A feedback step on this
   * recommendation keeps the same parc fermé rule even if its client does not
   * send the flag.
   */
  parc_ferme?: boolean;
  /**
   * One-line balance read from the driver's own uploaded telemetry (for
   * example "Your car pushes on corner entry in 3 corners"). Null when there
   * is no corner data to read.
   */
  balance_diagnosis?: string | null;
  /**
   * Concrete on-track test plan: the two or three values worth changing on
   * the next run and the lap-time signal to look for. Null when there is
   * nothing measured to test.
   */
  test_plan?: TestPlanStep[] | null;
  /**
   * The driver's kept/reverted marks for the test plan steps after the next
   * run. Null when nothing is marked.
   */
  test_plan_results?: TestPlanResult[] | null;
  /**
   * Each telemetry setup ranked by its fastest lap, with the time gap to the
   * best setup. Empty when no telemetry setups exist.
   */
  ranked_setups?: RankedTelemetrySetup[] | null;
}

export type TestPlanResultOutcome = 'kept' | 'reverted';

export interface TestPlanResult {
  param_key: string;
  outcome: TestPlanResultOutcome;
  /** ISO time the driver marked this step. */
  marked_at: string;
}

export interface TestPlanStep {
  param_key: string;
  /** Current value on the generated setup. */
  from: number;
  /** Value to try on the next run. */
  to: number;
  /** The measured reason this value is worth trying. */
  reason: string;
}

/**
 * Turn the driver's kept/reverted test plan marks into past-feedback notes.
 * A kept step asks for the step's direction (high confidence); a reverted
 * step asks for the opposite direction (medium confidence) so the generator
 * stops proposing a change the driver undid. Steps with equal from/to or
 * unknown keys produce no note.
 */
export function testPlanResultAdjustments(
  testPlan: unknown,
  results: unknown
): TrackFeedbackNote[] {
  if (!Array.isArray(testPlan) || !Array.isArray(results)) return [];
  const steps = new Map<string, { from: number; to: number }>();
  for (const step of testPlan) {
    if (!step || typeof step !== 'object') continue;
    const s = step as Record<string, unknown>;
    if (typeof s.param_key !== 'string') continue;
    if (typeof s.from !== 'number' || !Number.isFinite(s.from)) continue;
    if (typeof s.to !== 'number' || !Number.isFinite(s.to)) continue;
    steps.set(s.param_key, { from: s.from, to: s.to });
  }
  const notes: TrackFeedbackNote[] = [];
  const seen = new Set<string>();
  for (const result of results) {
    if (!result || typeof result !== 'object') continue;
    const r = result as Record<string, unknown>;
    if (typeof r.param_key !== 'string' || seen.has(r.param_key)) continue;
    if (r.outcome !== 'kept' && r.outcome !== 'reverted') continue;
    const step = steps.get(r.param_key);
    if (!step) continue;
    const delta = Number((step.to - step.from).toFixed(2));
    if (delta === 0) continue;
    seen.add(r.param_key);
    notes.push({
      param_key: r.param_key,
      delta: r.outcome === 'kept' ? delta : -delta,
      confidence: r.outcome === 'kept' ? 'high' : 'medium',
    });
  }
  return notes;
}

export interface RankedTelemetrySetup {
  rank: number;
  best_lap_seconds: number;
  /** Seconds slower than the fastest setup in the same bucket. */
  gap_seconds: number;
  laps: number;
  setup_values: Record<string, number>;
}

const MODEL_TAG = "weighted-average-v1";

function decimalsFor(step: number): number {
  const s = step.toString();
  const i = s.indexOf(".");
  return i === -1 ? 0 : s.length - i - 1;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Snap a value to the param's slider step, staying inside [min, max].
 *
 * `max` is optional so existing callers that only care about the grid still
 * work, but every engine call site passes it: when step does not divide
 * (max - min) evenly — e.g. min 0, max 2.3, step 0.5 — snapping the clamped
 * max rounds UP to 2.5, which is outside the range the setup screen accepts.
 * The value is stepped back inside instead of being served illegal.
 */
export function roundToStep(
  value: number,
  min: number,
  step: number,
  max?: number
): number {
  if (!Number.isFinite(value)) return value;
  if (step <= 0 || !Number.isFinite(step)) return value;

  const steps = Math.round((value - min) / step);
  let result = Number((min + steps * step).toFixed(decimalsFor(step)));

  if (typeof max === "number" && Number.isFinite(max)) {
    if (result > max) {
      result = Number((result - step).toFixed(decimalsFor(step)));
    }
    if (result < min) return min;
    if (result > max) return max;
  }

  return result;
}

/**
 * The effective legal range for a param: its class range, narrowed or widened
 * by an optional track override.
 *
 * Every layer used to compute `override?.override_min ?? range.min_value`
 * inline, which trusted the override row completely. Overrides can be
 * one-sided (only a min, only a max), and a pair whose min sits above its max
 * made min > max, so clamp() pinned every value to one end of the range. Each
 * side falls back to the class bound on its own, and an inverted pair is
 * swapped rather than allowed to invert the clamp.
 */
export function resolveBounds(
  range: ParamRange,
  override?: TrackOverride | null
): { min: number; max: number } {
  const finite = (v: number | null | undefined): v is number =>
    typeof v === "number" && Number.isFinite(v);

  let min = finite(override?.override_min) ? override.override_min : range.min_value;
  let max = finite(override?.override_max) ? override.override_max : range.max_value;
  if (min > max) [min, max] = [max, min];

  return { min, max };
}

function submissionWeight(
  sub: SetupSubmissionInput,
  requestingLeagueId: string | null
): number {
  let weight = Math.max(sub.confidence, 0.01);
  if (sub.verified) weight *= 1.5;
  if (requestingLeagueId && sub.league_id === requestingLeagueId) weight *= 1.3;
  return weight;
}

/**
 * Collapse per-lap telemetry submissions to one vote per distinct setup, so a
 * setup that was simply run for more laps cannot outvote a faster setup. The
 * kept vote is the fastest lap on that setup, and it keeps its confidence and
 * verified weight. Non-telemetry submissions pass through unchanged.
 */
/**
 * Each telemetry setup ranked by its fastest valid lap, with the time gap to
 * the best setup. Used to tell the driver what a change is worth in seconds,
 * not just which setup was fastest.
 */
function rankTelemetrySetups(submissions: SetupSubmissionInput[]): RankedTelemetrySetup[] {
  const bySetup = new Map<string, { values: Record<string, number>; best: number; laps: number }>();
  for (const sub of submissions) {
    if (sub.source !== "telemetry") continue;
    const signature = setupSignature(sub.setup_values);
    const lap = sub.lap_time_seconds;
    if (!signature || typeof lap !== "number" || !Number.isFinite(lap) || lap <= 0) continue;
    const prior = bySetup.get(signature);
    if (!prior) {
      bySetup.set(signature, { values: sub.setup_values, best: lap, laps: 1 });
    } else {
      prior.laps += 1;
      if (lap < prior.best) prior.best = lap;
    }
  }
  const ordered = Array.from(bySetup.values()).sort((a, b) => a.best - b.best);
  const fastest = ordered[0]?.best ?? 0;
  return ordered.map((entry, i) => ({
    rank: i + 1,
    best_lap_seconds: Number(entry.best.toFixed(3)),
    gap_seconds: Number((entry.best - fastest).toFixed(3)),
    laps: entry.laps,
    setup_values: entry.values,
  }));
}

/**
 * One vote per distinct setup, from every source. Uploads of the same setup
 * (same param values) become one submission, so ten uploads of one setup
 * cannot outweigh one upload of another. Within a group the telemetry
 * submission with the fastest valid lap wins; otherwise the strongest
 * submission (highest weight) wins. Rows with no usable values are kept as
 * they are, each on its own.
 */
function collapseSubmissionsBySetup(
  submissions: SetupSubmissionInput[],
  requestingLeagueId: string | null
): SetupSubmissionInput[] {
  const groups = new Map<string, SetupSubmissionInput[]>();
  const rest: SetupSubmissionInput[] = [];
  for (const sub of submissions) {
    const signature = setupSignature(sub.setup_values);
    if (!signature) {
      rest.push(sub);
      continue;
    }
    const group = groups.get(signature);
    if (group) group.push(sub);
    else groups.set(signature, [sub]);
  }

  const telemetry: SetupSubmissionInput[] = [];
  for (const members of groups.values()) {
    const telemetryWithLap = members.filter(
      (s) =>
        s.source === "telemetry" &&
        typeof s.lap_time_seconds === "number" &&
        Number.isFinite(s.lap_time_seconds) &&
        s.lap_time_seconds > 0
    );
    if (telemetryWithLap.length > 0) {
      // Telemetry reps are set aside here and pushed below with their lap-time
      // speed boost; pushing them here too would give the setup two votes.
      telemetry.push(
        telemetryWithLap.reduce((best, s) =>
          (s.lap_time_seconds as number) < (best.lap_time_seconds as number) ? s : best
        )
      );
      continue;
    }
    rest.push(
      members.reduce((best, s) =>
        submissionWeight(s, requestingLeagueId) > submissionWeight(best, requestingLeagueId) ? s : best
      )
    );
  }
  // Rank by lap time only when there is more than one setup to compare, and
  // only when the setups actually produced different lap times. With a single
  // setup there is nothing to rank against, so it enters with its own weight.
  const lapTimes = telemetry
    .map((s) => s.lap_time_seconds as number)
    .sort((a, b) => a - b);
  const slowest = lapTimes[lapTimes.length - 1] ?? 0;
  const fastest = lapTimes[0] ?? 0;
  const spread = slowest - fastest;
  for (const sub of telemetry) {
    const lap = sub.lap_time_seconds as number;
    // Fastest setup gets a 1.5x boost, slowest 1x, linear in between. The
    // 0.5s cap means a huge gap in a thin bucket cannot make one outlier
    // setup dominate the blend. The boost is applied to the confidence
    // field, which submissionWeight turns into the vote weight; verified
    // and league boosts still apply on top.
    const relative = spread > 0.001 ? clamp((slowest - lap) / Math.min(spread, 0.5), 0, 1) : 0;
    const speedFactor = 1 + 0.5 * relative;
    rest.push({ ...sub, confidence: Math.min(1, (sub.confidence || 0.01) * speedFactor) });
  }
  return rest;
}

export function buildRecommendation(params: {
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  submissions: SetupSubmissionInput[];
  requestingLeagueId: string | null;
}): GeneratedRecommendation {
  const { paramRanges, overrides, submissions, requestingLeagueId } = params;

  // Telemetry laps arrive as one submission per lap, and the public sites are
  // saved one row per upload. Collapse every source to one vote per distinct
  // setup, weighted by how fast its best lap was, so duplicate uploads of one
  // setup cannot outvote another setup.
  const effectiveSubmissions = collapseSubmissionsBySetup(submissions, requestingLeagueId);

  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const generated_setup: Record<string, number> = {};
  const rationale: Record<string, ParamRationale> = {};
  // Submissions that actually put a usable value into at least one param.
  // `baseline_used` and the confidence figure are derived from this set, not
  // from `submissions.length`: a submission whose setup_values is empty (or
  // whose values were all rejected below) contributes nothing to the setup, so
  // counting it would label a pure class-default baseline as data-backed and
  // suppress the track-archetype starter that exists for exactly that case.
  const contributingSubmissionIds = new Set<string>();

  for (const range of paramRanges) {
    const override = overrideByKey.get(range.param_key);
    const { min, max } = resolveBounds(range, override);

    const contributors: ParamContributor[] = [];
    let weightedSum = 0;
    let weightTotal = 0;

    for (const sub of effectiveSubmissions) {
      const raw = sub.setup_values?.[range.param_key];
      if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
      // A value outside the car class's own legal range cannot be a setting
      // this car has (stale unit, mis-keyed capture, a range that has since
      // been tightened). Letting one through drags the average to a value the
      // setup screen rejects entirely.
      if (raw < range.min_value || raw > range.max_value) continue;
      const w = submissionWeight(sub, requestingLeagueId);
      if (!Number.isFinite(w) || w <= 0) continue;
      weightedSum += raw * w;
      weightTotal += w;
      contributingSubmissionIds.add(sub.id);
      contributors.push({
        submission_id: sub.id,
        source_name: sub.source_name,
        value: raw,
        weight: Number(w.toFixed(3)),
      });
    }

    let rawValue: number;
    let origin: ParamRationale["origin"];

    if (weightTotal > 0) {
      rawValue = weightedSum / weightTotal;
      origin = "weighted_average";
    } else if (override?.override_default != null) {
      rawValue = override.override_default;
      origin = "override_default";
    } else if (range.default_value != null) {
      rawValue = range.default_value;
      origin = "class_default";
    } else {
      // No submissions, no override, and no seeded default for this car
      // class/param — land on the midpoint of the valid range rather than
      // falling through to 0 (which clamp() would floor to min_value,
      // presenting an untouched car class's "recommendation" as every
      // param pinned to its absolute minimum with no indication that's
      // an artifact rather than a real baseline).
      rawValue = (min + max) / 2;
      origin = "range_midpoint";
    }

    const clamped = clamp(rawValue, min, max);
    const finalValue = roundToStep(clamped, min, range.step, max);

    generated_setup[range.param_key] = finalValue;
    rationale[range.param_key] = {
      value: finalValue,
      unit: range.unit,
      origin,
      override_applied: Boolean(override),
      contributors,
    };
  }

  const baseline_used = contributingSubmissionIds.size === 0;

  let confidence: number;
  if (baseline_used) {
    confidence = 0.2;
  } else {
    const contributing = submissions.filter((s) => contributingSubmissionIds.has(s.id));
    const avgConfidence =
      contributing.reduce((sum, s) => sum + (Number.isFinite(s.confidence) ? s.confidence : 0), 0) /
      contributing.length;
    const anyVerified = contributing.some((s) => s.verified);
    confidence = clamp(
      avgConfidence + 0.05 * (contributing.length - 1) + (anyVerified ? 0.1 : 0),
      0,
      0.95
    );
  }

  return {
    generated_setup,
    rationale,
    confidence: Number(confidence.toFixed(2)),
    baseline_used,
    model: MODEL_TAG,
    ranked_setups: rankTelemetrySetups(submissions),
  };
}

// ---------------------------------------------------------------------------
// Shared delta-application core
// ---------------------------------------------------------------------------
//
// The LLM feedback loop, the deterministic team/driver trait bias, the
// deterministic session-type bias, and the telemetry performance bias all
// move a generated setup by applying a per-param delta on top of the
// current value, through the exact same clamp/round/override pipeline.

export interface DeltaAdjustment {
  param_key: string;
  delta: number;
  reason: string;
}

function applyDeltas(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  adjustments: DeltaAdjustment[];
  origin: ParamRationale["origin"];
  maxDeltaFraction: number;
  modelSuffix: string;
  confidenceMultiplier: number;
  /** Short human name of this layer, stored on every move it makes. */
  layer: string;
}): GeneratedRecommendation {
  const {
    base,
    paramRanges,
    overrides,
    adjustments,
    origin,
    maxDeltaFraction,
    modelSuffix,
    confidenceMultiplier,
    layer,
  } = params;

  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));

  // Several layers can name the same param in one call (the LLM feedback layer
  // in particular can return two deltas for one slider). Keying a Map by
  // param_key kept only the last one and silently discarded the rest; adding
  // them is what "apply every adjustment" means.
  const combined = new Map<string, { delta: number; reasons: string[] }>();
  for (const adj of adjustments) {
    if (!adj || typeof adj.param_key !== "string") continue;
    if (typeof adj.delta !== "number" || !Number.isFinite(adj.delta)) continue;
    const entry = combined.get(adj.param_key) ?? { delta: 0, reasons: [] };
    entry.delta += adj.delta;
    if (adj.reason) entry.reasons.push(adj.reason);
    combined.set(adj.param_key, entry);
  }

  const generated_setup: Record<string, number> = { ...base.generated_setup };
  const rationale: Record<string, ParamRationale> = { ...base.rationale };

  for (const [key, { delta: requestedDelta, reasons }] of combined) {
    const range = rangeByKey.get(key);
    const priorRationale = base.rationale[key];
    if (!range || !priorRationale) continue;

    const override = overrideByKey.get(key);
    const { min, max } = resolveBounds(range, override);
    const span = max - min;
    const deltaCap = span * maxDeltaFraction;

    const cappedDelta = clamp(requestedDelta, -deltaCap, deltaCap);
    const wasCapped = cappedDelta !== requestedDelta;

    const currentValue = generated_setup[key] ?? range.default_value ?? (min + max) / 2;
    const proposed = currentValue + cappedDelta;
    const clampedToRange = clamp(proposed, min, max);
    const finalValue = roundToStep(clampedToRange, min, range.step, max);
    const clampedOverall = wasCapped || clampedToRange !== proposed;

    generated_setup[key] = finalValue;
    const entry: ParamAdjustment = {
      layer,
      delta: Number((finalValue - currentValue).toFixed(decimalsFor(range.step))),
      reason: reasons.join("; "),
      clamped: clampedOverall,
    };
    rationale[key] = {
      ...priorRationale,
      value: finalValue,
      origin,
      baseline_value: priorRationale.baseline_value ?? currentValue,
      adjustments: [...(priorRationale.adjustments ?? []), entry],
      adjustment: {
        delta: entry.delta,
        reason: entry.reason,
        clamped: entry.clamped,
      },
    };
  }

  const confidence = base.baseline_used
    ? base.confidence
    : Number(clamp(base.confidence * confidenceMultiplier, 0.1, 0.95).toFixed(2));

  return {
    ...base,
    generated_setup,
    rationale,
    confidence,
    baseline_used: base.baseline_used,
    model: `${base.model}+${modelSuffix}`,
  };
}

// ---------------------------------------------------------------------------
// Feedback-driven adjustment (LLM)
// ---------------------------------------------------------------------------

const MAX_FEEDBACK_DELTA_FRACTION = 0.25;

// ---------------------------------------------------------------------------
// Correction limits (shared by every layer that corrects the car balance)
// ---------------------------------------------------------------------------
//
// A background correction layer (past feedback, balance target, telemetry
// corner move) makes at most two moves: a primary parameter and one helper
// (which also serves as the substitute when the primary is already at its
// limit). A direct driver complaint is not capped here: it moves every slider
// the feedback names that can legally move (see planComplaintMoves). The base
// blend itself is not capped: it blends whole setups, not single fixes.

/** Most moves one background correction layer may make. */
export const MAX_CORRECTION_MOVES = 2;

// Parameters that background layers (past driver feedback, balance target)
// must not move on their own: brake pressure, camber, toe and the four tyre
// pressures. A direct driver complaint (feedback route) or a measured tyre
// signal (left/right temperature split in the telemetry insight layer) can
// still ask for them.
const PROTECTED_BACKGROUND_PARAMS = new Set([
  "brake_pressure",
  "front_camber",
  "rear_camber",
  "front_toe_out",
  "rear_toe_in",
  "front_left_tyre_pressure",
  "front_right_tyre_pressure",
  "rear_left_tyre_pressure",
  "rear_right_tyre_pressure",
]);

export function isProtectedBackgroundParam(paramKey: string): boolean {
  return PROTECTED_BACKGROUND_PARAMS.has(paramKey);
}

// ---------------------------------------------------------------------------
// Parc fermé (race with parc fermé rules on)
// ---------------------------------------------------------------------------
//
// After qualifying the car is in parc fermé: only the front wing aero, the
// on/off-throttle differential, the front brake bias and the four tyre
// pressures may change. Every change the base setup layers would make on any
// other slider is held back, and the held-back moves are reported so the
// driver can see what the setup would have changed.

export const PARC_FERME_ALLOWED_PARAMS = new Set([
  "front_wing_aero",
  "diff_adjustment_on_throttle",
  "diff_adjustment_off_throttle",
  "front_brake_bias",
  "front_left_tyre_pressure",
  "front_right_tyre_pressure",
  "rear_left_tyre_pressure",
  "rear_right_tyre_pressure",
]);

export function isParcFermeAllowedParam(paramKey: string): boolean {
  return PARC_FERME_ALLOWED_PARAMS.has(paramKey);
}

export interface ParcFermeHeldBackMove {
  param_key: string;
  /** Value of the slider before the base setup layers moved it. */
  from: number;
  /** Value the base setup layers would have set. */
  to: number;
  layer: string;
}

export interface ParcFermeResult {
  setup: GeneratedRecommendation;
  /** Moves a base layer made on a slider parc fermé does not allow. */
  held_back: ParcFermeHeldBackMove[];
}

/**
 * Apply parc fermé to a setup that already has the base layers on top. A
 * slider outside the allowed list goes back to the value it had before the
 * base layers. The held-back moves are also written to parc_ferme_held_back
 * on the setup, so every call adds to the same list.
 */
export function applyParcFerme(params: {
  baseSetup: GeneratedRecommendation;
  current: GeneratedRecommendation;
}): ParcFermeResult {
  const { baseSetup, current } = params;
  const generated_setup: Record<string, number> = { ...current.generated_setup };
  const rationale: Record<string, ParamRationale> = { ...current.rationale };
  const held_back: ParcFermeHeldBackMove[] = [];

  const keys = new Set([
    ...Object.keys(generated_setup),
    ...Object.keys(baseSetup.generated_setup),
  ]);
  for (const key of keys) {
    if (isParcFermeAllowedParam(key)) continue;
    const original = baseSetup.generated_setup[key];
    const now = generated_setup[key];
    if (typeof original !== "number" || typeof now !== "number" || original === now) continue;

    const baseRationale = baseSetup.rationale[key];
    const priorAdjustments = current.rationale[key]?.adjustments ?? [];
    held_back.push({
      param_key: key,
      from: original,
      to: now,
      layer: priorAdjustments[priorAdjustments.length - 1]?.layer ?? "",
    });
    generated_setup[key] = original;
    if (rationale[key]) {
      rationale[key] = {
        ...rationale[key],
        value: original,
        origin: baseRationale?.origin ?? rationale[key].origin,
        baseline_value: baseRationale?.baseline_value ?? original,
        adjustments: undefined,
        adjustment: undefined,
      };
    }
  }

  if (held_back.length === 0) return { setup: current, held_back };

  return {
    setup: {
      ...current,
      generated_setup,
      rationale,
      model: `${current.model}+parc-ferme-v1`,
      parc_ferme_held_back: [...(current.parc_ferme_held_back ?? []), ...held_back],
    },
    held_back,
  };
}

export type BalanceEffect =
  | "front_grip"
  | "rear_grip"
  | "max_downforce"
  | "more_downforce"
  | "more_top_speed"
  | "max_top_speed";

export interface BalanceEffectCandidate {
  param_key: string;
  /** +1 raises the slider, -1 lowers it. */
  sign: 1 | -1;
  /** Share of the legal span a weight-based layer moves. */
  fraction: number;
  /** Relative strength (0..1) for the step-based corner moves. */
  strength: number;
  reason: string;
}

// Ordered fixes for the two balance problems, strongest first. The first two
// usable entries are the normal fix; the rest replace one that is already at
// its limit (no value left in the wanted direction).
//
// Every slider that can change the balance has an entry in BOTH lists, one
// direction each, so feedback can reach it and an at-limit move always has a
// substitute. The only setup sliders left out are ballast and fuel load (not
// balance settings) and brake pressure (braking force, not balance). The
// protected sliders (camber, toe, tyre pressures) sit at the end of each list:
// background layers skip them, while a direct complaint can still use them.
export const BALANCE_EFFECT_CANDIDATES: Record<BalanceEffect, BalanceEffectCandidate[]> = {
  front_grip: [
    { param_key: "front_wing_aero", sign: 1, fraction: 0.12, strength: 0.5, reason: "front wing up gives the front more grip" },
    { param_key: "front_arb", sign: -1, fraction: 0.12, strength: 0.4, reason: "a softer front anti-roll bar gives the front more grip" },
    { param_key: "diff_adjustment_on_throttle", sign: -1, fraction: 0.06, strength: 0.3, reason: "less locking on throttle helps the car rotate" },
    { param_key: "front_brake_bias", sign: -1, fraction: 0.04, strength: 0.25, reason: "less front brake bias helps the car turn in" },
    { param_key: "front_suspension", sign: 1, fraction: 0.05, strength: 0.25, reason: "softer front springs give the front more grip" },
    { param_key: "rear_wing_aero", sign: -1, fraction: 0.1, strength: 0.35, reason: "less rear wing moves the balance to the front" },
    { param_key: "rear_arb", sign: 1, fraction: 0.08, strength: 0.3, reason: "a stiffer rear anti-roll bar gives the car more rotation" },
    { param_key: "diff_adjustment_off_throttle", sign: -1, fraction: 0.06, strength: 0.3, reason: "less locking off throttle lets the car rotate on entry" },
    { param_key: "front_ride_height", sign: -1, fraction: 0.05, strength: 0.3, reason: "lower front ride height gives the front more downforce" },
    { param_key: "rear_ride_height", sign: 1, fraction: 0.05, strength: 0.25, reason: "raising the rear ride height moves the balance to the front" },
    { param_key: "rear_suspension", sign: -1, fraction: 0.05, strength: 0.25, reason: "stiffer rear springs move the balance to the front" },
    { param_key: "engine_braking", sign: -1, fraction: 0.05, strength: 0.25, reason: "less engine braking lets the rear rotate on entry" },
    { param_key: "front_camber", sign: -1, fraction: 0.04, strength: 0.3, reason: "more negative front camber gives more front cornering grip" },
    { param_key: "rear_camber", sign: 1, fraction: 0.04, strength: 0.25, reason: "less negative rear camber moves the balance to the front" },
    { param_key: "front_toe_out", sign: 1, fraction: 0.04, strength: 0.25, reason: "more front toe-out sharpens turn-in" },
    { param_key: "rear_toe_in", sign: -1, fraction: 0.04, strength: 0.25, reason: "less rear toe-in gives more rotation" },
    { param_key: "front_left_tyre_pressure", sign: -1, fraction: 0.03, strength: 0.25, reason: "lower front-left tyre pressure gives more front grip" },
    { param_key: "front_right_tyre_pressure", sign: -1, fraction: 0.03, strength: 0.25, reason: "lower front-right tyre pressure gives more front grip" },
    { param_key: "rear_left_tyre_pressure", sign: 1, fraction: 0.03, strength: 0.2, reason: "higher rear-left tyre pressure moves the balance to the front" },
    { param_key: "rear_right_tyre_pressure", sign: 1, fraction: 0.03, strength: 0.2, reason: "higher rear-right tyre pressure moves the balance to the front" },
  ],
  rear_grip: [
    { param_key: "rear_wing_aero", sign: 1, fraction: 0.12, strength: 0.5, reason: "rear wing up gives the rear more stability" },
    { param_key: "rear_arb", sign: -1, fraction: 0.12, strength: 0.4, reason: "a softer rear anti-roll bar gives the rear more grip" },
    { param_key: "diff_adjustment_on_throttle", sign: 1, fraction: 0.08, strength: 0.3, reason: "more locking on throttle calms exit rotation" },
    { param_key: "front_brake_bias", sign: 1, fraction: 0.05, strength: 0.25, reason: "more front brake bias makes the car more stable" },
    { param_key: "rear_suspension", sign: 1, fraction: 0.05, strength: 0.25, reason: "softer rear springs give the rear more traction" },
    { param_key: "front_arb", sign: 1, fraction: 0.06, strength: 0.25, reason: "a stiffer front anti-roll bar moves the balance to the rear" },
    { param_key: "front_wing_aero", sign: -1, fraction: 0.1, strength: 0.35, reason: "less front wing moves the balance to the rear" },
    { param_key: "diff_adjustment_off_throttle", sign: 1, fraction: 0.06, strength: 0.3, reason: "more locking off throttle adds stability on entry" },
    { param_key: "rear_ride_height", sign: -1, fraction: 0.05, strength: 0.3, reason: "lower rear ride height gives the rear more downforce" },
    { param_key: "engine_braking", sign: 1, fraction: 0.05, strength: 0.25, reason: "more engine braking adds rear stability on entry" },
    { param_key: "front_ride_height", sign: 1, fraction: 0.05, strength: 0.25, reason: "raising the front ride height moves the balance to the rear" },
    { param_key: "front_suspension", sign: -1, fraction: 0.05, strength: 0.25, reason: "stiffer front springs slow turn-in and steady the rear" },
    { param_key: "rear_camber", sign: -1, fraction: 0.04, strength: 0.3, reason: "more negative rear camber gives more rear cornering grip" },
    { param_key: "front_camber", sign: 1, fraction: 0.04, strength: 0.25, reason: "less negative front camber reduces front grip" },
    { param_key: "rear_toe_in", sign: 1, fraction: 0.04, strength: 0.25, reason: "more rear toe-in adds straight-line stability" },
    { param_key: "front_toe_out", sign: -1, fraction: 0.04, strength: 0.25, reason: "less front toe-out calms turn-in" },
    { param_key: "rear_left_tyre_pressure", sign: -1, fraction: 0.03, strength: 0.25, reason: "lower rear-left tyre pressure gives more rear grip" },
    { param_key: "rear_right_tyre_pressure", sign: -1, fraction: 0.03, strength: 0.25, reason: "lower rear-right tyre pressure gives more rear grip" },
    { param_key: "front_left_tyre_pressure", sign: 1, fraction: 0.03, strength: 0.2, reason: "higher front-left tyre pressure reduces front grip" },
    { param_key: "front_right_tyre_pressure", sign: 1, fraction: 0.03, strength: 0.2, reason: "higher front-right tyre pressure reduces front grip" },
  ],
  // Aero targets from the setup generator's Balance Target picker. They only
  // move wing aero and ride height (never the protected sliders); the front
  // wing is the primary lever, the rear wing and ride heights add to it.
  max_downforce: [
    { param_key: "front_wing_aero", sign: 1, fraction: 0.2, strength: 0.5, reason: "more front wing adds downforce" },
    { param_key: "rear_wing_aero", sign: 1, fraction: 0.2, strength: 0.5, reason: "more rear wing adds downforce" },
    { param_key: "front_ride_height", sign: -1, fraction: 0.12, strength: 0.3, reason: "lower front ride height adds downforce" },
    { param_key: "rear_ride_height", sign: -1, fraction: 0.12, strength: 0.3, reason: "lower rear ride height adds downforce" },
  ],
  more_downforce: [
    { param_key: "front_wing_aero", sign: 1, fraction: 0.1, strength: 0.3, reason: "a little more front wing adds downforce" },
    { param_key: "rear_wing_aero", sign: 1, fraction: 0.1, strength: 0.3, reason: "a little more rear wing adds downforce" },
    { param_key: "front_ride_height", sign: -1, fraction: 0.06, strength: 0.2, reason: "a slightly lower front ride height adds downforce" },
    { param_key: "rear_ride_height", sign: -1, fraction: 0.06, strength: 0.2, reason: "a slightly lower rear ride height adds downforce" },
  ],
  more_top_speed: [
    { param_key: "rear_wing_aero", sign: -1, fraction: 0.1, strength: 0.3, reason: "less rear wing cuts drag for more top speed" },
    { param_key: "front_wing_aero", sign: -1, fraction: 0.08, strength: 0.3, reason: "less front wing cuts drag for more top speed" },
    { param_key: "rear_ride_height", sign: 1, fraction: 0.05, strength: 0.2, reason: "a slightly higher rear ride height cuts drag" },
    { param_key: "front_ride_height", sign: 1, fraction: 0.05, strength: 0.2, reason: "a slightly higher front ride height cuts drag" },
  ],
  max_top_speed: [
    { param_key: "rear_wing_aero", sign: -1, fraction: 0.2, strength: 0.5, reason: "minimum rear wing cuts drag for top speed" },
    { param_key: "front_wing_aero", sign: -1, fraction: 0.16, strength: 0.45, reason: "less front wing cuts drag for top speed" },
    { param_key: "rear_ride_height", sign: 1, fraction: 0.1, strength: 0.3, reason: "a higher rear ride height cuts drag" },
    { param_key: "front_ride_height", sign: 1, fraction: 0.1, strength: 0.3, reason: "a higher front ride height cuts drag" },
  ],
};

// Which balance problem a move on a param fixes, by direction. Built from the
// candidate lists so the two tables can never disagree (an earlier hand-kept
// copy had rear anti-roll bar up/down inverted and omitted half the sliders).
const PARAM_MOVE_EFFECT: Record<string, { up?: BalanceEffect; down?: BalanceEffect }> = {};
for (const effect of Object.keys(BALANCE_EFFECT_CANDIDATES) as BalanceEffect[]) {
  for (const candidate of BALANCE_EFFECT_CANDIDATES[effect]) {
    const entry = PARAM_MOVE_EFFECT[candidate.param_key] ?? {};
    if (candidate.sign > 0) entry.up = effect;
    else entry.down = effect;
    PARAM_MOVE_EFFECT[candidate.param_key] = entry;
  }
}

export function effectForMove(paramKey: string, delta: number): BalanceEffect | null {
  if (!Number.isFinite(delta) || delta === 0) return null;
  const map = PARAM_MOVE_EFFECT[paramKey];
  if (!map) return null;
  return (delta > 0 ? map.up : map.down) ?? null;
}

/**
 * True when `delta` (after the layer's own max fraction is applied) changes
 * the value on its slider grid in the wanted direction. False when the param
 * has no legal value left to move to in that direction, or the change rounds
 * back to the current value.
 */
export function paramCanMove(params: {
  currentValue: number | null | undefined;
  range: ParamRange;
  override?: TrackOverride | null;
  delta: number;
  maxDeltaFraction: number;
}): boolean {
  const { currentValue, range, override, delta, maxDeltaFraction } = params;
  if (typeof currentValue !== "number" || !Number.isFinite(currentValue)) return false;
  if (!Number.isFinite(delta) || delta === 0) return false;
  const { min, max } = resolveBounds(range, override);
  const span = max - min;
  const capped = clamp(delta, -span * maxDeltaFraction, span * maxDeltaFraction);
  const proposed = clamp(currentValue + capped, min, max);
  const finalValue = roundToStep(proposed, min, range.step, max);
  return delta > 0 ? finalValue > currentValue : finalValue < currentValue;
}

function moveCanApply(params: {
  base: GeneratedRecommendation;
  rangeByKey: Map<string, ParamRange>;
  overrideByKey: Map<string, TrackOverride>;
  paramKey: string;
  delta: number;
  maxDeltaFraction: number;
}): boolean {
  const { base, rangeByKey, overrideByKey, paramKey, delta, maxDeltaFraction } = params;
  // applyDeltas skips a param without a rationale entry, so a move there
  // would be lost: treat it as not movable.
  if (!base.rationale[paramKey]) return false;
  const range = rangeByKey.get(paramKey);
  if (!range) return false;
  return paramCanMove({
    currentValue: base.generated_setup[paramKey] ?? range.default_value ?? null,
    range,
    override: overrideByKey.get(paramKey) ?? null,
    delta,
    maxDeltaFraction,
  });
}

// Pick up to `maxMoves` candidates of one balance effect that can actually
// move. A candidate already at its limit is skipped, so the next parameter
// for the same effect takes its place.
function pickEffectCandidates(params: {
  base: GeneratedRecommendation;
  rangeByKey: Map<string, ParamRange>;
  overrideByKey: Map<string, TrackOverride>;
  effect: BalanceEffect;
  maxMoves: number;
  maxDeltaFraction: number;
  deltaScale?: number;
  exclude?: Set<string>;
  skipProtected?: boolean;
  allowParam?: (paramKey: string) => boolean;
  reasonPrefix: string;
}): DeltaAdjustment[] {
  const {
    base,
    rangeByKey,
    overrideByKey,
    effect,
    maxMoves,
    maxDeltaFraction,
    deltaScale = 1,
    exclude,
    skipProtected = false,
    allowParam,
    reasonPrefix,
  } = params;
  const chosen: DeltaAdjustment[] = [];
  const used = new Set(exclude ?? []);
  for (const candidate of BALANCE_EFFECT_CANDIDATES[effect]) {
    if (chosen.length >= maxMoves) break;
    if (used.has(candidate.param_key)) continue;
    if (skipProtected && isProtectedBackgroundParam(candidate.param_key)) continue;
    if (allowParam && !allowParam(candidate.param_key)) continue;
    const range = rangeByKey.get(candidate.param_key);
    if (!range) continue;
    const override = overrideByKey.get(candidate.param_key) ?? null;
    const { min, max } = resolveBounds(range, override);
    const delta = candidate.sign * candidate.fraction * (max - min) * deltaScale;
    if (!moveCanApply({ base, rangeByKey, overrideByKey, paramKey: candidate.param_key, delta, maxDeltaFraction })) {
      continue;
    }
    chosen.push({
      param_key: candidate.param_key,
      delta,
      reason: `${reasonPrefix}${candidate.reason}`,
    });
    used.add(candidate.param_key);
  }
  return chosen;
}

export type FeedbackAdjustment = DeltaAdjustment;

export interface FeedbackMoveLog {
  param_key: string;
  delta: number;
  reason: string;
  /** "model" for a move the model asked for, "fill" for a balance fill-in. */
  kind: "model" | "fill";
}

export interface PlannedComplaintMove<T extends DeltaAdjustment = DeltaAdjustment> {
  /** Move handed to applyDeltas: the kept model move or the substitute. */
  adjustment: DeltaAdjustment;
  /** The model adjustment this came from, or null for a substitute. */
  source: T | null;
  /** Param the model asked for when this is a substitute, else null. */
  substituted_for: string | null;
}

/**
 * Turn the adjustments the model derived from one driver complaint into the
 * moves the engine will apply: one move per slider the feedback names, each
 * checked against its legal range (callers may pass maxMoves to cap it). A
 * requested slider that cannot move (at its limit) is replaced by the next
 * parameter for the same balance effect; if no substitute exists it is
 * dropped. Repeated keys are summed first, the same way applyDeltas combines
 * them.
 */
export function planComplaintMoves<T extends DeltaAdjustment>(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  adjustments: T[];
  maxMoves?: number;
  /**
   * Balance problems the driver's complaint names (one at a time). Every
   * usable slider for each effect is added after the model's own moves, so a
   * complaint about understeer or oversteer moves every slider that helps it
   * even when the model names only a few.
   */
  fillEffects?: BalanceEffect[];
  /**
   * Parc fermé: when set, only keys this returns true for may be planned. A
   * model move on any other slider is dropped (no substitute, no fill), and
   * substitutes and fills only pick allowed sliders. Every dropped move is
   * written to `heldBack` as {param_key, delta, reason}.
   */
  allowParam?: (paramKey: string) => boolean;
  heldBack?: Array<{ param_key: string; delta: number; reason: string }>;
}): PlannedComplaintMove<T>[] {
  const {
    base,
    paramRanges,
    overrides,
    adjustments,
    maxMoves = Number.POSITIVE_INFINITY,
    fillEffects = [],
    allowParam,
    heldBack,
  } = params;
  const allowed = (key: string) => !allowParam || allowParam(key);
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));

  const grouped = new Map<string, { delta: number; reasons: string[]; source: T }>();
  for (const adj of adjustments) {
    if (!adj || typeof adj.param_key !== "string") continue;
    if (typeof adj.delta !== "number" || !Number.isFinite(adj.delta) || adj.delta === 0) continue;
    const prior = grouped.get(adj.param_key);
    if (prior) {
      prior.delta += adj.delta;
      if (adj.reason) prior.reasons.push(adj.reason);
    } else {
      grouped.set(adj.param_key, {
        delta: adj.delta,
        reasons: adj.reason ? [adj.reason] : [],
        source: adj,
      });
    }
  }

  const chosen: PlannedComplaintMove<T>[] = [];
  const used = new Set<string>();

  for (const [paramKey, entry] of grouped) {
    if (chosen.length >= maxMoves) break;
    if (used.has(paramKey)) continue;
    if (!rangeByKey.has(paramKey)) continue;
    if (!allowed(paramKey)) {
      heldBack?.push({ param_key: paramKey, delta: entry.delta, reason: entry.reasons.join("; ") });
      continue;
    }

    if (moveCanApply({ base, rangeByKey, overrideByKey, paramKey, delta: entry.delta, maxDeltaFraction: MAX_FEEDBACK_DELTA_FRACTION })) {
      chosen.push({
        adjustment: { param_key: paramKey, delta: entry.delta, reason: entry.reasons.join("; ") },
        source: entry.source,
        substituted_for: null,
      });
      used.add(paramKey);
      continue;
    }

    // The requested slider has no room left: pick one alternative parameter
    // for the same balance effect.
    const effect = effectForMove(paramKey, entry.delta);
    if (!effect) continue;
    const substitute = pickEffectCandidates({
      base,
      rangeByKey,
      overrideByKey,
      effect,
      maxMoves: 1,
      maxDeltaFraction: MAX_FEEDBACK_DELTA_FRACTION,
      exclude: used,
      allowParam,
      reasonPrefix: `${paramKey.replace(/_/g, " ")} is at its limit; `,
    })[0];
    if (!substitute) continue;
    chosen.push({ adjustment: substitute, source: null, substituted_for: paramKey });
    used.add(substitute.param_key);
  }

  // Fill in every other slider that fixes a balance problem the driver named,
  // skipping sliders the model already moved or that have no room left. Each
  // filled slider moves a small step (half the table's normal move), so the
  // whole set together corrects the balance without rebuilding the car and
  // making it slower.
  const FILLED_MOVE_SCALE = 0.5;
  for (const effect of fillEffects) {
    for (const candidate of BALANCE_EFFECT_CANDIDATES[effect]) {
      if (chosen.length >= maxMoves) break;
      if (used.has(candidate.param_key)) continue;
      if (!allowed(candidate.param_key)) continue;
      const range = rangeByKey.get(candidate.param_key);
      if (!range) continue;
      const override = overrideByKey.get(candidate.param_key) ?? null;
      const { min, max } = resolveBounds(range, override);
      const delta = candidate.sign * candidate.fraction * FILLED_MOVE_SCALE * (max - min);
      if (!moveCanApply({ base, rangeByKey, overrideByKey, paramKey: candidate.param_key, delta, maxDeltaFraction: MAX_FEEDBACK_DELTA_FRACTION })) {
        continue;
      }
      chosen.push({
        adjustment: {
          param_key: candidate.param_key,
          delta,
          reason: `${effect === "front_grip" ? "Understeer" : "Oversteer"}: ${candidate.reason}`,
        },
        source: null,
        substituted_for: null,
      });
      used.add(candidate.param_key);
    }
  }

  return chosen;
}

// Parc fermé on the feedback path. The feedback step reaches the same rule as
// the generator: only the allowed sliders (front wing aero, the on/off-throttle
// differential, front brake bias and the four tyre pressures) may change.
// A move the model asked for on any other slider is dropped: the slider keeps
// its value. It is NOT listed as held back, because the setup never held that
// move back: the call asked only about the allowed sliders. The dropped sliders
// are returned as `blocked` ({param_key, delta, reason}) so the route can say
// that parc fermé blocked them. The understeer/oversteer fill-in still runs on
// the allowed sliders, which is what `adjustments` holds.
export interface ParcFermeBlockedMove {
  param_key: string;
  /** Delta the model asked for, in the slider's units. */
  delta: number;
  reason: string;
}

export function applyParcFermeToFeedbackMoves(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  adjustments: FeedbackAdjustment[];
  fillEffects?: BalanceEffect[];
}): {
  adjustments: FeedbackAdjustment[];
  blocked: ParcFermeBlockedMove[];
} {
  // Same steps as the route's non-parc-fermé path (planComplaintMoves), but
  // only allowed sliders may move. Dropped model moves are reported as
  // blocked; the understeer/oversteer fill-in still runs on allowed sliders.
  const blocked: ParcFermeBlockedMove[] = [];
  const planned = planComplaintMoves({
    base: params.base,
    paramRanges: params.paramRanges,
    overrides: params.overrides,
    adjustments: params.adjustments,
    fillEffects: params.fillEffects,
    allowParam: isParcFermeAllowedParam,
    heldBack: blocked,
  });
  return {
    adjustments: planned.map((p) => p.adjustment),
    blocked,
  };
}

export function applyFeedbackAdjustments(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  adjustments: FeedbackAdjustment[];
}): GeneratedRecommendation {
  const planned = planComplaintMoves(params);
  if (planned.length === 0) return params.base;
  return applyDeltas({
    base: params.base,
    paramRanges: params.paramRanges,
    overrides: params.overrides,
    adjustments: planned.map((p) => p.adjustment),
    origin: "feedback_adjusted",
    maxDeltaFraction: MAX_FEEDBACK_DELTA_FRACTION,
    modelSuffix: "feedback",
    confidenceMultiplier: 0.95,
    layer: "driver feedback",
  });
}

// ---------------------------------------------------------------------------
// Past-feedback learning (this track + car class)
// ---------------------------------------------------------------------------
//
// Every feedback note stored for this track and class carries the deltas that
// were applied to the recommendation it answered. Read together, they say
// which way drivers (and the analysis of their notes) kept moving this car at
// this circuit. A new recommendation applies a damped average of those deltas
// so the generator starts closer to what drivers already asked for, instead of
// repeating the same correction every time.
//
// Rules: same weather only (a wet note says nothing about a dry setup); notes
// from the same session type count full, notes from another session count
// less; older notes fade (half-life 60 days); "low" confidence counts least.
// The mean is damped by half and capped at 15% of the parameter span, so one
// strong note cannot turn the setup around.

export interface TrackFeedbackNote {
  param_key?: unknown;
  delta?: unknown;
  confidence?: unknown;
}

export interface TrackFeedbackRecord {
  created_at: string;
  conditions: string | null;
  session_type: string | null;
  adjustments: TrackFeedbackNote[];
  /** Which driver wrote the note, when the caller could resolve it. */
  driver_key?: string | null;
  /** True when the note comes from the driver this setup is for. */
  same_driver?: boolean;
}

export interface TrackFeedbackAdjustment {
  param_key: string;
  /** Weighted mean delta asked for by past feedback, in the param's unit. */
  delta: number;
  /** Number of feedback notes that asked to move this parameter. */
  notes: number;
}

export interface TrackFeedbackSummary {
  /** Feedback notes used for this track and car class. */
  notes: number;
  adjustments: TrackFeedbackAdjustment[];
}

const FEEDBACK_CONFIDENCE_WEIGHT: Record<string, number> = { high: 1, medium: 0.6, low: 0.3 };
const FEEDBACK_OTHER_SESSION_WEIGHT = 0.6;
const FEEDBACK_HALF_LIFE_DAYS = 60;
const TRACK_FEEDBACK_DAMPING = 0.5;
const MAX_TRACK_FEEDBACK_DELTA_FRACTION = 0.15;
const DAY_MS = 24 * 60 * 60 * 1000;
// Per-driver weighting: the driver's own notes count more than notes from
// other drivers, and one other driver can never take over the average.
const FEEDBACK_SAME_DRIVER_WEIGHT = 2;
const FEEDBACK_OTHER_DRIVER_WEIGHT = 0.6;
// One other driver's total weight is capped at this share of the own notes'
// weight (when the driver has notes here).
const FEEDBACK_OTHER_DRIVER_MAX_SHARE_OF_OWN = 0.75;
// With no own notes, one other driver is capped at this share of all other
// drivers' weight when more than one other driver wrote notes.
const FEEDBACK_OTHER_DRIVER_MAX_SHARE = 0.5;

const OWN_DRIVER_GROUP = "__own__";
const UNKNOWN_DRIVER_GROUP = "__unknown__";

export function summarizeTrackFeedback(
  records: TrackFeedbackRecord[],
  params: { conditions: string; sessionType: string; now?: number }
): TrackFeedbackSummary {
  const now = params.now ?? Date.now();
  // Per param, per driver: keeps one driver's notes from outweighing another.
  const perParam = new Map<string, Map<string, { weighted: number; weight: number; notes: number }>>();
  let notesUsed = 0;

  for (const record of records) {
    if (record.conditions && record.conditions !== params.conditions) continue;
    if (!Array.isArray(record.adjustments) || record.adjustments.length === 0) continue;
    const created = Date.parse(record.created_at);
    const ageDays = Number.isFinite(created) ? Math.max(0, (now - created) / DAY_MS) : 0;
    const recency = Math.pow(0.5, ageDays / FEEDBACK_HALF_LIFE_DAYS);
    const sessionFactor =
      record.session_type === params.sessionType ? 1 : FEEDBACK_OTHER_SESSION_WEIGHT;
    const driverWeight =
      record.same_driver === true
        ? FEEDBACK_SAME_DRIVER_WEIGHT
        : record.same_driver === false
          ? FEEDBACK_OTHER_DRIVER_WEIGHT
          : 1;
    const driverGroup =
      record.same_driver === true
        ? OWN_DRIVER_GROUP
        : record.driver_key ?? UNKNOWN_DRIVER_GROUP;
    let used = false;

    for (const entry of record.adjustments) {
      const key = typeof entry?.param_key === "string" ? entry.param_key : null;
      const delta = typeof entry?.delta === "number" && Number.isFinite(entry.delta) ? entry.delta : null;
      if (!key || delta === null || delta === 0) continue;
      const confidence =
        typeof entry.confidence === "string" && entry.confidence in FEEDBACK_CONFIDENCE_WEIGHT
          ? FEEDBACK_CONFIDENCE_WEIGHT[entry.confidence]
          : 0.5;
      const weight = confidence * recency * sessionFactor * driverWeight;
      if (weight <= 0) continue;
      const groups = perParam.get(key) ?? new Map<string, { weighted: number; weight: number; notes: number }>();
      const agg = groups.get(driverGroup) ?? { weighted: 0, weight: 0, notes: 0 };
      agg.weighted += delta * weight;
      agg.weight += weight;
      agg.notes += 1;
      groups.set(driverGroup, agg);
      perParam.set(key, groups);
      used = true;
    }
    if (used) notesUsed += 1;
  }

  const adjustments: TrackFeedbackAdjustment[] = [];
  for (const [param_key, groups] of perParam) {
    const own = groups.get(OWN_DRIVER_GROUP);
    const ownWeight = own?.weight ?? 0;
    const others = Array.from(groups.entries()).filter(([key]) => key !== OWN_DRIVER_GROUP);
    const otherTotalWeight = others.reduce((sum, [, g]) => sum + g.weight, 0);

    let weighted = own?.weighted ?? 0;
    let weight = ownWeight;
    let notes = own?.notes ?? 0;
    for (const [, group] of others) {
      let factor = 1;
      if (ownWeight > 0) {
        const cap = ownWeight * FEEDBACK_OTHER_DRIVER_MAX_SHARE_OF_OWN;
        if (group.weight > cap) factor = cap / group.weight;
      } else if (others.length > 1) {
        const cap = otherTotalWeight * FEEDBACK_OTHER_DRIVER_MAX_SHARE;
        if (group.weight > cap) factor = cap / group.weight;
      }
      weighted += group.weighted * factor;
      weight += group.weight * factor;
      notes += group.notes;
    }

    if (weight <= 0) continue;
    const delta = weighted / weight;
    if (Math.abs(delta) < 0.05) continue;
    adjustments.push({ param_key, delta, notes });
  }
  return { notes: notesUsed, adjustments };
}

export function applyTrackFeedbackBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  feedback: TrackFeedbackSummary | null | undefined;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, feedback } = params;
  if (!feedback || feedback.adjustments.length === 0) return base;

  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));

  // Rank by the share of the legal span each note asked for (a 0.4 level
  // wing ask and a 0.4 psi pressure ask are not the same size). Protected
  // params are never moved by old notes: only a direct complaint or a
  // measured tyre signal may move brake pressure, camber, toe or pressures.
  const ranked: Array<{ param_key: string; delta: number; notes: number; share: number }> = [];
  for (const entry of feedback.adjustments) {
    if (isProtectedBackgroundParam(entry.param_key)) continue;
    const range = rangeByKey.get(entry.param_key);
    if (!range) continue;
    const { min, max } = resolveBounds(range, overrideByKey.get(entry.param_key));
    const span = max - min;
    if (!(span > 0)) continue;
    ranked.push({ param_key: entry.param_key, delta: entry.delta, notes: entry.notes, share: Math.abs(entry.delta) / span });
  }
  ranked.sort((a, b) => b.share - a.share);

  const chosen: DeltaAdjustment[] = [];
  const used = new Set<string>();
  for (const entry of ranked) {
    if (chosen.length >= MAX_CORRECTION_MOVES) break;
    if (used.has(entry.param_key)) continue;
    const delta = entry.delta * TRACK_FEEDBACK_DAMPING;
    if (moveCanApply({ base, rangeByKey, overrideByKey, paramKey: entry.param_key, delta, maxDeltaFraction: MAX_TRACK_FEEDBACK_DELTA_FRACTION })) {
      chosen.push({
        param_key: entry.param_key,
        delta,
        reason:
          `Past driver feedback at this track (${entry.notes} note${entry.notes === 1 ? "" : "s"}) ` +
          `asked for ${entry.delta > 0 ? "+" : ""}${Number(entry.delta.toFixed(2))} here`,
      });
      used.add(entry.param_key);
      continue;
    }

    // Already at its limit: try one other parameter for the same effect.
    const effect = effectForMove(entry.param_key, entry.delta);
    if (!effect) continue;
    const substitute = pickEffectCandidates({
      base,
      rangeByKey,
      overrideByKey,
      effect,
      maxMoves: 1,
      maxDeltaFraction: MAX_TRACK_FEEDBACK_DELTA_FRACTION,
      deltaScale: TRACK_FEEDBACK_DAMPING,
      exclude: used,
      skipProtected: true,
      reasonPrefix:
        `Past driver feedback at this track asked to move ${entry.param_key.replace(/_/g, " ")} further, ` +
        `but it is at its limit; `,
    })[0];
    if (!substitute) continue;
    chosen.push(substitute);
    used.add(substitute.param_key);
  }

  if (chosen.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments: chosen,
    origin: "feedback_adjusted",
    maxDeltaFraction: MAX_TRACK_FEEDBACK_DELTA_FRACTION,
    modelSuffix: "track-feedback-v1",
    confidenceMultiplier: 1.0,
    layer: "past feedback",
  });
}

/** Moves a feedback layer actually made: keys whose value changed and whose
 * rationale now says feedback_adjusted. Used for the one-line insight. */
export function feedbackMoves(
  before: Record<string, number>,
  after: GeneratedRecommendation
): { param_key: string; from: number; to: number; unit: string }[] {
  const moves: { param_key: string; from: number; to: number; unit: string }[] = [];
  for (const [param_key, to] of Object.entries(after.generated_setup)) {
    const prior = after.rationale[param_key];
    if (prior?.origin !== "feedback_adjusted") continue;
    const from = before[param_key];
    if (typeof from !== "number" || from === to) continue;
    moves.push({ param_key, from, to, unit: prior.unit ?? "" });
  }
  return moves;
}

// ---------------------------------------------------------------------------
// Team & driver trait bias (deterministic)
// ---------------------------------------------------------------------------
//
// Team characteristics (car_class_teams, -1..1) and career-mode driver stats
// (Pace/Racecraft/Awareness/Experience, 0-99, EA's F1 25 scale) each nudge
// the generated setup by a small fraction of each param's legal span. This
// is a first-pass tuning table, not derived telemetry — expect to adjust
// these coefficients once they've been driven.

const MAX_TRAIT_DELTA_FRACTION = 0.15;

export interface TeamTraits {
  aero_efficiency: number;
  engine_power: number;
  mechanical_grip: number;
  reliability: number;
  drag_efficiency: number;
  tyre_wear_management: number;
}

export interface DriverStats {
  pace: number; // 0-99
  racecraft: number; // 0-99
  awareness: number; // 0-99
  experience: number; // 0-99
  focus: number; // 0-9
}

// Exported so callers outside this file (LLM-generated bias, e.g.
// driver_style_profiles.comparison_bias) can be typed against the same
// shape this engine consumes, instead of duck-typing a bare object.
export type ParamWeightMap = Partial<Record<string, number>>;

const TEAM_TRAIT_PARAM_MAP: Record<keyof TeamTraits, ParamWeightMap> = {
  aero_efficiency: { front_wing_aero: -0.06, rear_wing_aero: -0.06 },
  engine_power: { rear_wing_aero: -0.05 },
  mechanical_grip: {
    front_arb: -0.06,
    rear_arb: -0.06,
    front_ride_height: -0.04,
    rear_ride_height: -0.04,
  },
  reliability: { brake_pressure: 0.03 },
  drag_efficiency: { front_wing_aero: 0.05, rear_wing_aero: 0.05 },
  // FIXED — this used to point at front_tyre_pressure/rear_tyre_pressure,
  // which were retired when tyre pressure moved from a 2-param (front/rear)
  // model to 4 per-corner params. accumulateWeightedDeltas silently drops
  // any param_key it can't find in paramRanges, so this map went dead
  // (zero effect, no error) the moment that migration ran. Fixed to the
  // 4 real keys.
  tyre_wear_management: {
    front_camber: -0.05,
    rear_camber: -0.05,
    front_left_tyre_pressure: -0.03,
    front_right_tyre_pressure: -0.03,
    rear_left_tyre_pressure: -0.03,
    rear_right_tyre_pressure: -0.03,
  },
};

const DRIVER_STAT_PARAM_MAP: Record<keyof DriverStats, ParamWeightMap> = {
  pace: {
    front_wing_aero: -0.04,
    rear_wing_aero: -0.04,
    front_arb: -0.03,
    rear_arb: -0.03,
  },
  racecraft: { diff_adjustment_on_throttle: -0.04, front_brake_bias: 0.02 },
  awareness: { rear_toe_in: 0.03, front_toe_out: -0.03 },
  experience: { front_ride_height: -0.03, rear_ride_height: -0.03, brake_pressure: 0.02 },
  // First-pass coefficient, same caveat as the others above — a high-focus
  // driver trusts a slightly less conservative brake setup since they're
  // less prone to lock-ups/mistakes under threshold braking.
  focus: { front_brake_bias: -0.02, brake_pressure: -0.02 },
};

function normalizeDriverStat(value: number): number {
  return clamp((value - 50) / 49, -1, 1);
}

function accumulateWeightedDeltas(params: {
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  sources: Array<{ label: string; normalizedValue: number; map: ParamWeightMap }>;
  // Optional. Measure each weight against the param's class range instead of
  // a track override's narrowed span. The archetype layer needs this: its
  // fractions were calibrated against the full class span, so evaluating them
  // against a half-width override range (e.g. Monza's wings limited to 0..25)
  // silently halves the shift. Final values are still clamped to the override
  // range by applyDeltas.
  spanFromRange?: boolean;
}): DeltaAdjustment[] {
  const { paramRanges, overrides, sources, spanFromRange = false } = params;
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));

  const totals = new Map<string, { delta: number; reasons: string[] }>();

  for (const source of sources) {
    if (!Number.isFinite(source.normalizedValue) || source.normalizedValue === 0) continue;
    for (const [paramKey, weightPerUnit] of Object.entries(source.map)) {
      if (!weightPerUnit || !Number.isFinite(weightPerUnit)) continue;
      const range = rangeByKey.get(paramKey);
      if (!range) continue;
      const override = overrideByKey.get(paramKey);
      const { min, max } = resolveBounds(range, override);
      const span = spanFromRange ? range.max_value - range.min_value : max - min;

      const delta = span * weightPerUnit * source.normalizedValue;
      const entry = totals.get(paramKey) ?? { delta: 0, reasons: [] };
      entry.delta += delta;
      entry.reasons.push(source.label);
      totals.set(paramKey, entry);
    }
  }

  return Array.from(totals.entries()).map(([param_key, { delta, reasons }]) => ({
    param_key,
    delta,
    reason: `Adjusted for ${reasons.join(", ")}`,
  }));
}

export function applyTeamAndDriverBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  teamTraits?: TeamTraits | null;
  driverStats?: DriverStats | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, teamTraits, driverStats } = params;

  const sources: Array<{ label: string; normalizedValue: number; map: ParamWeightMap }> = [];

  if (teamTraits) {
    for (const key of Object.keys(TEAM_TRAIT_PARAM_MAP) as Array<keyof TeamTraits>) {
      sources.push({
        label: `team ${key.replace(/_/g, " ")}`,
        normalizedValue: clamp(teamTraits[key] ?? 0, -1, 1),
        map: TEAM_TRAIT_PARAM_MAP[key],
      });
    }
  }

  if (driverStats) {
    for (const key of Object.keys(DRIVER_STAT_PARAM_MAP) as Array<keyof DriverStats>) {
      sources.push({
        label: `driver ${key}`,
        normalizedValue: normalizeDriverStat(driverStats[key] ?? 50),
        map: DRIVER_STAT_PARAM_MAP[key],
      });
    }
  }

  if (sources.length === 0) return base;

  const adjustments = accumulateWeightedDeltas({ paramRanges, overrides, sources });
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "trait_adjusted",
    maxDeltaFraction: MAX_TRAIT_DELTA_FRACTION,
    modelSuffix: "trait-bias-v1",
    confidenceMultiplier: 1.0,
    layer: "team and driver bias",
  });
}

// ---------------------------------------------------------------------------
// Session-type bias (deterministic)
// ---------------------------------------------------------------------------
//
// Reuses the same accumulateWeightedDeltas/applyDeltas core as team/driver
// bias above. Session type isn't a continuous trait, so it's modeled as a
// single always-on source (normalizedValue: 1) whose weight map already
// encodes the full desired shift fraction for that specific session.
//
// Qualifying/time trial favor a lower, stiffer, more aggressive car for a
// single fast lap; race favors stability and tyre/fuel management; sprint
// sits between race and qualifying; practice stays neutral (empty map) so
// drivers see the same baseline they'll refine for whatever session comes
// next.

const MAX_SESSION_DELTA_FRACTION = 0.25;

const SESSION_PARAM_MAP: Record<SessionType, ParamWeightMap> = {
  qualifying: {
    front_ride_height: -0.15,
    rear_ride_height: -0.15,
    front_suspension: 0.10,
    rear_suspension: 0.10,
    front_arb: 0.08,
    rear_arb: 0.08,
    diff_adjustment_on_throttle: 0.10,
    brake_pressure: 0.05,
    front_wing_aero: -0.05,
    rear_wing_aero: -0.05,
  },
  time_trial: {
    front_ride_height: -0.20,
    rear_ride_height: -0.20,
    front_suspension: 0.15,
    rear_suspension: 0.15,
    front_arb: 0.12,
    rear_arb: 0.12,
    diff_adjustment_on_throttle: 0.15,
    brake_pressure: 0.10,
    front_wing_aero: -0.05,
    rear_wing_aero: -0.05,
  },
  sprint: {
    front_ride_height: -0.08,
    rear_ride_height: -0.08,
    front_suspension: 0.05,
    rear_suspension: 0.05,
    front_arb: 0.04,
    rear_arb: 0.04,
    diff_adjustment_on_throttle: 0.03,
    brake_pressure: 0.02,
    front_wing_aero: 0.02,
    rear_wing_aero: 0.02,
  },
  race: {
    front_ride_height: 0.05,
    rear_ride_height: 0.05,
    front_suspension: -0.05,
    rear_suspension: -0.05,
    front_arb: -0.04,
    rear_arb: -0.04,
    diff_adjustment_on_throttle: -0.05,
    brake_pressure: -0.05,
    front_wing_aero: 0.05,
    rear_wing_aero: 0.05,
  },
  practice: {},
};

export function applySessionBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  sessionType: SessionType;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, sessionType } = params;

  const map = SESSION_PARAM_MAP[sessionType];
  if (!map || Object.keys(map).length === 0) return base;

  const adjustments = accumulateWeightedDeltas({
    paramRanges,
    overrides,
    sources: [{ label: `session ${sessionType}`, normalizedValue: 1, map }],
  });
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "session_adjusted",
    maxDeltaFraction: MAX_SESSION_DELTA_FRACTION,
    modelSuffix: "session-bias-v1",
    confidenceMultiplier: 1.0,
    layer: "session",
  });
}

// ---------------------------------------------------------------------------
// Track archetype bias (deterministic)
// ---------------------------------------------------------------------------
//
// pitboss.tracks tags every circuit with an archetype. That tag is documented
// as "used to key rules-based setup generation", but until now it only ever
// reached the UI: with no community submissions a track fell straight through
// to its car class's default_value, which is identical for every circuit in
// the class. This layer turns the archetype into a per-circuit starter setup
// by shifting the class default (or range midpoint) toward what that kind of
// circuit actually asks for.
//
// Two deliberate constraints:
//  - Callers only apply this when buildRecommendation had no submissions
//    (baseline_used). Real community data for the track already carries the
//    circuit's signal; stacking an archetype shift on top would move it twice.
//  - A param whose track_setup_overrides row pins a default_value is skipped,
//    so a hand-tuned per-track default always outranks the archetype's generic
//    lean. Rows that only narrow min/max do NOT skip: they are a legality
//    constraint, not an opinion about the starting value (and 384 of the 404
//    existing rows are exactly that), so skipping them would silently disable
//    the archetype shift on most tracks that have any override at all.
//
// Calibration: each fraction is (mean verified F1 2025 community submission
// for that archetype − the F1 2025 class default) divided by the param's
// legal span, i.e. the shift that actually lands the starter on what league
// drivers run at that kind of circuit. Because the generic class default sits
// noticeably away from real setups in a few params (front ARB 15 vs ~7–13,
// rear suspension 19 vs ~3–6), several archetypes carry a negative delta for
// those params — that is the correction, not a mistake. `mixed` is the
// measured neutral target for the archetype-less majority of circuits, so it
// is deliberately not empty: without it, mixed tracks would stay on the
// generic default while every other archetype moved to real-world values.
//
// Camber is intentionally absent. On F1 2025 the measured means for every
// archetype sit within 0.02° of each other at the negative end of a
// −3.50..−2.50 range (front) and −2.00..−1.00 (rear) — there is no archetype
// signal, less than two steps of headroom from the class default, and a
// fraction-of-span delta on a negative range is easy to sign-flip by mistake.

export type TrackArchetype =
  | "street_circuit"
  | "high_downforce_technical"
  | "high_speed_low_downforce"
  | "high_kerb"
  | "mixed";

// Deliberately loose. A measured offset can reach ~0.4 of the class span, and
// the clamp is computed against the *overridden* span when a track narrows a
// param's range — e.g. Monza's front wing is limited to 0..25, so its −18.7
// low-downforce shift is 0.75 of that narrowed span. A tighter cap would
// silently undershoot the calibration for exactly the tracks that need it
// most. Values are still clamped to the legal (possibly overridden) range.
const MAX_ARCHETYPE_DELTA_FRACTION = 0.8;

const TRACK_ARCHETYPE_PARAM_MAP: Record<TrackArchetype, ParamWeightMap> = {
  // n=5 verified F1 2025 submissions: more wing, less front ARB, little rear
  // ride-height drop (street setups carry rake, not a uniformly low car).
  street_circuit: {
    front_wing_aero: 0.116, // 28.8 vs 23
    rear_wing_aero: 0.136, // 29.8 vs 23
    front_ride_height: -0.27, // 19.6 vs 25
    rear_ride_height: -0.05, // 49.0 vs 50
    front_arb: -0.25, // 10.0 vs 15
    rear_arb: 0.5, // 19.2 vs 9, capped from 0.51
    front_suspension: 0.08, // 40.2 vs 37
    rear_suspension: -0.35, // 5.0 vs 19
  },
  // n=8: the strongest downforce lean of any archetype, but a lower front ARB
  // and much lower rear suspension than the class default.
  high_downforce_technical: {
    front_wing_aero: 0.262, // 36.1 vs 23
    rear_wing_aero: 0.238, // 34.9 vs 23
    front_ride_height: -0.17, // 21.6 vs 25
    rear_ride_height: -0.12, // 47.6 vs 50
    front_arb: -0.18, // 11.4 vs 15
    rear_arb: 0.5, // 19.4 vs 9, capped from 0.52
    front_suspension: 0.058, // 39.3 vs 37
    rear_suspension: -0.39, // 3.4 vs 19
  },
  // n=9: winged down hard, but — unlike the first pass — the front ride height
  // goes DOWN and the bars go UP relative to neutral; only the rear ride
  // height stays high. Sign fix from the measured means.
  high_speed_low_downforce: {
    front_wing_aero: -0.352, // 5.4 vs 23
    rear_wing_aero: -0.374, // 4.3 vs 23
    front_ride_height: -0.265, // 19.7 vs 25
    rear_ride_height: -0.16, // 46.8 vs 50
    front_arb: -0.23, // 10.4 vs 15
    rear_arb: 0.415, // 17.3 vs 9
    front_suspension: 0.098, // 40.9 vs 37
    rear_suspension: -0.358, // 4.7 vs 19
  },
  // n=2 only (Montreal), so treat as indicative: near-neutral wings, softer
  // suspension, the highest rear ARB of any archetype.
  high_kerb: {
    front_wing_aero: -0.08, // 19.0 vs 23
    rear_wing_aero: -0.1, // 18.0 vs 23
    front_ride_height: -0.25, // 20.0 vs 25
    front_arb: -0.1, // 13.0 vs 15
    rear_arb: 0.5, // 21.0 vs 9, capped from 0.60
    front_suspension: -0.225, // 28.0 vs 37
    rear_suspension: -0.375, // 4.0 vs 19
  },
  // n=93: the measured neutral target, applied as a baseline correction so
  // mixed circuits do not keep the generic default while other archetypes move
  // to measured values.
  mixed: {
    front_wing_aero: -0.064, // 19.8 vs 23
    rear_wing_aero: -0.124, // 16.8 vs 23
    front_ride_height: -0.12, // 22.6 vs 25
    rear_ride_height: -0.265, // 44.7 vs 50
    front_arb: -0.38, // 7.4 vs 15
    rear_arb: 0.265, // 14.3 vs 9
    front_suspension: 0.043, // 38.7 vs 37
    rear_suspension: -0.328, // 5.9 vs 19
  },
};

export function applyTrackArchetypeBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  archetype: string | null | undefined;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, archetype } = params;
  if (!archetype) return base;

  const map = TRACK_ARCHETYPE_PARAM_MAP[archetype as TrackArchetype];
  if (!map) return base;

  // Only a track override that actually pins a DEFAULT outranks the archetype.
  // Most rows in track_setup_overrides only narrow min/max (override_default
  // is null — true for 384 of 404 rows), which is a legality constraint, not
  // an opinion about the starting value. Skipping those was suppressing the
  // archetype shift on the wings at every low-downforce track.
  const overriddenKeys = new Set(
    overrides.filter((o) => o.override_default != null).map((o) => o.param_key)
  );
  const unfilteredMap = Object.fromEntries(
    Object.entries(map).filter(([paramKey]) => !overriddenKeys.has(paramKey))
  ) as ParamWeightMap;
  if (Object.keys(unfilteredMap).length === 0) return base;

  const adjustments = accumulateWeightedDeltas({
    paramRanges,
    overrides,
    sources: [
      {
        label: `track archetype ${archetype.replace(/_/g, " ")}`,
        normalizedValue: 1,
        map: unfilteredMap,
      },
    ],
    spanFromRange: true,
  });
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "track_archetype",
    maxDeltaFraction: MAX_ARCHETYPE_DELTA_FRACTION,
    modelSuffix: "track-archetype-v1",
    confidenceMultiplier: 1.0,
    layer: "track-type bias",
  });
}

// ---------------------------------------------------------------------------
// Driver style / car feel bias (deterministic)
// ---------------------------------------------------------------------------
//
// Reuses the same accumulateWeightedDeltas/applyDeltas core as team/driver
// and session bias above. car_feel_preference comes from the driver style
// questionnaire (pitboss.driver_style_profiles) and is a categorical
// self-report, not a continuous trait, so — same pattern as session bias —
// it's modeled as a single always-on source (normalizedValue: 1) whose
// weight map already encodes the full desired shift for that preference.
// "balanced" is intentionally an empty map: no bias, same baseline everyone
// else gets — that opt-out semantics is deliberate and preserved here.

// CHANGED — was 0.15, tied to the same ceiling as inferred team/driver-stat
// bias. Car feel preference is a direct driver self-report (higher signal
// than inferred traits) and is meant to shape the setup meaningfully from
// the first generation, not just nudge it. Raised to 0.22, then to 0.32
// because drivers said the profile barely showed in the setup.
// The cap is a safety ceiling: the weights below set the real move, and
// STYLE_WEIGHT_SCALE enlarges them so the profile shows clearly in the setup.
// Signs follow BALANCE_EFFECT_CANDIDATES: its front_grip entries are the
// direction that gives more rotation/oversteer, and each preference moves
// toward its stated feel (loose and aggressive toward rotation, planted and
// stable away from it).
const MAX_STYLE_DELTA_FRACTION = 0.32;
const STYLE_WEIGHT_SCALE = 1.25;

export type CarFeelPreference =
  | "loose_oversteer"
  | "planted_understeer"
  | "balanced"
  | "aggressive_rotation"
  | "stable_predictable";

const CAR_FEEL_PARAM_MAP: Record<CarFeelPreference, ParamWeightMap> = {
  loose_oversteer: {
    rear_wing_aero: -0.10,
    rear_arb: 0.10,
    rear_ride_height: 0.07,
    diff_adjustment_on_throttle: -0.10,
    // ADDED — higher rear pressure shrinks the rear contact patch (less
    // rear mechanical grip, promotes rotation); lower front pressure grows
    // the front patch (more front bite). Both push toward the requested
    // oversteer-on-demand feel. First-pass coefficient, not yet validated
    // against real driver feedback — same caveat as tyre_wear_management.
    rear_left_tyre_pressure: 0.03,
    rear_right_tyre_pressure: 0.03,
    front_left_tyre_pressure: -0.02,
    front_right_tyre_pressure: -0.02,
  },
  planted_understeer: {
    front_wing_aero: -0.10,
    front_arb: 0.09,
    rear_wing_aero: 0.06,
    diff_adjustment_on_throttle: 0.07,
    // ADDED — mirror of loose_oversteer: higher front pressure shrinks the
    // front contact patch, lower rear pressure grows the rear patch. Both
    // favor a planted, understeer-biased car.
    front_left_tyre_pressure: 0.02,
    front_right_tyre_pressure: 0.02,
    rear_left_tyre_pressure: -0.03,
    rear_right_tyre_pressure: -0.03,
  },
  balanced: {},
  aggressive_rotation: {
    rear_wing_aero: -0.15,
    rear_arb: 0.13,
    rear_ride_height: 0.09,
    diff_adjustment_on_throttle: -0.15,
    rear_toe_in: -0.04,
    // ADDED — largest pressure delta of the five preferences, matching how
    // much further this preference already pushes every other rear param.
    rear_left_tyre_pressure: 0.05,
    rear_right_tyre_pressure: 0.05,
    front_left_tyre_pressure: -0.03,
    front_right_tyre_pressure: -0.03,
  },
  stable_predictable: {
    front_wing_aero: -0.08,
    rear_wing_aero: 0.09,
    front_arb: 0.06,
    rear_arb: -0.06,
    diff_adjustment_on_throttle: 0.08,
    // ADDED — higher front pressure shrinks the front contact patch (less
    // front bite) and lower rear pressure grows the rear patch (more rear
    // grip). Both favor stability over outright rotation, consistent with
    // the rest of this preference's map.
    front_left_tyre_pressure: 0.02,
    front_right_tyre_pressure: 0.02,
    rear_left_tyre_pressure: -0.02,
    rear_right_tyre_pressure: -0.02,
  },
};

export function applyDriverStyleBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  carFeelPreference?: CarFeelPreference | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, carFeelPreference } = params;

  if (!carFeelPreference) return base;
  const map = CAR_FEEL_PARAM_MAP[carFeelPreference];
  if (!map || Object.keys(map).length === 0) return base;

  const scaledMap: ParamWeightMap = Object.fromEntries(
    Object.entries(map).map(([key, weight]) => [key, (weight ?? 0) * STYLE_WEIGHT_SCALE])
  );
  const adjustments = accumulateWeightedDeltas({
    paramRanges,
    overrides,
    sources: [
      {
        label: `driver style ${carFeelPreference.replace(/_/g, " ")}`,
        normalizedValue: 1,
        map: scaledMap,
      },
    ],
  });
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "trait_adjusted",
    maxDeltaFraction: MAX_STYLE_DELTA_FRACTION,
    modelSuffix: "style-bias-v1",
    confidenceMultiplier: 1.0,
    layer: "driver style",
  });
}

// ---------------------------------------------------------------------------
// Comparison-driver bias (LLM-derived, per-driver, freetext-sourced)
// ---------------------------------------------------------------------------
//
// Unlike CAR_FEEL_PARAM_MAP above (a fixed lookup keyed by one of 5 enum
// values), this layer's weight map is arbitrary and per-driver — generated
// once from driver_style_profiles.comparison_drivers + car_feel_notes (see
// the style profile save route and the `comparison_bias` action in
// /api/pitboss/llm) and cached on the row until those text fields change.
// This function only ever *applies* that
// cached map; it does not call the LLM itself, keeping this file free of
// I/O the same way every other bias layer here is.
//
// The clamp (0.15) sits just below the style layer's largest scaled weight
// (0.15 * 1.25 = 0.1875): car_feel_preference is a direct categorical
// self-report, while this is an LLM's interpretation of freetext — one
// inference step removed, so it gets slightly less trust. The 0.20 cap is a
// safety ceiling and does not bind while the clamp is 0.15.
//
// Every weight is re-clamped to +/-0.15 here regardless of what's stored on
// the row — defense in depth against a bad LLM generation slipping an
// outsized value past the generation-time validation and sitting on the
// row indefinitely.
const MAX_COMPARISON_DELTA_FRACTION = 0.20;
const COMPARISON_WEIGHT_CLAMP = 0.15;

export function applyComparisonBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  comparisonBias?: ParamWeightMap | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, comparisonBias } = params;

  if (!comparisonBias || Object.keys(comparisonBias).length === 0) return base;

  const clampedMap: ParamWeightMap = {};
  for (const [key, weight] of Object.entries(comparisonBias)) {
    if (typeof weight !== "number" || !Number.isFinite(weight)) continue;
    clampedMap[key] = clamp(weight, -COMPARISON_WEIGHT_CLAMP, COMPARISON_WEIGHT_CLAMP);
  }
  if (Object.keys(clampedMap).length === 0) return base;

  const adjustments = accumulateWeightedDeltas({
    paramRanges,
    overrides,
    sources: [
      {
        label: "driver comparison profile",
        normalizedValue: 1,
        map: clampedMap,
      },
    ],
  });
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "trait_adjusted",
    maxDeltaFraction: MAX_COMPARISON_DELTA_FRACTION,
    modelSuffix: "comparison-bias-v1",
    confidenceMultiplier: 1.0,
    layer: "comparison",
  });
}

// ---------------------------------------------------------------------------
// Telemetry performance bias (deterministic, outcome-driven)
// ---------------------------------------------------------------------------
//
// Every other layer above biases the setup toward what someone *ran* — a
// stated trait, a session type, a driver's stated feel preference. This is
// the first layer that biases toward what actually went *fast*.
//
// Only telemetry submissions (source: 'telemetry') carry a verified,
// game-reported lap time — self-reported and community setups have no
// outcome attached, so there's nothing to correlate for those. That filter
// happens at the query layer (the calling route), not on this type — the
// caller is expected to only pass telemetry-sourced submissions in here.
//
// Rank-based weighting, not a fitted trend line: telemetry sample sizes per
// track/car_class/session_type/conditions bucket will be small for a long
// time, and rank weighting is far more robust to a single outlier lap than
// regression would be. Fastest lap in the bucket carries the most
// influence, slowest the least; the existing confidence/verified weighting
// from submissionWeight is layered on top so a fast-but-low-confidence lap
// still doesn't dominate.
//
// Counted in distinct setups, not laps or submissions. Every telemetry upload
// is its own setup_submissions row (setups/telemetry-ingest inserts one per
// lap), so counting per submission meant twenty laps on one setup handed this
// layer twenty "samples" of the same values and cleared the gate on their own.
// A setup is identified by its values and enters once, carrying its fastest
// valid lap.
//
// One setup is enough to rank: a bucket with a single uploaded setup still
// pulls its weight from that setup's fastest lap, and the 20% delta cap
// below bounds what one setup can do. The gate only skips a bucket with no
// usable setup at all.
const MIN_TELEMETRY_SETUPS_FOR_PERFORMANCE_BIAS = 1;
const MAX_TELEMETRY_PERFORMANCE_DELTA_FRACTION = 0.20;

export interface TelemetryPerformanceSample extends SetupSubmissionInput {
  lap_time_seconds: number;
}

/**
 * Identity of a setup, from its param values: order-independent, and shared by
 * two laps that ran the same setup in a different session or by another
 * driver. Null when there is nothing usable to identify it by.
 */
function setupSignature(
  values: Record<string, number> | null | undefined
): string | null {
  if (!values || typeof values !== "object") return null;
  const entries = Object.entries(values)
    .filter(([, value]) => typeof value === "number" && Number.isFinite(value))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return entries.length > 0
    ? entries.map(([key, value]) => `${key}=${value}`).join("|")
    : null;
}

/**
 * Number of different setups in a submission list, not the number of rows.
 * Ten uploads of the same setup count as one. A row with no usable values
 * counts as its own entry so the count never under-reports.
 */
export function countDistinctSetups(submissions: SetupSubmissionInput[]): number {
  const seen = new Set<string>();
  let untagged = 0;
  for (const sub of submissions) {
    const signature = setupSignature(sub.setup_values);
    if (signature) seen.add(signature);
    else untagged += 1;
  }
  return seen.size + untagged;
}

function computeTelemetryPerformanceAdjustments(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  samples: TelemetryPerformanceSample[];
  requestingLeagueId: string | null;
}): { adjustments: DeltaAdjustment[]; setups: number } {
  const { base, paramRanges, samples, requestingLeagueId } = params;

  // One entry per setup, carrying its FASTEST valid lap: the lap that
  // describes what that setup can do, not a session's average lap.
  const bestBySetup = new Map<string, TelemetryPerformanceSample>();
  for (const sample of samples) {
    const lap = sample.lap_time_seconds;
    if (typeof lap !== "number" || !Number.isFinite(lap) || lap <= 0) continue;
    const signature = setupSignature(sample.setup_values);
    if (!signature) continue;
    const prior = bestBySetup.get(signature);
    if (!prior || lap < prior.lap_time_seconds) bestBySetup.set(signature, sample);
  }

  const ranked = Array.from(bestBySetup.entries()).sort(
    ([, a], [, b]) => a.lap_time_seconds - b.lap_time_seconds
  );
  const n = ranked.length;
  if (n < MIN_TELEMETRY_SETUPS_FOR_PERFORMANCE_BIAS) {
    return { adjustments: [], setups: n };
  }

  const weightBySetup = new Map<string, number>();
  ranked.forEach(([signature, sample], i) => {
    const rank = i + 1;
    const perfWeight = (n - rank + 1) / n;
    weightBySetup.set(signature, perfWeight * submissionWeight(sample, requestingLeagueId));
  });

  const adjustments: DeltaAdjustment[] = [];

  for (const range of paramRanges) {
    const currentValue = base.generated_setup[range.param_key];
    if (typeof currentValue !== "number") continue;

    let weightedSum = 0;
    let weightTotal = 0;
    for (const [signature, sample] of ranked) {
      const raw = sample.setup_values?.[range.param_key];
      if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
      const w = weightBySetup.get(signature) ?? 0;
      if (!Number.isFinite(w) || w <= 0) continue;
      weightedSum += raw * w;
      weightTotal += w;
    }
    if (weightTotal === 0) continue;

    const performanceValue = weightedSum / weightTotal;
    const delta = performanceValue - currentValue;

    // Skip shifts that will round away to nothing — no point recording a
    // rationale entry for a change smaller than the param's own step size.
    if (Math.abs(delta) < range.step / 2) continue;

    adjustments.push({
      param_key: range.param_key,
      delta,
      reason: `Fastest telemetry laps ran ${range.param_key.replace(/_/g, " ")} closer to ${performanceValue.toFixed(2)}${range.unit ? " " + range.unit : ""} (${n} setups)`,
    });
  }

  return { adjustments, setups: n };
}

export function applyTelemetryPerformanceBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  telemetrySamples: TelemetryPerformanceSample[];
  requestingLeagueId: string | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, telemetrySamples, requestingLeagueId } = params;

  const { adjustments, setups } = computeTelemetryPerformanceAdjustments({
    base,
    paramRanges,
    samples: telemetrySamples,
    requestingLeagueId,
  });
  if (adjustments.length === 0) return base;

  // Per setup, not per lap: forty laps across three setups is not forty units
  // of evidence.
  const confidenceMultiplier = clamp(1 + 0.01 * setups, 1, 1.15);

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "performance_adjusted",
    maxDeltaFraction: MAX_TELEMETRY_PERFORMANCE_DELTA_FRACTION,
    modelSuffix: "telemetry-performance-v1",
    confidenceMultiplier,
    layer: "telemetry performance",
  });
}

// ---------------------------------------------------------------------------
// Balance target bias (driver's explicit ask: a bit more understeer/oversteer)
// ---------------------------------------------------------------------------
//
// The car feel preference is a general personality; this is a specific ask for
// this track/session. The driver says the car is too pointy or too lazy and
// the generator moves the values that change balance, in the direction that
// fixes it. "neutral" is the default and changes nothing. It makes at most
// MAX_CORRECTION_MOVES moves (primary + helper); the protected params (brake
// pressure, camber, toe, tyre pressures) are never part of this layer, and a
// value already at its limit is replaced by the next fix for the same effect.
const MAX_BALANCE_DELTA_FRACTION = 0.18;
// The maximum aero targets ask for a bigger change than the grip targets.
const MAX_AERO_TARGET_DELTA_FRACTION = 0.35;
// The reduced aero targets move only the two wings.
const AERO_TARGET_MAX_MOVES = 2;

const AERO_TARGETS = new Set<BalanceTarget>([
  "maximum_downforce",
  "increased_downforce",
  "increased_top_speed",
  "maximum_top_speed",
]);

export type BalanceTarget =
  | "neutral"
  | "more_front_grip"
  | "more_rear_grip"
  | "maximum_downforce"
  | "increased_downforce"
  | "increased_top_speed"
  | "maximum_top_speed";

const BALANCE_TARGET_EFFECT: Record<Exclude<BalanceTarget, "neutral">, BalanceEffect> = {
  more_front_grip: "front_grip",
  more_rear_grip: "rear_grip",
  maximum_downforce: "max_downforce",
  increased_downforce: "more_downforce",
  increased_top_speed: "more_top_speed",
  maximum_top_speed: "max_top_speed",
};

export function applyBalanceTargetBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  balanceTarget?: BalanceTarget | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, balanceTarget } = params;
  if (!balanceTarget || balanceTarget === "neutral") return base;
  const effect = BALANCE_TARGET_EFFECT[balanceTarget];
  if (!effect) return base;

  const isAero = AERO_TARGETS.has(balanceTarget);
  const maxDeltaFraction = isAero ? MAX_AERO_TARGET_DELTA_FRACTION : MAX_BALANCE_DELTA_FRACTION;
  const moves = pickEffectCandidates({
    base,
    rangeByKey: new Map(paramRanges.map((r) => [r.param_key, r])),
    overrideByKey: new Map(overrides.map((o) => [o.param_key, o])),
    effect,
    maxMoves: isAero && !balanceTarget.startsWith("max") ? AERO_TARGET_MAX_MOVES : MAX_CORRECTION_MOVES,
    maxDeltaFraction,
    skipProtected: true,
    reasonPrefix: `balance target ${balanceTarget.replace(/_/g, " ")}: `,
  });
  if (moves.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments: moves,
    origin: "trait_adjusted",
    maxDeltaFraction,
    modelSuffix: "balance-target-v1",
    confidenceMultiplier: 1.0,
    layer: "balance target",
  });
}

// ---------------------------------------------------------------------------
// Time-per-change read (measured: how much lap time one slider step is worth)
// ---------------------------------------------------------------------------
//
// The performance layer above only ORDERS setups (fastest gets the most
// weight). This read answers a different question the driver cares about:
// "how much time does moving this slider one step gain or lose?" It fits a
// least-squares line of lap time against each parameter across the telemetry
// setups in the bucket, and reports the slope in seconds per slider step.
//
// Only reported when there are at least 3 different telemetry setups with
// different values for that parameter AND the setups are not all in one
// block of the range — with 1 or 2 setups a slope is a guess, not a
// measurement. The value is shown in the insights; it does not move the setup.
const MIN_SETUPS_FOR_TIME_PER_CHANGE = 3;
const MIN_STEP_RANGE_FOR_SLOPE = 3;

export interface TimePerChange {
  param_key: string;
  /** Seconds gained per step in the direction the fastest setup leans. */
  seconds_per_step: number;
  /** Steps from the current setup value toward the fastest setups' value. */
  steps_to_best: number;
  /** Seconds the move to the fastest setups' value is worth, by that slope. */
  seconds_available: number;
}

function computeTimePerChange(params: {
  samples: TelemetryPerformanceSample[];
  paramRanges: ParamRange[];
  base: GeneratedRecommendation;
  requestingLeagueId: string | null;
}): TimePerChange[] {
  const { samples, paramRanges, base, requestingLeagueId } = params;
  // One fastest lap per distinct setup, same identity the performance layer
  // uses. Without this, 10 laps on one setup would fake 10 data points.
  const bestBySetup = new Map<string, TelemetryPerformanceSample>();
  for (const sample of samples) {
    const lap = sample.lap_time_seconds;
    if (typeof lap !== "number" || !Number.isFinite(lap) || lap <= 0) continue;
    const signature = setupSignature(sample.setup_values);
    if (!signature) continue;
    const prior = bestBySetup.get(signature);
    if (!prior || lap < prior.lap_time_seconds) bestBySetup.set(signature, sample);
  }
  const setups = Array.from(bestBySetup.values());
  if (setups.length < MIN_SETUPS_FOR_TIME_PER_CHANGE) return [];

  const out: TimePerChange[] = [];
  for (const range of paramRanges) {
    const points: { x: number; y: number }[] = [];
    for (const s of setups) {
      const value = s.setup_values?.[range.param_key];
      if (typeof value !== "number" || !Number.isFinite(value)) continue;
      points.push({ x: value, y: s.lap_time_seconds });
    }
    if (points.length < MIN_SETUPS_FOR_TIME_PER_CHANGE) continue;
    const xs = points.map((p) => p.x);
    const spanSteps = (Math.max(...xs) - Math.min(...xs)) / (range.step || 1);
    if (spanSteps < MIN_STEP_RANGE_FOR_SLOPE) continue;

    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const meanY = points.reduce((a, b) => a + b.y, 0) / points.length;
    let num = 0;
    let den = 0;
    for (const p of points) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) ** 2;
    }
    if (den <= 0) continue;
    const slopePerUnit = num / den; // seconds per 1.0 of this param (negative = more gains time)
    const slopePerStep = slopePerUnit * (range.step || 1);
    if (!Number.isFinite(slopePerStep) || Math.abs(slopePerStep) < 1e-4) continue;

    // Target: the weighted value the fastest setups lean toward (the same
    // value the performance layer aimed for). Current: the generated value.
    const current = base.generated_setup[range.param_key];
    if (typeof current !== "number") continue;
    let wSum = 0;
    let wTotal = 0;
    // Rank weight: fastest setup heaviest, same as the performance layer.
    const ordered = [...setups].sort((a, b) => a.lap_time_seconds - b.lap_time_seconds);
    ordered.forEach((s, i) => {
      const v = s.setup_values?.[range.param_key];
      if (typeof v !== "number" || !Number.isFinite(v)) return;
      const rank = i + 1;
      const w = ((setups.length - rank + 1) / setups.length) * submissionWeight(s, requestingLeagueId);
      wSum += v * w;
      wTotal += w;
    });
    if (wTotal <= 0) continue;
    const target = wSum / wTotal;
    const step = range.step || 1;
    const stepsToBest = (target - current) / step;
    if (Math.abs(stepsToBest) < 0.5) continue;
    // Slope of lap time per step toward the target: negative slope in the
    // direction we move means time is gained, so report the gain (positive).
    const direction = Math.sign(stepsToBest);
    const gainPerStep = -(slopePerStep * direction);
    if (!Number.isFinite(gainPerStep) || gainPerStep <= 0) continue;
    out.push({
      param_key: range.param_key,
      seconds_per_step: Number(gainPerStep.toFixed(3)),
      steps_to_best: Number(Math.abs(stepsToBest).toFixed(1)),
      seconds_available: Number((gainPerStep * Math.abs(stepsToBest)).toFixed(3)),
    });
  }
  return out.sort((a, b) => b.seconds_available - a.seconds_available);
}

export function readTimePerChange(params: {
  samples: TelemetryPerformanceSample[];
  paramRanges: ParamRange[];
  base: GeneratedRecommendation;
  requestingLeagueId: string | null;
}): TimePerChange[] {
  return computeTimePerChange(params);
}

// ---------------------------------------------------------------------------
// Telemetry insight bias (deterministic, measured tyre data)
// ---------------------------------------------------------------------------
//
// The telemetry performance layer above compares whole setups by the lap
// time they produced. This layer uses the measured tyre data the generator's
// telemetry summary carries (per-corner surface temperature), turned into
// deltas by deriveTelemetryInsights in setup-engine-telemetry-insights.ts.
// Those deltas are already sized from each param's own range, so the cap
// here only bounds bad input: it sits below the performance layer's 20%.
export const MAX_TELEMETRY_INSIGHT_DELTA_FRACTION = 0.10;

export function applyTelemetryInsightBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  adjustments: DeltaAdjustment[];
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, adjustments } = params;
  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "telemetry_adjusted",
    maxDeltaFraction: MAX_TELEMETRY_INSIGHT_DELTA_FRACTION,
    modelSuffix: "telemetry-insights-v1",
    confidenceMultiplier: 1.0,
    layer: "telemetry insights",
  });
}

// ---------------------------------------------------------------------------
// Weather layer (wet / mixed): deterministic
// ---------------------------------------------------------------------------
//
// Until now `conditions` only filtered which setups were blended; no layer
// changed the values for rain, so a wet request could hand back a dry setup.
// This layer makes the rain moves every race engineer makes: more downforce,
// softer anti-roll bars and springs, a slightly higher car, less braking
// force and less front brake bias, less locking on and off throttle, less
// engine braking, less camber and toe, and slightly lower tyre pressures to
// grow the contact patch and add heat. Mixed conditions get half the wet move
// (rounded toward zero at the slider step; a move that rounds to zero is
// skipped). Every slider a driver can change for rain gets a move; a slider
// the car class does not have (engine braking on the 2025 cars) is skipped.
// Ballast and fuel load are left alone: they do not change with weather.
//
// The driver picked wet or mixed conditions, so this is a direct request and
// is not held back by the background-layer guard on brake pressure, camber,
// toe and tyre pressures.

export type WeatherCondition = "dry" | "wet" | "mixed";

interface WeatherMove {
  param_key: string;
  /** Share of the legal span moved in full wet conditions. */
  fraction: number;
  reason: string;
}

const WET_WEATHER_MOVES: WeatherMove[] = [
  { param_key: "front_wing_aero", fraction: 0.08, reason: "more front wing adds downforce for the rain" },
  { param_key: "rear_wing_aero", fraction: 0.1, reason: "more rear wing adds downforce for the rain" },
  { param_key: "front_arb", fraction: -0.07, reason: "a softer front anti-roll bar helps the front grip in the wet" },
  { param_key: "rear_arb", fraction: -0.07, reason: "a softer rear anti-roll bar helps the rear grip in the wet" },
  { param_key: "front_suspension", fraction: 0.07, reason: "softer front springs give the front more grip in the wet" },
  { param_key: "rear_suspension", fraction: 0.07, reason: "softer rear springs give the rear more traction in the wet" },
  { param_key: "front_ride_height", fraction: 0.06, reason: "a higher front ride height clears standing water" },
  { param_key: "rear_ride_height", fraction: 0.06, reason: "a higher rear ride height clears standing water" },
  { param_key: "brake_pressure", fraction: -0.05, reason: "lower brake pressure makes lock-up less likely in the wet" },
  { param_key: "front_brake_bias", fraction: -0.04, reason: "less front brake bias reduces front lock-up in the wet" },
  { param_key: "diff_adjustment_on_throttle", fraction: -0.06, reason: "less locking on throttle gives smoother traction in the wet" },
  { param_key: "diff_adjustment_off_throttle", fraction: -0.05, reason: "less locking off throttle smooths turn-in in the wet" },
  { param_key: "engine_braking", fraction: -0.05, reason: "less engine braking reduces rear lock-up under braking in the wet" },
  { param_key: "front_camber", fraction: 0.04, reason: "less negative front camber widens the front contact patch in the wet" },
  { param_key: "rear_camber", fraction: 0.04, reason: "less negative rear camber widens the rear contact patch in the wet" },
  { param_key: "front_toe_out", fraction: -0.04, reason: "less front toe-out calms turn-in and adds straight-line stability in the wet" },
  { param_key: "rear_toe_in", fraction: 0.03, reason: "more rear toe-in adds rear stability in the wet" },
  { param_key: "front_left_tyre_pressure", fraction: -0.04, reason: "lower front-left tyre pressure grows the contact patch and adds heat in the wet" },
  { param_key: "front_right_tyre_pressure", fraction: -0.04, reason: "lower front-right tyre pressure grows the contact patch and adds heat in the wet" },
  { param_key: "rear_left_tyre_pressure", fraction: -0.04, reason: "lower rear-left tyre pressure grows the contact patch and adds heat in the wet" },
  { param_key: "rear_right_tyre_pressure", fraction: -0.04, reason: "lower rear-right tyre pressure grows the contact patch and adds heat in the wet" },
];

// Sits above the largest wet fraction (0.10) so a wet move is never capped.
const MAX_WEATHER_DELTA_FRACTION = 0.12;

export function applyWeatherBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  conditions?: WeatherCondition | string | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, conditions } = params;
  if (conditions !== "wet" && conditions !== "mixed") return base;

  const scale = conditions === "wet" ? 1 : 0.5;
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const prefix = conditions === "wet" ? "Wet conditions: " : "Mixed conditions: ";
  const adjustments: DeltaAdjustment[] = [];

  for (const move of WET_WEATHER_MOVES) {
    const range = rangeByKey.get(move.param_key);
    if (!range || !base.rationale[move.param_key]) continue;
    const override = overrideByKey.get(move.param_key) ?? null;
    const { min, max } = resolveBounds(range, override);
    const span = max - min;
    if (!(span > 0)) continue;
    const step = range.step > 0 ? range.step : 1;

    let delta = move.fraction * span * scale;
    if (scale !== 1) {
      // Half the wet move, rounded toward zero on the slider grid.
      const steps = Math.trunc(delta / step);
      delta = Number((steps * step).toFixed(decimalsFor(step)));
    }
    if (!Number.isFinite(delta) || delta === 0) continue;
    if (!moveCanApply({ base, rangeByKey, overrideByKey, paramKey: move.param_key, delta, maxDeltaFraction: MAX_WEATHER_DELTA_FRACTION })) {
      continue;
    }
    adjustments.push({ param_key: move.param_key, delta, reason: `${prefix}${move.reason}.` });
  }

  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "weather_adjusted",
    maxDeltaFraction: MAX_WEATHER_DELTA_FRACTION,
    modelSuffix: `weather-${conditions}-v1`,
    confidenceMultiplier: 1.0,
    layer: "weather",
  });
}

// ---------------------------------------------------------------------------
// Tyre choice (compound) recommendation + setup bias
// ---------------------------------------------------------------------------
//
// The setup generator also picks which tyre compound the setup is for. "auto"
// takes a compound from the conditions, session type and track archetype; any
// other value is the driver's own pick. The setup is then tuned for that
// compound: soft tyres get a lower, stiffer peak-grip setup, hard tyres get a
// softer, cooler setup that protects them and adds heat, and intermediate or
// wet tyres get the rain moves the weather layer did not already apply.
// Medium is the neutral compound: the base setup already suits it.

export type TyreChoiceInput = "auto" | TyreCompound;

export interface TyreChoiceResult {
  /**
   * Compound the setup is tuned for. Null when the class locks the tyres
   * (F2 career) and the driver did not pick one: the setup is left neutral
   * for tyres instead of being tuned for a compound the game may not give.
   */
  compound: TyreCompound | null;
  /** Display name, for example "Medium". */
  label: string;
  /** One sentence saying why this compound was picked. */
  reason: string;
  /** True when the driver picked the compound, false when the generator picked it. */
  chosen_by_driver: boolean;
}

export function resolveTyreChoice(params: {
  conditions?: WeatherCondition | string | null;
  sessionType?: SessionType | string | null;
  archetype?: TrackArchetype | string | null;
  requested?: string | null;
  rule?: TyreChoiceRule | null;
}): TyreChoiceResult {
  const { conditions, sessionType, archetype, requested, rule } = params;

  if (isTyreCompound(requested)) {
    const label = TYRE_CHOICE_LABELS[requested];
    return {
      compound: requested,
      label,
      reason: `You chose ${label.toLowerCase()} tyres, so the setup is tuned for them.`,
      chosen_by_driver: true,
    };
  }

  if (conditions === "wet") {
    return {
      compound: "wet",
      label: TYRE_CHOICE_LABELS.wet,
      reason: "Wet conditions: full wet tyres clear standing water and give the most grip.",
      chosen_by_driver: false,
    };
  }
  if (conditions === "mixed") {
    if (rule && !rule.compounds.includes("intermediate")) {
      return {
        compound: "wet",
        label: TYRE_CHOICE_LABELS.wet,
        reason: "Mixed conditions: this class has no intermediate tyre, so it runs wet tyres on a damp or drying track.",
        chosen_by_driver: false,
      };
    }
    return {
      compound: "intermediate",
      label: TYRE_CHOICE_LABELS.intermediate,
      reason: "Mixed conditions: intermediate tyres work on a damp or drying track.",
      chosen_by_driver: false,
    };
  }
  if (rule?.dryCompoundLocked) {
    // F2 career gives the tyres for the round and session and the generator
    // does not know which ones the game gives. Stay neutral until the driver picks it.
    return {
      compound: null,
      label: "Locked compound",
      reason:
        rule.lockedDryNote ??
        "This class locks the tyres to the ones the game gives you, so the setup is not tuned for one tyre. Pick the compound your game gives you.",
      chosen_by_driver: false,
    };
  }
  if (sessionType === "race" || sessionType === "sprint") {
    if (archetype === "street_circuit" || archetype === "high_kerb") {
      return {
        compound: "hard",
        label: TYRE_CHOICE_LABELS.hard,
        reason: "Dry race at a high-wear circuit: hard tyres last longer over a stint.",
        chosen_by_driver: false,
      };
    }
    return {
      compound: "medium",
      label: TYRE_CHOICE_LABELS.medium,
      reason: "Dry race: medium tyres balance grip and tyre life.",
      chosen_by_driver: false,
    };
  }
  return {
    compound: "soft",
    label: TYRE_CHOICE_LABELS.soft,
    reason: "Dry short run: soft tyres give the most grip for a fast lap.",
    chosen_by_driver: false,
  };
}

interface TyreChoiceMove {
  param_key: string;
  /** Share of the legal span moved. */
  fraction: number;
  reason: string;
}

// First-pass tuning, not measured telemetry: expect to adjust these
// coefficients once they have been driven.
const SOFT_TYRE_MOVES: TyreChoiceMove[] = [
  { param_key: "front_wing_aero", fraction: 0.03, reason: "a little more front wing uses the soft tyre's peak grip" },
  { param_key: "rear_wing_aero", fraction: 0.03, reason: "a little more rear wing uses the soft tyre's peak grip" },
  { param_key: "front_ride_height", fraction: -0.05, reason: "a lower front ride height adds downforce for peak grip on softs" },
  { param_key: "rear_ride_height", fraction: -0.05, reason: "a lower rear ride height adds downforce for peak grip on softs" },
  { param_key: "front_suspension", fraction: -0.04, reason: "stiffer front springs sharpen response on softs" },
  { param_key: "rear_suspension", fraction: -0.04, reason: "stiffer rear springs sharpen response on softs" },
  { param_key: "front_arb", fraction: 0.03, reason: "a stiffer front anti-roll bar sharpens turn-in on softs" },
  { param_key: "rear_arb", fraction: 0.03, reason: "a stiffer rear anti-roll bar sharpens rotation on softs" },
];

const HARD_TYRE_MOVES: TyreChoiceMove[] = [
  { param_key: "front_wing_aero", fraction: 0.02, reason: "a little more front wing protects the harder tyre over a stint" },
  { param_key: "rear_wing_aero", fraction: 0.04, reason: "more rear wing protects the harder tyre over a long run" },
  { param_key: "front_arb", fraction: -0.05, reason: "a softer front anti-roll bar adds mechanical grip on hard tyres" },
  { param_key: "rear_arb", fraction: -0.05, reason: "a softer rear anti-roll bar adds mechanical grip on hard tyres" },
  { param_key: "front_suspension", fraction: 0.03, reason: "softer front springs help the hard tyre work over bumps and kerbs" },
  { param_key: "rear_suspension", fraction: 0.03, reason: "softer rear springs help the hard tyre work over bumps and kerbs" },
  { param_key: "front_left_tyre_pressure", fraction: -0.03, reason: "lower front-left pressure adds heat to the hard tyre and grows the contact patch" },
  { param_key: "front_right_tyre_pressure", fraction: -0.03, reason: "lower front-right pressure adds heat to the hard tyre and grows the contact patch" },
  { param_key: "rear_left_tyre_pressure", fraction: -0.03, reason: "lower rear-left pressure adds heat to the hard tyre and grows the contact patch" },
  { param_key: "rear_right_tyre_pressure", fraction: -0.03, reason: "lower rear-right pressure adds heat to the hard tyre and grows the contact patch" },
];

// Sits above the largest tyre-choice fraction (0.10, or 0.15 for super soft) so no move is capped.
const MAX_TYRE_CHOICE_DELTA_FRACTION = 0.12;

export function applyTyreChoiceBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  choice: TyreChoiceResult;
  conditions?: WeatherCondition | string | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, choice, conditions } = params;
  // A locked compound (F2, Auto) applies no tyre tuning so the setup stays
  // usable with whatever dry compound the game gives.
  const compound = choice.compound;
  if (!compound) return base;
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const adjustments: DeltaAdjustment[] = [];

  if (compound === "supersoft" || compound === "soft" || compound === "hard") {
    // Super soft is the softest dry tyre: same moves as soft, at a larger scale.
    const softScale = compound === "supersoft" ? 1.5 : 1;
    const moves = compound === "hard" ? HARD_TYRE_MOVES : SOFT_TYRE_MOVES;
    for (const move of moves) {
      const range = rangeByKey.get(move.param_key);
      if (!range || !base.rationale[move.param_key]) continue;
      const override = overrideByKey.get(move.param_key) ?? null;
      const { min, max } = resolveBounds(range, override);
      const span = max - min;
      if (!(span > 0)) continue;
      const delta = move.fraction * span * softScale;
      if (!moveCanApply({ base, rangeByKey, overrideByKey, paramKey: move.param_key, delta, maxDeltaFraction: MAX_TYRE_CHOICE_DELTA_FRACTION })) {
        continue;
      }
      adjustments.push({
        param_key: move.param_key,
        delta,
        reason: `${choice.label} tyres: ${move.reason}.`,
      });
    }
  }

  if (compound === "intermediate" || compound === "wet") {
    // Rain moves the weather layer has not applied yet: wet conditions already
    // ran them at full scale, mixed conditions at half scale.
    const weatherScale = conditions === "wet" ? 1 : conditions === "mixed" ? 0.5 : 0;
    const tyreScale = compound === "wet" ? 1 : 0.5;
    const extraScale = tyreScale - weatherScale;
    if (extraScale > 0) {
      for (const move of WET_WEATHER_MOVES) {
        const range = rangeByKey.get(move.param_key);
        if (!range || !base.rationale[move.param_key]) continue;
        const override = overrideByKey.get(move.param_key) ?? null;
        const { min, max } = resolveBounds(range, override);
        const span = max - min;
        if (!(span > 0)) continue;
        const step = range.step > 0 ? range.step : 1;
        let delta = move.fraction * span * extraScale;
        if (extraScale !== 1) {
          const steps = Math.trunc(delta / step);
          delta = Number((steps * step).toFixed(decimalsFor(step)));
        }
        if (!Number.isFinite(delta) || delta === 0) continue;
        if (!moveCanApply({ base, rangeByKey, overrideByKey, paramKey: move.param_key, delta, maxDeltaFraction: MAX_TYRE_CHOICE_DELTA_FRACTION })) {
          continue;
        }
        adjustments.push({
          param_key: move.param_key,
          delta,
          reason: `${choice.label} tyres: ${move.reason}.`,
        });
      }
    }
  }

  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "tyre_choice_adjusted",
    maxDeltaFraction: MAX_TYRE_CHOICE_DELTA_FRACTION,
    modelSuffix: `tyre-choice-${compound}-v1`,
    confidenceMultiplier: 1.0,
    layer: "tyre choice",
  });
}

// ---------------------------------------------------------------------------
// Coach suggestion layer (direct driver request)
// ---------------------------------------------------------------------------
//
// Values the fast-lap coach found on the driver's faster laps. The driver
// asked to use them, so this is a direct request: it is not capped by
// MAX_CORRECTION_MOVES, every target slider moves to its suggested value
// (clamped to the legal range).

const MAX_COACH_DELTA_FRACTION = 1.0;

export function applyCoachValuesBias(params: {
  base: GeneratedRecommendation;
  paramRanges: ParamRange[];
  overrides: TrackOverride[];
  values?: Record<string, number> | null;
}): GeneratedRecommendation {
  const { base, paramRanges, overrides, values } = params;
  if (!values) return base;
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const adjustments: DeltaAdjustment[] = [];

  for (const [key, raw] of Object.entries(values)) {
    if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
    const range = rangeByKey.get(key);
    if (!range || !base.rationale[key]) continue;
    const { min, max } = resolveBounds(range, overrideByKey.get(key));
    const target = roundToStep(clamp(raw, min, max), min, range.step, max);
    const current = base.generated_setup[key];
    if (typeof current !== "number") continue;
    const delta = target - current;
    if (Math.abs(delta) < (range.step > 0 ? range.step : 1) / 2) continue;
    const unit = range.unit ? ` ${range.unit}` : "";
    adjustments.push({
      param_key: key,
      delta,
      reason: `Coach: faster laps used ${key.replace(/_/g, " ")} at ${target}${unit}.`,
    });
  }

  if (adjustments.length === 0) return base;

  return applyDeltas({
    base,
    paramRanges,
    overrides,
    adjustments,
    origin: "coach_adjusted",
    maxDeltaFraction: MAX_COACH_DELTA_FRACTION,
    modelSuffix: "coach-values-v1",
    confidenceMultiplier: 1.0,
    layer: "coach suggestion",
  });
}
