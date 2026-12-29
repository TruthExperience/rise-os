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
} from '@/lib/pitboss/setup-engine';
import { deriveTelemetryInsights } from '@/lib/pitboss/setup-engine-telemetry-insights';
import { setupParamLabel } from '@/lib/pitboss/setup-labels';
import {
  fetchParamRanges,
  fetchOverrides,
  fetchSubmissions,
  fetchTeamTraits,
  fetchCareerDriverStats,
  fetchDriverStyleProfile,
  fetchTrackArchetype,
} from '@/lib/pitboss/setup-engine-data';
import {
  fetchTelemetryPerformanceSamples,
  fetchTelemetryContext,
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
}

const CONDITIONS = ['dry', 'wet', 'mixed'] as const;
const SESSION_TYPES = ['race', 'qualifying', 'sprint', 'time_trial', 'practice'] as const;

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
  } = body;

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
  let telemetrySamples, telemetryContext, trackArchetype;
  try {
    [paramRanges, overrides, submissions, teamTraits, careerDriverStats, driverStyleProfile, telemetrySamples, telemetryContext, trackArchetype] =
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

  let engineResult = buildRecommendation({
    paramRanges,
    overrides,
    submissions,
    requestingLeagueId: league_id,
  });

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

  // Telemetry performance bias — pulls the setup toward what the fastest
  // telemetry laps actually ran. A no-op below the engine's floor of 3
  // distinct setups, so thin data can't override the general blend.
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
  // comparison_bias), same as every other optional layer above.
  if (driverStyleProfile?.comparison_bias) {
    engineResult = applyComparisonBias({
      base: engineResult,
      paramRanges,
      overrides,
      comparisonBias: driverStyleProfile.comparison_bias,
    });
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
  });
  const preInsightSetup = { ...engineResult.generated_setup };
  if (telemetryFacts.adjustments.length > 0) {
    engineResult = applyTelemetryInsightBias({
      base: engineResult,
      paramRanges,
      overrides,
      adjustments: telemetryFacts.adjustments,
    });
  }
  const telemetryInsights: string[] = [...telemetryFacts.insights];
  if (engineResult.model.includes('telemetry-performance-v1')) {
    const rankedSetups = Number(telemetryContext.distinct_setups_tried ?? 0);
    telemetryInsights.push(
      rankedSetups === 1
        ? 'Uploaded telemetry laps ran one setup at this track. Its lap time was used as the ranking, so the setup leans toward that uploaded setup.'
        : 'Uploaded telemetry laps on several different setups at this track were ranked by lap time, and the setup leans toward the fastest setups.'
    );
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
    telemetryInsights.push(`Changed from tyre temperatures: ${insightMoves.join('; ')}.`);
  } else if (telemetryFacts.adjustments.length > 0) {
    telemetryInsights.push(
      'The tyre temperature split points at a pressure change, but those pressures are already at the end of their range.'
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
      source_submission_ids: submissions.map((s) => s.id),
      telemetry_context:    telemetryContext.available ? telemetryContext : null,
      telemetry_upload_ids: telemetryContext.available ? telemetryContext.upload_ids : null,
      telemetry_insights:   telemetryInsights.length > 0 ? telemetryInsights : null,
      car_team_id,
      car_driver_id,
      car_driver_name_freetext,
      career_driver_id,
    })
    .select('id, generated_setup, rationale, confidence, baseline_used, model, car_team_id, career_driver_id, telemetry_upload_ids, telemetry_insights, created_at')
    .single();

  if (insertErr || !newRec) {
    return NextResponse.json(
      { error: `Failed to save recommendation: ${insertErr?.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(newRec, { status: 200 });
}
