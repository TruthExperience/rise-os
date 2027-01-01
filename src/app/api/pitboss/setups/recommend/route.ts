import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthedDriver } from '@/lib/getSupabaseUserId';
import {
  buildRecommendation,
  applyTeamAndDriverBias,
  applySessionBias,
  applyDriverStyleBias,
  applyComparisonBias,
  applyTelemetryPerformanceBias,
  applyTelemetryInsightBias,
  applyTrackArchetypeBias,
  applyBalanceTargetBias,
  applyTrackFeedbackBias,
  applyWeatherBias,
  applyTyreChoiceBias,
  resolveTyreChoice,
  applyCoachValuesBias,
  applyParcFerme,
  summarizeTrackFeedback,
  feedbackMoves,
  resolveBounds,
  readTimePerChange,
  countDistinctSetups,
  type TestPlanStep,
} from '@/lib/pitboss/setup-engine';
import { deriveTelemetryInsights } from '@/lib/pitboss/setup-engine-telemetry-insights';
import { PARC_FERME_ALLOWED_TEXT, setupParamLabel } from '@/lib/pitboss/setup-labels';
import { getTyreChoiceRule, isTyreCompound } from '@/lib/pitboss/tyre-choice';
import {
  fetchParamRanges,
  fetchOverrides,
  fetchSubmissions,
  fetchTeamTraits,
  fetchCareerDriverStats,
  fetchDriverStyleProfile,
  fetchTrackArchetype,
  fetchPublicArchetypeSubmissions,
  fetchPublicSameTrackSubmissions,
  fetchTrackFeedback,
} from '@/lib/pitboss/setup-engine-data';
import {
  fetchTelemetryPerformanceSamples,
  fetchTelemetryContext,
  fetchCornerDrivingSummary,
} from '@/lib/pitboss/setup-engine-telemetry';

// Forces this route to opt out of Next.js's static/Data Cache handling.
// Setup param ranges, overrides, and submissions change via direct SQL/
// migrations rather than any revalidation path — a cached response here
// can silently serve stale data indefinitely across deployments.
export const dynamic = 'force-dynamic';

interface RecommendRequestBody {
  league_id?:    string | null;
  car_class_id:  string;
  track_id:      string;
  conditions:    'dry' | 'wet' | 'mixed';
  session_type:  'race' | 'qualifying' | 'sprint' | 'time_trial' | 'practice';
  // In-game team/driver being tuned for — distinct from the pitboss.drivers
  // identity resolved below via the session. Links to car_class_teams /
  // car_class_team_drivers.
  car_team_id?:              string | null;
  car_driver_id?:            string | null;
  car_driver_name_freetext?: string | null;
  // "League Driver" vs "Career Mode Driver" picker: when set to Career Mode
  // Driver, this points at pitboss.career_mode_drivers and its Pace/
  // Racecraft/Awareness/Experience stats nudge the setup. car_team_id above
  // is independent of this — both can be present and stack.
  career_driver_id?: string | null;
  // Explicit balance ask for this setup: neutral changes nothing, the other
  // two move the values that change understeer/oversteer in the asked
  // direction.
  balance_target?: BalanceTarget | null;
  // Values from the fast-lap coach suggestion the driver chose to use
  // (param_key -> target value). A direct request: each named slider moves to
  // its target, clamped to the legal range.
  coach_values?: Record<string, number> | null;
  // Tyre compound the setup is tuned for. "auto" or null lets the generator
  // pick one from the conditions, session type and track archetype.
  tyre_compound?: 'auto' | 'supersoft' | 'soft' | 'medium' | 'hard' | 'intermediate' | 'wet' | null;
  // Race with parc fermé on: only front wing aero, the on/off-throttle
  // differential, front brake bias and the four tyre pressures may change
  // after the base setup.
  parc_ferme?: boolean | null;
}

