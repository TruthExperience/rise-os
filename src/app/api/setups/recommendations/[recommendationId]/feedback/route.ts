import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthedDriver } from '@/lib/getSupabaseUserId';
import { pbSetupFeedback } from '@/lib/pitboss-llm';
import { applyFeedbackAdjustments, applyParcFermeToFeedbackMoves, isParcFermeAllowedParam, planComplaintMoves, resolveBounds, type BalanceEffect, type FeedbackAdjustment, type GeneratedRecommendation, type ParcFermeBlockedMove } from '@/lib/pitboss/setup-engine';
import { PARC_FERME_ALLOWED_TEXT, setupParamEffect, setupParamLabel } from '@/lib/pitboss/setup-labels';
import { fetchParamRanges, fetchOverrides } from '@/lib/pitboss/setup-engine-data';
import { fetchTelemetryContext } from '@/lib/pitboss/setup-engine-telemetry';

export const dynamic = 'force-dynamic';
// The worker walks a free-model waterfall (10s per model), so a slow run can
// pass the old 25s client timeout. Give the route and the worker call room.
export const maxDuration = 60;
const SETUP_FEEDBACK_TIMEOUT_MS = 55_000;

const MAX_FEEDBACK_LENGTH = 2000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Balance problems the driver's words name. When the complaint names exactly
// one, planComplaintMoves fills in every slider that fixes it, so the setup
// moves everything that helps even if the model named only a few. A mixed
// complaint (for example understeer in slow corners and oversteer in fast
// ones) names both, and is left to the model to split.
function detectBalanceEffects(feedback: string): BalanceEffect[] {
  const text = feedback.toLowerCase();
  const front = /\b(understeer\w*|understearing|pushes?|pushing|won['\u2019]?t turn|doesn['\u2019]?t turn|tight)\b/;
  const rear = /\b(oversteer\w*|overstearing|loose|snapp?(?:y|ed|ing)?|spin(?:s|ning)?|wheelspin|traction)\b/;
  const effects: BalanceEffect[] = [];
  if (front.test(text)) effects.push('front_grip');
  if (rear.test(text)) effects.push('rear_grip');
  return effects.length === 1 ? effects : [];
}

function summaryForFilledComplaint(effects: BalanceEffect[]): string {
  if (effects.includes('front_grip')) {
    return 'Understeer: moved every slider that gives the front more grip or the rear less.';
  }
  if (effects.includes('rear_grip')) {
    return 'Oversteer: moved every slider that gives the rear more grip or the front less.';
  }
  return '';
}

interface FeedbackRequestBody {
  feedback_text: string;
  // driver_id / discord_id in the body are ignored. The driver is always the
  // signed-in one (see getAuthedDriver below).
  driver_id?:    string;
  discord_id?:   string;
  // Parc fermé: when true, only the allowed sliders may change. The page
  // sends the toggle; a parent row built with parc fermé on also counts.
  parc_ferme?:   boolean;
}

// Parc fermé, feedback step: the model was only given the allowed sliders, so
// a move it made on a blocked slider was never part of the plan. Say that parc
// fermé blocked those sliders and that they keep the current setup value. Do
// not list them under "held back" with from → to: the setup never held them.
function summaryForBlockedParcFerme(
  blocked: ParcFermeBlockedMove[],
  allowedChanges: number
): string {
  const names = blocked
    .slice(0, 8)
    .map((m) => setupParamLabel(m.param_key));
  const rest = blocked.length > 8 ? ' and more' : '';
  const allowedNote = allowedChanges > 0
    ? `The moves below use only the sliders parc fermé allows.`
    : `No allowed slider could make a move for this feedback.`;
  return `Parc fermé is on: only ${PARC_FERME_ALLOWED_TEXT} can change. Parc fermé blocked ${names.join(', ')}${rest}; ${blocked.length === 1 ? 'this slider keeps' : 'these sliders keep'} the current setup value. ${allowedNote}`;
}

// One entry per blocked slider: the worker's parc_ferme_held_back list first
// (moves it dropped or the model reported), then any blocked move from the
// route's own plan that the worker list does not name. Entries for allowed
// sliders or without a usable slider name and number are skipped. When both
// lists name the same slider, the deltas are added and the reasons joined.
function collectBlockedParcFerme(
  workerHeldBack: Array<{ param_key: string; delta: number; reasoning?: string }> | undefined,
  planBlocked: ParcFermeBlockedMove[]
): ParcFermeBlockedMove[] {
  const byKey = new Map<string, ParcFermeBlockedMove>();
  for (const move of [...(workerHeldBack ?? []), ...planBlocked]) {
    if (typeof move.param_key !== 'string' || !move.param_key) continue;
    if (typeof move.delta !== 'number' || !Number.isFinite(move.delta)) continue;
    if (isParcFermeAllowedParam(move.param_key)) continue;
    const reason = ('reason' in move ? move.reason : move.reasoning) ?? '';
    const prior = byKey.get(move.param_key);
    if (prior) {
      prior.delta = Number((prior.delta + move.delta).toFixed(2));
      if (reason && !prior.reason.includes(reason)) {
        prior.reason = prior.reason ? `${prior.reason}; ${reason}` : reason;
      }
      continue;
    }
    byKey.set(move.param_key, {
      param_key: move.param_key,
      delta: Number(move.delta.toFixed(2)),
      reason,
    });
  }
  return Array.from(byKey.values());
}