const CONDITIONS = ['dry', 'wet', 'mixed'] as const;
const SESSION_TYPES = ['race', 'qualifying', 'sprint', 'time_trial', 'practice'] as const;
const BALANCE_TARGETS = [
  'neutral',
  'more_front_grip',
  'more_rear_grip',
  'maximum_downforce',
  'increased_downforce',
  'increased_top_speed',
  'maximum_top_speed',
] as const;
type BalanceTarget = (typeof BALANCE_TARGETS)[number];

// Ids in this app are uuids, but the pattern stays permissive about the shape
// (uuid, slug, numeric string) so a schema change cannot turn into a hard 400
// here; what it does reject is anything that is not a bounded, plain id — an
// object, an array, or a string that has no business being in a query.
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
function isId(value: unknown): value is string {
  return typeof value === 'string' && ID_RE.test(value);
}

export async function POST(req: NextRequest) {
  // Driver identity is resolved server-side from the verified session —
  // never trust a client-supplied discord_id/driver_id for identity
  // purposes. Prior version accepted `discord_id` in the request body and
  // passed it straight to a discord_id -> driver_id lookup with no session
  // check, letting any caller generate/persist a recommendation (and pull
  // in another driver's private style profile) under an arbitrary driver's
  // identity. See getAuthedDriver in lib/getSupabaseUserId.ts.
  const authedDriver = await getAuthedDriver();

  const supabaseAdmin = createAdminClient();
  let body: RecommendRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const {
    league_id = null,
    car_class_id,
    track_id,
    conditions,
    session_type,
    car_team_id = null,
    car_driver_id = null,
    car_driver_name_freetext = null,
    career_driver_id = null,
    balance_target = null,
    coach_values = null,
    tyre_compound = null,
    parc_ferme = null,
  } = body;

  if (parc_ferme != null && typeof parc_ferme !== 'boolean') {
    return NextResponse.json({ error: 'parc_ferme must be true or false' }, { status: 400 });
  }

  if (balance_target != null && !BALANCE_TARGETS.includes(balance_target as (typeof BALANCE_TARGETS)[number])) {
    return NextResponse.json(
      { error: `balance_target must be one of: ${BALANCE_TARGETS.join(', ')}` },
      { status: 400 }
    );
  }

  // The request body is client input, so every field is checked here before it
  // reaches a query or the engine. The TypeScript types on
  // RecommendRequestBody describe the contract but do not enforce it at
  // runtime — an unknown session_type or a non-id string used to fall through
  // as an empty result (422 "no parameter ranges") or an opaque Postgres error.
  if (!isId(car_class_id) || !isId(track_id)) {
    return NextResponse.json(
      { error: 'car_class_id and track_id must be ids' },
      { status: 400 }
    );
  }
  if (!CONDITIONS.includes(conditions)) {
    return NextResponse.json(
      { error: `conditions must be one of: ${CONDITIONS.join(', ')}` },
      { status: 400 }
    );
  }
  if (!SESSION_TYPES.includes(session_type)) {
    return NextResponse.json(
      { error: `session_type must be one of: ${SESSION_TYPES.join(', ')}` },
      { status: 400 }
    );
  }
  if (
    coach_values != null &&
    (typeof coach_values !== 'object' || Array.isArray(coach_values))
  ) {
    return NextResponse.json(
      { error: 'coach_values must be an object of param_key -> number or null' },
      { status: 400 }
    );
  }
  if (
    tyre_compound != null &&
    tyre_compound !== 'auto' &&
    !isTyreCompound(tyre_compound)
  ) {
    return NextResponse.json(
      { error: 'tyre_compound must be one of: auto, supersoft, soft, medium, hard, intermediate, wet' },
      { status: 400 }
    );
  }

  // Tyre rules for this car class: F2 career locks the tyres to the set the
  // game gives for the round and session, and F2 has no intermediate. Fetch
  // the class code so an unavailable compound is refused here and the setup
  // is not tuned for a tyre the game cannot fit.
  let carClassCode: string | null = null;
  let carClassCategory: string | null = null;
  try {
    const { data: classRow } = await supabaseAdmin
      .schema('pitboss')
      .from('car_classes')
      .select('code, category')
      .eq('id', car_class_id)
      .maybeSingle();
    if (classRow) {
      const row = classRow as { code?: string | null; category?: string | null };
      carClassCode = row.code ?? null;
      carClassCategory = row.category ?? null;
    }
  } catch {
    // Best effort: with no class row the full F1 compound set is allowed.
  }
  const tyreRule = getTyreChoiceRule({ carClassCode, category: carClassCategory });
  if (isTyreCompound(tyre_compound) && !tyreRule.compounds.includes(tyre_compound)) {
    return NextResponse.json(
      {
        error: `tyre_compound ${tyre_compound} is not available for this car class (allowed: ${tyreRule.compounds.join(', ')})`,
      },
      { status: 400 }
    );
  }
  for (const [field, value] of Object.entries({
    league_id,
    car_team_id,
    car_driver_id,
    career_driver_id,
  })) {
    if (value != null && !isId(value)) {
      return NextResponse.json({ error: `${field} must be an id or null` }, { status: 400 });
    }
  }

  const driver_id: string | null = authedDriver?.id ?? null;

  // league_id only shifts the blend (setups from the same league count 1.3x)
  // and is recorded on the recommendation. Honouring one from a non-member
  // would let any caller pull a league's weighting and file a recommendation
  // under it, so it is checked against the signed-in driver's memberships —
  // the same rule telemetry ingest applies to the submissions it writes.
  if (league_id) {
    if (!driver_id) {
      return NextResponse.json(
        { error: 'Sign in to generate a setup for a league' },
        { status: 403 }
      );
    }
    const { data: membership, error: memberErr } = await supabaseAdmin
      .schema('pitboss')
      .from('driver_leagues')
      .select('driver_id')
      .eq('driver_id', driver_id)
      .eq('league_id', league_id)
      .maybeSingle();
    if (memberErr) {
      return NextResponse.json(
        { error: `Failed to verify league membership: ${memberErr.message}` },
        { status: 500 }
      );
    }
    if (!membership) {
      return NextResponse.json({ error: 'You are not a member of that league' }, { status: 403 });
    }
  }

  let paramRanges, overrides, submissions, teamTraits, careerDriverStats, driverStyleProfile;
  let telemetrySamples, telemetryContext, trackArchetype, cornerDriving;
  let trackFeedbackRows: Awaited<ReturnType<typeof fetchTrackFeedback>> = [];
  let publicArchetypeSubmissions: Awaited<ReturnType<typeof fetchPublicArchetypeSubmissions>> = [];
  let publicSameTrackSubmissions: Awaited<ReturnType<typeof fetchPublicSameTrackSubmissions>> = [];
  try {
    [paramRanges, overrides, submissions, teamTraits, careerDriverStats, driverStyleProfile, telemetrySamples, telemetryContext, trackArchetype, cornerDriving, trackFeedbackRows] =
      await Promise.all([
        fetchParamRanges(car_class_id, session_type),
        fetchOverrides(track_id, car_class_id),
        fetchSubmissions({ trackId: track_id, carClassId: car_class_id, conditions, sessionType: session_type }),
        // Scoped to the requested car class: a team id from another class
        // would apply that team's traits to this one, silently skewing the
        // setup with numbers that don't describe the car being tuned.
        car_team_id ? fetchTeamTraits(car_team_id, car_class_id) : Promise.resolve(null),
        career_driver_id ? fetchCareerDriverStats(career_driver_id) : Promise.resolve(null),
        // Style profile is tied to the resolved pitboss.drivers identity,
        // not the in-game car_team_id/career_driver_id — same as the
        // driver-style-profile route, it's "my own record", not a param.
        driver_id ? fetchDriverStyleProfile(driver_id) : Promise.resolve(null),
        // Telemetry layers. Both are best-effort and never throw — a driver
        // with no telemetry gets exactly the recommendation they got before.
        fetchTelemetryPerformanceSamples({
          trackId: track_id,
          carClassId: car_class_id,
          conditions,
          sessionType: session_type,
        }),
        fetchTelemetryContext({
          driverId: driver_id,
          trackId: track_id,
          carClassId: car_class_id,
          sessionType: session_type,
        }),
        fetchTrackArchetype(track_id),
        // Corner-by-corner read of the driver's own analysed laps: which
        // corners are slow, understeer or oversteer, and the tyre compound
        // the fastest lap used. Best-effort like the other telemetry feeds.
        fetchCornerDrivingSummary({
          driverId: driver_id,
          trackId: track_id,
          carClassId: car_class_id,
        }),
        // Past feedback notes for this track and class (all drivers). The
        // driver's own notes count more, and one other driver cannot dominate.
        fetchTrackFeedback({
          trackId: track_id,
          carClassId: car_class_id,
          requester: {
            driverId: driver_id,
            carDriverId: car_driver_id,
            carDriverName: car_driver_name_freetext,
            careerDriverId: career_driver_id,
          },
        }),
      ]);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load setup engine inputs' },
      { status: 500 }
    );
  }

  if (paramRanges.length === 0) {
    return NextResponse.json(
      { error: 'No parameter ranges configured for this car class / session type' },
      { status: 422 }
    );
  }

  // Public setups (saved from public setup sites) fill in when this track has
  // fewer than two DIFFERENT setups of its own in this session/conditions
  // bucket — ten uploads of one setup count as one, so the pool is not judged
  // by how often the same setup was uploaded. First this same track's public
  // setups from other sessions (for example a race setup when asking for
  // practice), then public setups from other circuits of the same kind. Both
  // are weighted below the track's own data so a well-covered track never
  // sees them.
  if (countDistinctSetups(submissions) < 2) {
    try {
      publicSameTrackSubmissions = await fetchPublicSameTrackSubmissions({
        trackId: track_id,
        carClassId: car_class_id,
        conditions,
        sessionType: session_type,
      });
    } catch (err) {
      console.error('recommend: public same-track setups failed:', err instanceof Error ? err.message : err);
      publicSameTrackSubmissions = [];
    }
    try {
      publicArchetypeSubmissions = await fetchPublicArchetypeSubmissions({
        carClassId: car_class_id,
        archetype: trackArchetype,
        excludeTrackId: track_id,
        excludeSetupIds: publicSameTrackSubmissions.map((s) => s.id),
      });
    } catch (err) {
      console.error('recommend: public archetype setups failed:', err instanceof Error ? err.message : err);
      publicArchetypeSubmissions = [];
    }
  }
  const allSubmissions = [...submissions, ...publicSameTrackSubmissions, ...publicArchetypeSubmissions];

  let engineResult = buildRecommendation({
    paramRanges,
    overrides,
    submissions: allSubmissions,
    requestingLeagueId: league_id,
  });
  // The base setup before any layer moves it. Parc fermé puts the sliders it
  // does not allow back to these values.
  const baseSetup = engineResult;

  // Track-archetype starter — only when this track has no community
  // submissions of its own (baseline_used). Otherwise the submissions already
  // carry the circuit's signal. Params with a real track override are skipped
  // inside the layer, so a hand-tuned override always wins.
  if (engineResult.baseline_used) {
    engineResult = applyTrackArchetypeBias({
      base: engineResult,
      paramRanges,
      overrides,
      archetype: trackArchetype,
    });
  }

  // Weather layer for rain: more downforce, softer bars, higher ride height,
  // less locking on throttle. Wet gets the full move, mixed gets half. It runs
  // even when baseline_used, so a wet ask never returns a dry default.
  if (conditions === 'wet' || conditions === 'mixed') {
    engineResult = applyWeatherBias({
      base: engineResult,
      paramRanges,
      overrides,
      conditions,
    });
  }

  // Tyre choice: "auto" (or null) picks a compound from conditions, session
  // type and track archetype; a driver pick is used as given. The setup is
  // tuned for that compound, after the weather layer so rain moves are not
  // applied twice.
  const tyreChoice = resolveTyreChoice({
    conditions,
    sessionType: session_type,
    archetype: trackArchetype,
    requested: tyre_compound === 'auto' ? null : tyre_compound,
    rule: tyreRule,
  });
  engineResult = applyTyreChoiceBias({
    base: engineResult,
    paramRanges,
    overrides,
    choice: tyreChoice,
    conditions,
  });

  // Layer the deterministic team/driver bias on top, only if either source
  // was actually requested and resolved to a real row.
  if (teamTraits || careerDriverStats) {
    engineResult = applyTeamAndDriverBias({
      base: engineResult,
      paramRanges,
      overrides,
      teamTraits,
      driverStats: careerDriverStats,
    });
  }

  // How much lap time one slider step is worth, fitted across the telemetry
  // setups in this bucket. Read before the insight layer changes any value.
  const timePerChange = readTimePerChange({
    samples: telemetrySamples,
    paramRanges,
    base: engineResult,
    requestingLeagueId: league_id,
  });

  // Telemetry performance bias — pulls the setup toward what the fastest
  // telemetry laps actually ran, ranked by their fastest valid lap.
  engineResult = applyTelemetryPerformanceBias({
    base: engineResult,
    paramRanges,
    overrides,
    telemetrySamples,
    requestingLeagueId: league_id,
  });

  // Session-type bias is always applied — session_type is required on every
  // request, and "practice" is an intentional no-op (empty weight map) so
  // this call is a safe no-cost pass-through for that case.
  engineResult = applySessionBias({
    base: engineResult,
    paramRanges,
    overrides,
    sessionType: session_type,
  });

  // Driver style bias only applies if the caller resolved to a real driver
  // and that driver has filled out a style profile. "balanced" preference
  // (or no profile at all) is a no-op, same as practice above.
  if (driverStyleProfile) {
    engineResult = applyDriverStyleBias({
      base: engineResult,
      paramRanges,
      overrides,
      carFeelPreference: driverStyleProfile.car_feel_preference as any,
    });
  }

  // Comparison-driver bias — the LLM-derived weight map generated from
  // comparison_drivers/car_feel_notes freetext (see driving-style route).
  // A no-op if that generation hasn't run yet for this driver (null/empty
  // comparison_bias), same as every other optional layer above. Runs before
  // parc fermé so a blocked slider is reset like any other base layer.
  if (driverStyleProfile?.comparison_bias) {
    engineResult = applyComparisonBias({
      base: engineResult,
      paramRanges,
      overrides,
      comparisonBias: driverStyleProfile.comparison_bias,
    });
  }

  // Parc fermé: the base setup layers above ran as usual. A race with parc
  // fermé on may only change the allowed sliders, so every other move goes
  // back to the base setup value and is reported as held back. The balance
  // target and coach values below are direct requests and still apply.
  let parcFermeHeldBack: ReturnType<typeof applyParcFerme>['held_back'] = [];
  if (parc_ferme === true) {
    const parcFerme = applyParcFerme({ baseSetup, current: engineResult });
    engineResult = parcFerme.setup;
    parcFermeHeldBack = parcFerme.held_back;
  }

  // Explicit balance ask for this setup (neutral = no change).
  if (balance_target && balance_target !== 'neutral') {
    engineResult = applyBalanceTargetBias({
      base: engineResult,
      paramRanges,
      overrides,
      balanceTarget: balance_target as BalanceTarget,
    });
  }

  // Past-feedback learning — undamped deltas that drivers kept asking for at
  // this track and class, averaged and halved. Same weather only; another
  // session type and older notes count less. It runs before the telemetry
  // insight layer so a measured telemetry move still has the last word.
  const trackFeedback = summarizeTrackFeedback(trackFeedbackRows, {
    conditions,
    sessionType: session_type,
  });
  let trackFeedbackApplied: { param_key: string; from: number; to: number; unit: string }[] = [];
  if (trackFeedback.adjustments.length > 0) {
    const preFeedbackSetup = { ...engineResult.generated_setup };
    engineResult = applyTrackFeedbackBias({
      base: engineResult,
      paramRanges,
      overrides,
      feedback: trackFeedback,
    });
    if (parc_ferme === true) {
      // Parc fermé: a past-feedback move on a slider outside the allowed list
      // goes back to the value it had before the feedback layer ran.
      const parcFerme = applyParcFerme({ baseSetup, current: engineResult });
      engineResult = parcFerme.setup;
      parcFermeHeldBack.push(...parcFerme.held_back);
    }
    trackFeedbackApplied = feedbackMoves(preFeedbackSetup, engineResult);
  }

  // Telemetry insight bias — reads the measured telemetry summary for this
  // track / car class / session (lap times, setups tried, tyre surface
  // temperature and wear per corner). A clear left / right tyre temperature
  // split on the driver's own uploaded laps moves the two tyre pressures on
  // that axle. This runs last so the reported move (and the rationale on the
  // param) is the final value the driver sees, after sessions and style.
  // The facts and the moves are returned as telemetry_insights.
  const telemetryFacts = deriveTelemetryInsights({
    context: telemetryContext,
    paramRanges,
    overrides,
    driving: cornerDriving,
    rankedSetupCount: engineResult.ranked_setups?.length ?? 0,
    // Lets corner moves skip a slider already at its limit and use the next
    // parameter for the same effect instead.
    currentSetup: engineResult.generated_setup,
  });
  const preInsightSetup = { ...engineResult.generated_setup };
  // Corner-driven moves (understeer / oversteer in the driver's own analysed
  // corners) and the tyre-split pressure moves share the same layer, so the
  // final values and the rationale stay in step.
  const insightAdjustments = [...telemetryFacts.adjustments, ...telemetryFacts.cornerMoves];
  if (insightAdjustments.length > 0) {
    engineResult = applyTelemetryInsightBias({
      base: engineResult,
      paramRanges,
      overrides,
      adjustments: insightAdjustments,
    });
    if (parc_ferme === true) {
      // Parc fermé: a telemetry insight move on a slider outside the allowed
      // list goes back to the value it had before the insight layer ran.
      const parcFerme = applyParcFerme({ baseSetup, current: engineResult });
      engineResult = parcFerme.setup;
      parcFermeHeldBack.push(...parcFerme.held_back);
    }
  }

  // Coach suggestion layer — runs last. The driver chose the values the
  // fast-lap coach found on their faster laps, so each named slider moves to
  // its target (clamped to the legal range). Unknown keys are dropped.
  const coachValues: Record<string, number> = {};
  if (coach_values) {
    const coachRangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
    const coachOverrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
    for (const [key, raw] of Object.entries(coach_values)) {
      if (typeof raw !== 'number' || !Number.isFinite(raw)) continue;
      const range = coachRangeByKey.get(key);
      if (!range) continue;
      const { min, max } = resolveBounds(range, coachOverrideByKey.get(key));
      coachValues[key] = Math.min(max, Math.max(min, raw));
    }
  }
  const preCoachSetup = { ...engineResult.generated_setup };
  if (Object.keys(coachValues).length > 0) {
    engineResult = applyCoachValuesBias({
      base: engineResult,
      paramRanges,
      overrides,
      values: coachValues,
    });
  }

  // Test plan: the corner-driven moves as from -> to values on the generated
  // setup, capped at three steps so the driver tests a few things, not ten.
  const rangeByKey = new Map(paramRanges.map((r) => [r.param_key, r]));
  const overrideByKey = new Map(overrides.map((o) => [o.param_key, o]));
  const testPlan: TestPlanStep[] = telemetryFacts.cornerMoves
    .map((move) => {
      const range = rangeByKey.get(move.param_key);
      if (!range) return null;
      const { min, max } = resolveBounds(range, overrideByKey.get(move.param_key));
      const from = engineResult.generated_setup[move.param_key];
      if (typeof from !== 'number') return null;
      const to = Number(Math.min(max, Math.max(min, from + move.delta)).toFixed(2));
      if (to === from) return null;
      return { param_key: move.param_key, from, to, reason: move.reason };
    })
    .filter((s): s is TestPlanStep => s !== null)
    .slice(0, 3);
  // The tyre choice is the first insight line so the page can read it back
  // from a saved setup (no extra database column is needed).
  const telemetryInsights: string[] = [
    `Tyre choice: ${tyreChoice.label}. ${tyreChoice.reason}`,
    ...telemetryFacts.insights,
  ];
  const coachMoves: string[] = [];
  for (const key of Object.keys(coachValues)) {
    const from = preCoachSetup[key];
    const to = engineResult.generated_setup[key];
    if (typeof from !== 'number' || typeof to !== 'number' || from === to) continue;
    const unit = engineResult.rationale[key]?.unit ? ` ${engineResult.rationale[key].unit}` : '';
    coachMoves.push(`${setupParamLabel(key)} ${from}${unit} → ${to}${unit}`);
  }
  if (coachMoves.length > 0) {
    telemetryInsights.unshift(`Coach suggestion applied: ${coachMoves.join('; ')}.`);
  }
  if (trackFeedbackApplied.length > 0) {
    const moves = trackFeedbackApplied
      .slice(0, 5)
      .map((m) => {
        const unit = m.unit ? ` ${m.unit}` : '';
        return `${setupParamLabel(m.param_key)} ${m.from}${unit} → ${m.to}${unit}`;
      });
    telemetryInsights.unshift(
      `Past driver feedback for this track (${trackFeedback.notes} note${trackFeedback.notes === 1 ? '' : 's'}) moved the setup: ${moves.join('; ')}.`
    );
  }
  if (publicSameTrackSubmissions.length > 0) {
    telemetryInsights.push(
      `This track has little setup data for this session, so ${publicSameTrackSubmissions.length} public setup${publicSameTrackSubmissions.length === 1 ? '' : 's'} for the same track from other sessions were added at a lower weight.`
    );
  }
  if (publicArchetypeSubmissions.length > 0) {
    telemetryInsights.push(
      `This track has little setup data of its own, so ${publicArchetypeSubmissions.length} public setup${publicArchetypeSubmissions.length === 1 ? '' : 's'} from circuits of the same kind were added at a lower weight.`
    );
  }
  if (parc_ferme === true) {
    if (parcFermeHeldBack.length > 0) {
      const held = parcFermeHeldBack
        .slice(0, 8)
        .map((m) => `${setupParamLabel(m.param_key)} ${m.from} → ${m.to}`);
      telemetryInsights.push(
        `Parc fermé is on: only ${PARC_FERME_ALLOWED_TEXT} can change. Held back ${held.join('; ')}${parcFermeHeldBack.length > 8 ? ' and more' : ''}, kept at the base setup value.`
      );
    } else {
      telemetryInsights.push(
        `Parc fermé is on: only ${PARC_FERME_ALLOWED_TEXT} can change. No held-back moves.`
      );
    }
  }
  // Ranked telemetry setups with the time gap to the best one: the clearest
  // answer to "what is a change worth in seconds".
  const ranked = engineResult.ranked_setups ?? [];
  if (engineResult.model.includes('telemetry-performance-v1')) {
    const rankedSetups = ranked.length > 0 ? ranked.length : Number(telemetryContext.distinct_setups_tried ?? 0);
    telemetryInsights.push(
      rankedSetups === 1
        ? 'Uploaded telemetry laps ran one setup at this track. Its lap time was used as the ranking, so the setup leans toward that uploaded setup.'
        : 'Uploaded telemetry laps on several different setups at this track were ranked by lap time, and the setup leans toward the fastest setups.'
    );
  }
  if (ranked.length >= 2) {
    const gapLines = ranked.slice(0, 4).map(
      (r) =>
        `#${r.rank}: ${r.gap_seconds === 0 ? "fastest" : `+${r.gap_seconds.toFixed(3)} s`} ` +
        `(best lap ${r.best_lap_seconds.toFixed(3)} s, ${r.laps} lap${r.laps === 1 ? '' : 's'})`
    );
    telemetryInsights.push(`Telemetry setups ranked by lap time: ${gapLines.join('; ')}.`);
  }
  if (timePerChange.length > 0) {
    const top = timePerChange.slice(0, 3).map(
      (t) =>
        `${setupParamLabel(t.param_key)}: about ${t.seconds_per_step.toFixed(3)} s per step ` +
        `(${t.steps_to_best} step${t.steps_to_best === 1 ? '' : 's'} to the fastest setups' value, ` +
        `up to ${t.seconds_available.toFixed(3)} s)`
    );
    telemetryInsights.push(`Measured time per setup change: ${top.join('; ')}.`);
  }
  const insightMoves: string[] = [];
  for (const [key, value] of Object.entries(engineResult.generated_setup)) {
    const prior = engineResult.rationale[key];
    if (prior?.origin !== 'telemetry_adjusted') continue;
    if (!prior.adjustment || prior.adjustment.delta === 0) continue;
    const before = preInsightSetup[key];
    const unit = prior.unit ? ` ${prior.unit}` : '';
    insightMoves.push(`${setupParamLabel(key)} ${before}${unit} → ${value}${unit}`);
  }
  if (insightMoves.length > 0) {
    telemetryInsights.push(`Changed from your telemetry: ${insightMoves.join('; ')}.`);
  } else if (insightAdjustments.length > 0) {
    telemetryInsights.push(
      'Your telemetry points at a setup change, but those values are already at the end of their range.'
    );
  }

  const { data: newRec, error: insertErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_recommendations')
    .insert({
      league_id,
      car_class_id,
      track_id,
      conditions,
      session_type,
      driver_id,
      generated_setup: engineResult.generated_setup,
      rationale:        engineResult.rationale,
      confidence:       engineResult.confidence,
      baseline_used:    engineResult.baseline_used,
      model:            engineResult.model,
      source_submission_ids: allSubmissions.map((s) => s.id),
      telemetry_context:    telemetryContext.available ? telemetryContext : null,
      telemetry_upload_ids: telemetryContext.available ? telemetryContext.upload_ids : null,
      telemetry_insights:   telemetryInsights.length > 0 ? telemetryInsights : null,
      // Rows without the column keep the held-back list on the response only.
      ...(parc_ferme === true && parcFermeHeldBack.length > 0
        ? { parc_ferme_held_back: parcFermeHeldBack }
        : {}),
      balance_diagnosis:    telemetryFacts.balanceDiagnosis,
      test_plan:            testPlan.length > 0 ? testPlan : null,
      ranked_setups:        engineResult.ranked_setups && engineResult.ranked_setups.length > 0 ? engineResult.ranked_setups : null,
      car_team_id,
      car_driver_id,
      car_driver_name_freetext,
      career_driver_id,
    })
    .select('id, generated_setup, rationale, confidence, baseline_used, model, car_team_id, career_driver_id, telemetry_upload_ids, telemetry_insights, balance_diagnosis, test_plan, ranked_setups, created_at')
    .single();

  if (insertErr || !newRec) {
    return NextResponse.json(
      { error: `Failed to save recommendation: ${insertErr?.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(
    parc_ferme === true ? { ...newRec, parc_ferme_held_back: parcFermeHeldBack } : newRec,
    { status: 200 }
  );
}