export async function POST(
  req: NextRequest,
  { params }: { params: { recommendationId: string } }
) {
  // Every call here costs an LLM request and writes new recommendation rows,
  // so it needs a signed-in driver, and attribution comes from the session.
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseAdmin = createAdminClient();
  const { recommendationId } = params;

  if (!UUID_RE.test(recommendationId)) {
    return NextResponse.json({ error: 'Invalid recommendation id' }, { status: 400 });
  }

  let body: FeedbackRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { feedback_text, parc_ferme: parcFermeFlag } = body ?? ({} as FeedbackRequestBody);

  if (parcFermeFlag != null && typeof parcFermeFlag !== 'boolean') {
    return NextResponse.json({ error: 'parc_ferme must be true or false' }, { status: 400 });
  }

  if (typeof feedback_text !== 'string' || !feedback_text.trim()) {
    return NextResponse.json({ error: 'feedback_text is required' }, { status: 400 });
  }
  if (feedback_text.length > MAX_FEEDBACK_LENGTH) {
    return NextResponse.json(
      { error: `feedback_text must be ${MAX_FEEDBACK_LENGTH} characters or fewer` },
      { status: 400 }
    );
  }

  // 1. Load the recommendation being reacted to
  const { data: rec, error: recErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_recommendations')
    .select('id, league_id, car_class_id, track_id, conditions, session_type, driver_id, generated_setup, rationale, confidence, baseline_used, model, car_team_id, career_driver_id, test_plan, test_plan_results')
    .eq('id', recommendationId)
    .single();

  if (recErr || !rec) {
    return NextResponse.json(
      { error: `Recommendation not found: ${recErr?.message ?? recommendationId}` },
      { status: 404 }
    );
  }

  // Only the driver the recommendation was generated for can react to it.
  // Recommendations generated while signed out have no driver_id; those stay
  // open to any signed-in driver who holds the (unguessable) id.
  if (rec.driver_id && rec.driver_id !== driver.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const generatedSetup = (rec.generated_setup ?? {}) as Record<string, number>;
  const knownParamKeys = Object.keys(generatedSetup);
  // Parc fermé is on when the page sends the flag, or when the recommendation
  // was built with parc fermé on (its model carries the +parc-ferme-v1 suffix).
  const parcFermeOn = parcFermeFlag === true || String(rec.model ?? '').includes('+parc-ferme-v1');
  const parcFermeAllowed = (key: string) => isParcFermeAllowedParam(key);

  if (knownParamKeys.length === 0) {
    return NextResponse.json(
      { error: 'Recommendation has no setup params to adjust against' },
      { status: 422 }
    );
  }

  // 2. Load param ranges + overrides — applyFeedbackAdjustments needs these
  //    for override-aware clamping, not just raw min/max.
  let paramRanges, overrides;
  try {
    [paramRanges, overrides] = await Promise.all([
      fetchParamRanges(rec.car_class_id, rec.session_type),
      fetchOverrides(rec.track_id, rec.car_class_id),
    ]);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load setup engine inputs' },
      { status: 500 }
    );
  }

  // 2b. Measured telemetry for this driver/track/class (falls back to the pool).
  //     Best-effort: never throws, returns { available: false } on any problem.
  const telemetryContext = await fetchTelemetryContext({
    driverId:    driver.id,
    trackId:     rec.track_id,
    carClassId:  rec.car_class_id,
    sessionType: rec.session_type,
  });

  // 2c. Legal bounds and the physical effect of every param the model may
  //     move. Without them it picked a direction blind: a driver reporting no
  //     straight-line speed got +5 rear wing aero, i.e. more drag — the exact
  //     opposite (see the SETUP_PARAM_EFFECTS comment in setup-labels.ts).
  //     Bounds are override-aware, the same ones the engine clamps to.
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const param_ranges: Array<{
    param_key: string;
    min: number;
    max: number;
    step: number;
    current: number | undefined;
  }> = [];
  for (const key of knownParamKeys) {
    const range = rangeByKey.get(key);
    if (!range) continue;
    const { min, max } = resolveBounds(range, overrideByKey.get(key));
    if (parcFermeOn && !parcFermeAllowed(key)) continue;
    param_ranges.push({ param_key: key, min, max, step: range.step, current: generatedSetup[key] });
  }
  // Only params that have a range: applyDeltas skips a key it has no range
  // for, so advertising one in the effects block would invite a delta that can
  // never land. These are the keys the model may move and the keys the route
  // accepts back, so every slider with a current value and a legal range is
  // open to feedback.
  const movableKeys = param_ranges.map((r) => r.param_key);
  const movableKeySet = new Set(movableKeys);
  const param_effects = Object.fromEntries(
    param_ranges.map((r) => [r.param_key, setupParamEffect(r.param_key)])
  );

  // 3. Call the LLM layer (worker-side /setup-feedback — engine stays pure/LLM-free)
  // ADDED — wrap in try/catch. Previously an uncaught exception here (bad
  // PITBOSS_WORKER_URL, network failure, non-JSON worker response) bypassed
  // every parse_error/logging path below and surfaced a raw error string
  // straight to the driver-facing UI ("The string did not match the
  // expected pattern.").
  let llmResult;
  try {
    llmResult = await pbSetupFeedback(
      feedback_text,
      movableKeys,
      {
        car_class_id:  rec.car_class_id,
        track_id:      rec.track_id,
        conditions:    rec.conditions,
        session_type:  rec.session_type,
        current_setup: generatedSetup,
        param_ranges,
        param_effects,
        // null when no telemetry exists; the worker prompt handles both cases.
        // upload_ids are DB ids the LLM can't use; drop them to keep the prompt small.
        telemetry:     telemetryContext.available
          ? (({ upload_ids, ...rest }) => rest)(telemetryContext)
          : null,
        ...(parcFermeOn
          ? {
              parc_ferme: true,
              parc_ferme_allowed: movableKeys,
            }
          : {}),
      },
      rec.league_id,
      SETUP_FEEDBACK_TIMEOUT_MS
    );
  } catch (err) {
    // ADDED — log this the same way a parse_error is logged, so it shows up
    // in setup_feedback for review, then return a clean 502 instead of
    // letting the raw exception bubble to the client unhandled.
    const detail = err instanceof Error ? err.message : 'Unknown error contacting setup feedback service';

    const { error: logErr } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_feedback')
      .insert({
        recommendation_id: recommendationId,
        driver_id:          driver.id,
        feedback_text,
        llm_adjustments:    [],
        llm_summary:        null,
        llm_tags:           { transport_error: true, detail },
      });

    if (logErr) {
      // Non-fatal — still return the original transport error to the client.
      console.error('Failed to log transport-error feedback:', logErr.message);
    }

    return NextResponse.json(
      { error: `Setup feedback service unavailable: ${detail}` },
      { status: 502 }
    );
  }

  if ('error' in llmResult) {
    return NextResponse.json({ error: llmResult.error }, { status: 502 });
  }

  // 4. Parse failure — log the feedback, don't fabricate adjustments, flag for manual review
  if (llmResult.parse_error) {
    const { error: logErr } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_feedback')
      .insert({
        recommendation_id: recommendationId,
        driver_id:          driver.id,
        feedback_text,
        llm_adjustments:    [],
        llm_summary:        null,
        llm_tags:           { parse_error: true, raw: llmResult.raw ?? null, model: llmResult.model },
      });

    if (logErr) {
      return NextResponse.json({ error: `Failed to log feedback: ${logErr.message}` }, { status: 500 });
    }

    return NextResponse.json(
      { adjustments: [], summary: 'Model response could not be parsed. Flagged for manual review.', parse_error: true, resulting_recommendation_id: null },
      { status: 200 }
    );
  }

  // 5. Defense-in-depth: re-validate shape before handing to the engine.
  //    The engine itself will also silently ignore any param_key it doesn't
  //    recognize (see applyFeedbackAdjustments), but we still gate here so
  //    we can tell the difference between "nothing to apply" and "engine
  //    rejected everything" for the response.
  // Confidence rides along with the delta: it is the badge the panel shows, and
  // the engine's own adjustment shape has no room for it.
  type ValidatedAdjustment = FeedbackAdjustment & { confidence: 'low' | 'medium' | 'high' };
  const validated: ValidatedAdjustment[] = [];
  for (const adj of llmResult.adjustments) {
    if (!movableKeySet.has(adj.param_key)) continue;
    if (typeof adj.delta !== 'number' || !Number.isFinite(adj.delta)) continue;
    if (!['low', 'medium', 'high'].includes(adj.confidence)) continue;
    validated.push({
      param_key:  adj.param_key,
      delta:      adj.delta,
      reason:     adj.reasoning,
      confidence: adj.confidence as ValidatedAdjustment['confidence'],
    });
  }

  // 5b. Build the base recommendation. A slider with a value but no stored
  //     rationale would be skipped by applyDeltas, so give it a minimal
  //     rationale here: every slider the feedback can move has one.
  const baseRationale: GeneratedRecommendation['rationale'] = {
    ...((rec.rationale ?? {}) as GeneratedRecommendation['rationale']),
  };
  for (const r of param_ranges) {
    if (baseRationale[r.param_key]) continue;
    const value = generatedSetup[r.param_key];
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    baseRationale[r.param_key] = {
      value,
      unit: rangeByKey.get(r.param_key)?.unit ?? '',
      origin: 'weighted_average',
      override_applied: false,
      contributors: [],
    };
  }
  const base: GeneratedRecommendation = {
    generated_setup: generatedSetup,
    rationale:        baseRationale,
    confidence:       Number(rec.confidence),
    baseline_used:    Boolean(rec.baseline_used),
    model:            rec.model,
  };

  // 6. A complaint moves every slider the feedback names that can legally move,
  //    a slider already at its limit is replaced by the next parameter for the
  //    same effect, and a complaint about one balance problem fills in every
  //    slider that fixes it (see planComplaintMoves). Every check below then
  //    uses these effective moves, so the reported and stored adjustments
  //    match the values that actually change.
  //    With parc fermé on, only the allowed sliders may move (param_ranges and
  //    movableKeys already hold just those). A move the model still returned
  //    on any other slider is dropped and reported as blocked by parc fermé.
  //    The understeer/oversteer fill-in still runs on the allowed sliders.
  const balanceEffects = detectBalanceEffects(feedback_text);
  const parcFermePlan = parcFermeOn
    ? applyParcFermeToFeedbackMoves({
        base,
        paramRanges,
        overrides,
        adjustments: validated,
        fillEffects: balanceEffects,
      })
    : null;
  // Blocked moves: the worker drops moves on blocked sliders (and the model
  // can report them in held_back_moves) and returns them as
  // parc_ferme_held_back; the route's own parc-fermé plan holds the moves it
  // sent. Both lists go into parc_ferme_blocked.
  const parcFermeBlocked: ParcFermeBlockedMove[] = parcFermeOn
    ? collectBlockedParcFerme(llmResult.parc_ferme_held_back, parcFermePlan?.blocked ?? [])
    : [];
  type EffectiveAdjustment = ValidatedAdjustment & { reason: string };
  const feedbackEffective: EffectiveAdjustment[] = parcFermePlan
    ? parcFermePlan.adjustments.map((a) => {
        const source = validated.find((v) => v.param_key === a.param_key);
        return {
          param_key: a.param_key,
          delta: a.delta,
          reason: a.reason,
          confidence: source?.confidence ?? 'medium',
        };
      })
    : planComplaintMoves({
        base,
        paramRanges,
        overrides,
        adjustments: validated,
        fillEffects: balanceEffects,
      }).map((plan) => ({
        param_key: plan.adjustment.param_key,
        delta: plan.adjustment.delta,
        reason: plan.adjustment.reason,
        confidence: plan.source ? plan.source.confidence : 'medium',
      }));

  // 6c. Test plan results: the driver marked each step of the test plan as
  //     kept or reverted after the next run.
  //     Kept: the tested value stays in the new setup, unless the new feedback
  //     already moved the slider to it.
  //     Reverted: a new feedback move in the same direction is dropped, since
  //     that change was already tried and reverted.
  const storedTestPlan: Array<{ param_key: string; from: number; to: number }> = [];
  if (Array.isArray(rec.test_plan)) {
    for (const step of rec.test_plan as unknown[]) {
      if (!step || typeof step !== 'object') continue;
      const s = step as Record<string, unknown>;
      if (typeof s.param_key !== 'string') continue;
      if (typeof s.from !== 'number' || !Number.isFinite(s.from)) continue;
      if (typeof s.to !== 'number' || !Number.isFinite(s.to)) continue;
      storedTestPlan.push({ param_key: s.param_key, from: s.from, to: s.to });
    }
  }
  const testPlanStepByKey = new Map(storedTestPlan.map((s) => [s.param_key, s]));
  const testPlanOutcomeByKey = new Map<string, 'kept' | 'reverted'>();
  if (Array.isArray(rec.test_plan_results)) {
    for (const result of rec.test_plan_results as unknown[]) {
      if (!result || typeof result !== 'object') continue;
      const r = result as Record<string, unknown>;
      if (typeof r.param_key !== 'string') continue;
      if (!testPlanStepByKey.has(r.param_key)) continue;
      if (r.outcome !== 'kept' && r.outcome !== 'reverted') continue;
      testPlanOutcomeByKey.set(r.param_key, r.outcome);
    }
  }

  const testPlanNotes: string[] = [];
  const keptFeedbackMoves = feedbackEffective.filter((adj) => {
    if (testPlanOutcomeByKey.get(adj.param_key) !== 'reverted') return true;
    const step = testPlanStepByKey.get(adj.param_key);
    if (!step) return true;
    const stepDirection = Math.sign(step.to - step.from);
    if (stepDirection === 0 || Math.sign(adj.delta) !== stepDirection) return true;
    testPlanNotes.push(
      `Reverted test plan step ${setupParamLabel(adj.param_key)} (${step.from} → ${step.to}): the new feedback asked for the same direction, so that move was dropped.`
    );
    return false;
  });
  const keptTestPlanMoves: EffectiveAdjustment[] = [];
  for (const step of storedTestPlan) {
    if (testPlanOutcomeByKey.get(step.param_key) !== 'kept') continue;
    if (!movableKeySet.has(step.param_key)) continue;
    const range = rangeByKey.get(step.param_key);
    if (!range) continue;
    const { min, max } = resolveBounds(range, overrideByKey.get(step.param_key));
    const before = generatedSetup[step.param_key];
    if (typeof before !== 'number' || !Number.isFinite(before)) continue;
    const target = Math.min(max, Math.max(min, step.to));
    const delta = Number((target - before).toFixed(2));
    if (delta === 0) continue;
    keptTestPlanMoves.push({
      param_key: step.param_key,
      delta,
      reason: `Test plan change kept after the last run (${setupParamLabel(step.param_key)} ${step.from} → ${step.to}).`,
      confidence: 'high',
    });
    testPlanNotes.push(
      `Kept test plan step ${setupParamLabel(step.param_key)}: ${before} → ${target}.`
    );
  }
  const effective: EffectiveAdjustment[] = [...keptFeedbackMoves, ...keptTestPlanMoves];
  const planned = effective;
  if (testPlanNotes.length > 0) {
    llmResult.summary = `${llmResult.summary ?? ''} ${testPlanNotes.join(' ')}`.trim();
  }
  const blockedSummary = parcFermeOn && parcFermeBlocked.length > 0
    ? summaryForBlockedParcFerme(parcFermeBlocked, planned.length)
    : '';

  // Parc fermé blocked every move: the model only asked for blocked sliders
  // and the allowed fill-in found nothing that can move. The setup does not
  // change; the driver sees which sliders parc fermé blocked.
  if (parcFermeOn && parcFermeBlocked.length > 0 && planned.length === 0) {
    const summary = summaryForBlockedParcFerme(parcFermeBlocked, 0);
    const { error: logErr } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_feedback')
      .insert({
        recommendation_id: recommendationId,
        driver_id:          driver.id,
        feedback_text,
        llm_adjustments:    validated,
        llm_summary:        summary,
        llm_tags:           { model: llmResult.model, parc_ferme_blocked: true },
      });

    if (logErr) {
      return NextResponse.json({ error: `Failed to log feedback: ${logErr.message}` }, { status: 500 });
    }

    return NextResponse.json(
      {
        adjustments: [],
        summary,
        parc_ferme_blocked: parcFermeBlocked,
        parse_error: false,
        resulting_recommendation_id: null,
      },
      { status: 200 }
    );
  }

  if (planned.length === 0) {
    const { error: logErr } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_feedback')
      .insert({
        recommendation_id: recommendationId,
        driver_id:          driver.id,
        feedback_text,
        llm_adjustments:    validated,
        llm_summary:        llmResult.summary,
        llm_tags:           { model: llmResult.model, no_valid_adjustments: true },
      });

    if (logErr) {
      return NextResponse.json({ error: `Failed to log feedback: ${logErr.message}` }, { status: 500 });
    }

    return NextResponse.json(
      {
        adjustments: [],
        summary: blockedSummary
          ? `${llmResult.summary || 'No valid adjustments could be derived from this feedback.'} ${blockedSummary}`.trim()
          : llmResult.summary || 'No valid adjustments could be derived from this feedback.',
        ...(parcFermeOn ? { parc_ferme_blocked: parcFermeBlocked } : {}),
        parse_error: false,
        resulting_recommendation_id: null,
      },
      { status: 200 }
    );
  }

  if (validated.length === 0) {
    // The model returned nothing usable, but the complaint named a balance
    // problem and the engine filled the moves. Say what was done.
    llmResult.summary = summaryForFilledComplaint(balanceEffects) || llmResult.summary;
  }


  const adjustedResult = applyFeedbackAdjustments({
    base,
    paramRanges,
    overrides,
    adjustments: effective,
  });

  // Params this feedback actually asked to move. The rationale copied from the
  // parent can already carry an adjustment from an earlier layer, and that
  // delta describes that step — only the keys named here get a new one below.
  const adjustedKeys = new Set(effective.map((a) => a.param_key));

  // 6a. Final range/step check in SQL. The engine already clamps, but this is
  //     the same validator the recommend path relies on, and it records what
  //     (if anything) it had to correct. Falls back to the engine output if
  //     the RPC fails or returns an unexpected shape.
  let finalSetup: Record<string, number> = adjustedResult.generated_setup as Record<string, number>;
  let validatorViolations: unknown[] = [];
  try {
    const { data: vData, error: vErr } = await supabaseAdmin
      .schema('pitboss')
      .rpc('validate_setup', {
        p_car_class_id:  rec.car_class_id,
        p_setup:         adjustedResult.generated_setup,
        p_session_type:  rec.session_type,
      });

    const vSetup = (vData as { setup?: unknown } | null)?.setup;
    if (!vErr && vSetup && typeof vSetup === 'object' && !Array.isArray(vSetup) && Object.keys(vSetup).length > 0) {
      const corrected = vSetup as Record<string, number>;
      // Merge so a param the validator doesn't know about (it drops unknown
      // keys) keeps the engine's value instead of vanishing from the setup.
      finalSetup = { ...finalSetup, ...corrected };
      // The validator has the last word on values, so the stored rationale
      // follows it: a key it corrected keeps the engine's pre-validation
      // `value` and `adjustment.delta` otherwise, and the saved recommendation
      // would disagree with itself (generated_setup says one number, rationale
      // another).
      for (const [key, value] of Object.entries(corrected)) {
        const prior = adjustedResult.rationale[key];
        if (!prior || typeof value !== 'number' || !Number.isFinite(value)) continue;
        if (value === adjustedResult.generated_setup[key]) continue;
        adjustedResult.rationale[key] = {
          ...prior,
          value,
          ...(prior.adjustment && adjustedKeys.has(key) && {
            adjustment: {
              ...prior.adjustment,
              // 2dp: the same rounding the response and the table use, so the
              // stored delta is the one the driver was shown.
              delta: Number((value - (generatedSetup[key] ?? prior.value)).toFixed(2)),
              clamped: true,
            },
          }),
        };
      }
      const violations = (vData as { violations?: unknown }).violations;
      validatorViolations = Array.isArray(violations) ? violations : [];
    } else if (vErr) {
      console.error('validate_setup RPC failed, using engine output:', vErr.message);
    }
  } catch (err) {
    console.error('validate_setup RPC threw, using engine output:', err instanceof Error ? err.message : err);
  }

  // 6b. Only report adjustments that actually moved a value in the setup we
  //     are about to store and return, and report the delta that was really
  //     applied. This compares the final, validator-corrected values: the
  //     engine's own delta was measured before validate_setup ran, so a value
  //     it pulled back to where it started still showed up in the table as
  //     "55 -> 55 (+0)" while the summary claimed the setup had changed.
  //     Keyed by param: the engine sums duplicate deltas for one slider, so
  //     two model adjustments for the same key would otherwise be listed (and
  //     logged) twice, each showing the whole move. The higher-confidence
  //     entry is the one kept, since that is the label the table shows.
  const CONFIDENCE_RANK = { low: 0, medium: 1, high: 2 } as const;
  const appliedByKey = new Map<string, ValidatedAdjustment>();
  for (const adj of effective) {
    const before = generatedSetup[adj.param_key];
    const after = finalSetup[adj.param_key];
    // formatNumber() in the panel rounds to 2dp for display; round the same
    // way here so "moved" and "shows as moved" cannot disagree.
    const effective = Number((after - before).toFixed(2));
    if (effective === 0) continue;

    const prior = appliedByKey.get(adj.param_key);
    if (prior && CONFIDENCE_RANK[prior.confidence] >= CONFIDENCE_RANK[adj.confidence]) continue;
    appliedByKey.set(adj.param_key, { ...adj, delta: effective });
  }
  const applied = Array.from(appliedByKey.values());

  if (applied.length === 0) {
    const { error: logErr } = await supabaseAdmin
      .schema('pitboss')
      .from('setup_feedback')
      .insert({
        recommendation_id: recommendationId,
        driver_id:          driver.id,
        feedback_text,
        llm_adjustments:    validated,
        llm_summary:        llmResult.summary,
        llm_tags:           { model: llmResult.model, no_applied_adjustments: true },
      });

    if (logErr) {
      return NextResponse.json({ error: `Failed to log feedback: ${logErr.message}` }, { status: 500 });
    }

    return NextResponse.json(
      {
        adjustments: [],
        summary: blockedSummary
          ? `${llmResult.summary || 'Nothing in that feedback could move the setup inside its legal range.'} ${blockedSummary}`.trim()
          : llmResult.summary || 'Nothing in that feedback could move the setup inside its legal range.',
        ...(parcFermeOn ? { parc_ferme_blocked: parcFermeBlocked } : {}),
        parse_error: false,
        resulting_recommendation_id: null,
      },
      { status: 200 }
    );
  }

  const feedbackTags = applied.map((a) => a.param_key);
  if (blockedSummary) {
    llmResult.summary = `${llmResult.summary} ${blockedSummary}`.trim();
  }

  // 7. Insert the adjusted recommendation, chained via parent_recommendation_id
  const { data: newRec, error: insertRecErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_recommendations')
    .insert({
      league_id:                 rec.league_id,
      car_class_id:               rec.car_class_id,
      track_id:                   rec.track_id,
      conditions:                 rec.conditions,
      session_type:               rec.session_type,
      driver_id:                   driver.id,
      car_team_id:                 rec.car_team_id,
      career_driver_id:            rec.career_driver_id,
      generated_setup:             finalSetup,
      rationale:                   adjustedResult.rationale,
      baseline_used:               adjustedResult.baseline_used,
      // Keep the parc fermé marker on the chained row so the next feedback step
      // holds the same sliders back even if its client does not send the flag.
      model:                       parcFermeOn ? `${adjustedResult.model}+parc-ferme-v1` : adjustedResult.model,
      confidence:                  adjustedResult.confidence,
      parent_recommendation_id:    recommendationId,
      feedback_tags:               feedbackTags,
      adjustment_summary:          llmResult.summary,
    })
    .select('id')
    .single();

  if (insertRecErr || !newRec) {
    return NextResponse.json(
      { error: `Failed to create adjusted recommendation: ${insertRecErr?.message}` },
      { status: 500 }
    );
  }

  // 8. Log the feedback, linked to the recommendation it produced
  const { data: feedbackRow, error: insertFeedbackErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_feedback')
    .insert({
      recommendation_id:           recommendationId,
      driver_id:                    driver.id,
      feedback_text,
      llm_adjustments:              applied,
      llm_summary:                  llmResult.summary,
      llm_tags:                     {
        model: llmResult.model,
        provider: llmResult.provider,
        ...(validatorViolations.length > 0 ? { validator_violations: validatorViolations } : {}),
        ...(testPlanOutcomeByKey.size > 0
          ? {
              test_plan_results: Array.from(testPlanOutcomeByKey.entries()).map(
                ([param_key, outcome]) => ({ param_key, outcome })
              ),
            }
          : {}),
      },
      resulting_recommendation_id:  newRec.id,
    })
    .select('id')
    .single();

  if (insertFeedbackErr) {
    return NextResponse.json({ error: `Failed to log feedback: ${insertFeedbackErr.message}` }, { status: 500 });
  }

  return NextResponse.json(
    {
      feedback_id:                 feedbackRow.id,
      resulting_recommendation_id: newRec.id,
      adjustments:                 applied,
      adjusted_setup:               finalSetup,
      summary:                      llmResult.summary,
      disclaimer:                   llmResult.disclaimer,
      ...(parcFermeOn ? { parc_ferme_blocked: parcFermeBlocked } : {}),
      parse_error:                  false,
    },
    { status: 200 }
  );
}
