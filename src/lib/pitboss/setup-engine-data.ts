// File: src/lib/pitboss/setup-engine-data.ts
//
// Shared fetch helpers for the setup engine. Kept separate from
// setup-engine.ts (which is pure logic, no I/O) so both the /recommend and
// /feedback routes pull param ranges / overrides / submissions / team traits
// / career driver stats the same way.

import { createAdminClient } from "@/lib/supabase/server";
import { getUnsupportedSetupParams } from "./setup-capabilities";
import { testPlanResultAdjustments } from "./setup-engine";
import type {
  ParamRange,
  TrackOverride,
  SetupSubmissionInput,
  TeamTraits,
  DriverStats,
  CarFeelPreference,
  ParamWeightMap,
  TrackFeedbackRecord,
} from "./setup-engine";

function getSupabase() {
  return createAdminClient();
}

export async function fetchParamRanges(
  carClassId: string,
  sessionType: string
): Promise<ParamRange[]> {
  const supabase = getSupabase();
  const [rangesResult, carClassResult] = await Promise.all([
    supabase
      .schema("pitboss")
      .from("setup_parameter_ranges")
      .select("param_key, param_group, min_value, max_value, default_value, step, unit, applicable_session_types")
      .eq("car_class_id", carClassId),
    // Best-effort: if this lookup fails we keep every range row rather than
    // failing the whole request over a class-level exclusion.
    supabase
      .schema("pitboss")
      .from("car_classes")
      .select("code")
      .eq("id", carClassId)
      .maybeSingle(),
  ]);

  const { data, error } = rangesResult;
  if (error) throw new Error(`Failed to load param ranges: ${error.message}`);

  // Capability rules live in setup-capabilities.ts so this filter and the
  // telemetry ingest route stay in lockstep.
  const unsupported = new Set(
    getUnsupportedSetupParams(carClassResult.data?.code)
  );

  return (data ?? [])
    .filter((r) => !unsupported.has(r.param_key))
    .filter((r) => !r.applicable_session_types || r.applicable_session_types.includes(sessionType))
    .map((r) => ({
      param_key: r.param_key,
      param_group: r.param_group,
      min_value: Number(r.min_value),
      max_value: Number(r.max_value),
      // r.default_value is genuinely nullable in the DB (several car
      // classes have no seeded default yet) — Number(null) === 0 in JS,
      // which silently turned a real gap into a fake "0 psi" / "0
      // degrees" default. Preserve null so callers (buildRecommendation,
      // SubmitSetupForm's slider init) can tell the difference between
      // "the default really is 0" and "there is no default yet."
      default_value: r.default_value != null ? Number(r.default_value) : null,
      step: Number(r.step),
      unit: r.unit,
    }));
}

export async function fetchOverrides(
  trackId: string,
  carClassId: string
): Promise<TrackOverride[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("track_setup_overrides")
    .select("param_key, override_min, override_max, override_default, weight, basis")
    .eq("track_id", trackId)
    .eq("car_class_id", carClassId);

  if (error) throw new Error(`Failed to load track overrides: ${error.message}`);

  return (data ?? []).map((o) => ({
    param_key: o.param_key,
    override_min: o.override_min == null ? null : Number(o.override_min),
    override_max: o.override_max == null ? null : Number(o.override_max),
    override_default: o.override_default == null ? null : Number(o.override_default),
    weight: o.weight == null ? null : Number(o.weight),
    basis: o.basis,
  }));
}

/**
 * The circuit's archetype tag (street_circuit, high_downforce_technical, ...).
 * Used as the fallback starter when a track has no community submissions: see
 * applyTrackArchetypeBias in setup-engine.ts. Null for a track that has no tag
 * yet, which the caller treats as "no archetype bias".
 */
export async function fetchTrackArchetype(trackId: string): Promise<string | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("tracks")
    .select("archetype")
    .eq("id", trackId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load track archetype: ${error.message}`);
  return data?.archetype ?? null;
}

export async function fetchSubmissions(params: {
  trackId: string;
  carClassId: string;
  conditions: string;
  sessionType: string;
}): Promise<SetupSubmissionInput[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("setup_submissions")
    .select("id, league_id, setup_values, confidence, verified, source_name, source_url, source")
    .eq("track_id", params.trackId)
    .eq("car_class_id", params.carClassId)
    .eq("conditions", params.conditions)
    .eq("session_type", params.sessionType);

  if (error) throw new Error(`Failed to load setup submissions: ${error.message}`);

  const rows = data ?? [];
  // Telemetry submissions carry no lap time of their own; the fastest valid
  // lap for each one is what lets the base blend rank setups by pace and
  // lets the generator say what a setup change is worth in seconds.
  const telemetryIds = rows.filter((s) => s.source === "telemetry").map((s) => s.id);
  const bestLapBySubmission = new Map<string, number>();
  if (telemetryIds.length > 0) {
    const { data: laps, error: lapError } = await supabase
      .schema("pitboss")
      .from("setup_telemetry_uploads")
      .select("submission_id, lap_time_seconds")
      .in("submission_id", telemetryIds)
      .eq("lap_valid", true)
      .not("lap_time_seconds", "is", null);
    if (lapError) {
      // Ranking is an enhancement; without it the blend still works.
      console.error("fetchSubmissions: best lap lookup failed:", lapError.message);
    }
    for (const lap of (laps ?? []) as { submission_id: string | null; lap_time_seconds: number | string }[]) {
      if (!lap.submission_id) continue;
      const seconds = Number(lap.lap_time_seconds);
      if (!Number.isFinite(seconds) || seconds <= 0) continue;
      const prior = bestLapBySubmission.get(lap.submission_id);
      if (prior == null || seconds < prior) bestLapBySubmission.set(lap.submission_id, seconds);
    }
  }

  return rows.map((s) => ({
    id: s.id,
    league_id: s.league_id,
    setup_values: s.setup_values as Record<string, number>,
    confidence: Number(s.confidence),
    verified: Boolean(s.verified),
    source_name: s.source_name,
    source_url: s.source_url,
    source: s.source,
    lap_time_seconds: bestLapBySubmission.get(s.id) ?? null,
  }));
}

/**
 * Public setups (saved from public setup sites) for THIS track and car class
 * outside the requested session/conditions bucket — for example a race setup
 * when the driver asks for practice. Same-track data is a closer signal than
 * another circuit, so it is weighted just under the track's own setups and
 * above the similar-track fallback. A different tyre/weather condition is
 * weighted lower still because a dry setup says less about a wet session.
 *
 * The exact bucket is excluded: those setups already come from the normal
 * load, and counting them twice would double their weight.
 */
export async function fetchPublicSameTrackSubmissions(params: {
  trackId: string;
  carClassId: string;
  conditions: string;
  sessionType: string;
}): Promise<SetupSubmissionInput[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("setup_submissions")
    .select("id, league_id, setup_values, confidence, verified, source_name, source_url, source, conditions, session_type")
    .eq("track_id", params.trackId)
    .eq("car_class_id", params.carClassId)
    .eq("source", "web");
  if (error) {
    console.error("fetchPublicSameTrackSubmissions failed:", error.message);
    return [];
  }

  const rows = (data ?? []).filter(
    (s) => !(s.conditions === params.conditions && s.session_type === params.sessionType)
  );
  return rows.map((s) => {
    const sameConditions = s.conditions === params.conditions;
    return {
      id: s.id,
      league_id: s.league_id,
      setup_values: s.setup_values as Record<string, number>,
      confidence: Number(s.confidence) * (sameConditions ? 0.8 : 0.4),
      verified: false,
      source_name: `${s.source_name ?? "Public setup"} (other session)`,
      source_url: s.source_url,
      source: s.source,
    };
  });
}

/**
 * Public setups for the same car class at OTHER circuits of the same kind
 * (same track archetype: street circuit, high-downforce, low-downforce, ...).
 * Only the public "web" rows are used — they were saved from public setup
 * sites and have no league attached. They are a fallback for a track whose
 * own pool is thin or empty: a street-circuit setup from Monaco is closer to
 * a Monaco-like street circuit than no setup at all.
 *
 * Returns [] when the bucket already has two or more setups of its own, so a
 * well-covered track keeps only its own data.
 */
export async function fetchPublicArchetypeSubmissions(params: {
  carClassId: string;
  archetype: string | null;
  excludeTrackId: string;
  /** Track ids already loaded as same-track public setups, so a circuit is never counted twice. */
  excludeSetupIds?: string[];
}): Promise<SetupSubmissionInput[]> {
  if (!params.archetype) return [];
  const supabase = getSupabase();
  const { data: peers, error: peerError } = await supabase
    .schema("pitboss")
    .from("tracks")
    .select("id")
    .eq("archetype", params.archetype)
    .neq("id", params.excludeTrackId);
  if (peerError) {
    console.error("fetchPublicArchetypeSubmissions: track lookup failed:", peerError.message);
    return [];
  }
  const peerIds = (peers ?? []).map((t) => t.id as string);
  if (peerIds.length === 0) return [];
  const seen = new Set(params.excludeSetupIds ?? []);

  const { data, error } = await supabase
    .schema("pitboss")
    .from("setup_submissions")
    .select("id, league_id, setup_values, confidence, verified, source_name, source_url, source, track_id")
    .eq("car_class_id", params.carClassId)
    .in("track_id", peerIds)
    .eq("source", "web")
    .eq("conditions", "dry")
    .limit(40);
  if (error) {
    console.error("fetchPublicArchetypeSubmissions failed:", error.message);
    return [];
  }

  // A peer setup is a weaker signal than one from this exact track: scale its
  // confidence down (never up) so the track's own data always wins where it
  // exists. Teammates of the same archetype still count; the note says where
  // it came from.
  return (data ?? []).filter((s) => !seen.has(s.id as string)).map((s) => ({
    id: s.id,
    league_id: s.league_id,
    setup_values: s.setup_values as Record<string, number>,
    confidence: Number(s.confidence) * 0.6,
    verified: false,
    source_name: `${s.source_name ?? "Public setup"} (similar track)`,
    source_url: s.source_url,
    source: s.source,
  }));
}

/**
 * Team characteristics for the bias layer, scoped to the car class being
 * tuned. A team row from another class describes a different car, so it is
 * not a bias — returning null is the honest answer.
 */
export async function fetchTeamTraits(
  teamId: string,
  carClassId: string
): Promise<TeamTraits | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("car_class_teams")
    .select("aero_efficiency, engine_power, mechanical_grip, reliability, drag_efficiency, tyre_wear_management")
    .eq("id", teamId)
    .eq("car_class_id", carClassId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load team traits: ${error.message}`);
  if (!data) return null;

  return {
    aero_efficiency: Number(data.aero_efficiency ?? 0),
    engine_power: Number(data.engine_power ?? 0),
    mechanical_grip: Number(data.mechanical_grip ?? 0),
    reliability: Number(data.reliability ?? 0),
    drag_efficiency: Number(data.drag_efficiency ?? 0),
    tyre_wear_management: Number(data.tyre_wear_management ?? 0),
  };
}

export async function fetchCareerDriverStats(careerDriverId: string): Promise<DriverStats | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("career_mode_drivers")
    .select("pace, racecraft, awareness, experience, focus")
    .eq("id", careerDriverId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load career driver stats: ${error.message}`);
  if (!data) return null;

  return {
    pace: Number(data.pace ?? 50),
    racecraft: Number(data.racecraft ?? 50),
    awareness: Number(data.awareness ?? 50),
    experience: Number(data.experience ?? 50),
    focus: Number(data.focus ?? 50),
  };
}


const CAR_FEEL_VALUES = [
  "loose_oversteer",
  "planted_understeer",
  "balanced",
  "aggressive_rotation",
  "stable_predictable",
] as const;

export interface DriverStyleProfileData {
  car_feel_preference: CarFeelPreference;
  preferred_race_length: string;
  assists: Record<string, unknown>;
  // LLM-generated from comparison_drivers + car_feel_notes when the style
  // profile is saved (driving-style route; shared prompt with the
  // `comparison_bias` action in /api/pitboss/llm/route.ts). Null/empty
  // until the driver has saved those freetext fields at least once since
  // that generation path was added. applyComparisonBias treats either
  // case as a no-op.
  comparison_bias: ParamWeightMap | null;
}

export async function fetchDriverStyleProfile(
  driverId: string
): Promise<DriverStyleProfileData | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("driver_style_profiles")
    .select("car_feel_preference, preferred_race_length, assists, comparison_bias")
    .eq("driver_id", driverId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load driver style profile: ${error.message}`);
  if (!data) return null;

  const pref = data.car_feel_preference as string;
  if (!CAR_FEEL_VALUES.includes(pref as CarFeelPreference)) {
    // DB has a CHECK constraint, so this should be unreachable in practice —
    // guarding anyway rather than trusting the cast silently.
    throw new Error(`Unexpected car_feel_preference value: ${pref}`);
  }

  const rawBias = data.comparison_bias as Record<string, unknown> | null;
  const comparisonBias: ParamWeightMap | null =
    rawBias && Object.keys(rawBias).length > 0 ? (rawBias as ParamWeightMap) : null;

  return {
    car_feel_preference: pref as CarFeelPreference,
    preferred_race_length: data.preferred_race_length,
    assists: (data.assists as Record<string, unknown>) ?? {},
    comparison_bias: comparisonBias,
  };
}

/**
 * Who is asking for the setup. Used to weight past feedback: the driver's own
 * notes count more than notes from other drivers, and one other driver can
 * never take over the average. Every field is optional; with no requester the
 * notes are treated as before.
 */
export interface TrackFeedbackRequester {
  /** pitboss.drivers id of the signed-in driver. */
  driverId?: string | null;
  /** In-game car driver id (car_class_team_drivers). */
  carDriverId?: string | null;
  /** Freetext driver name when the team has no roster. */
  carDriverName?: string | null;
  /** Career mode driver id. */
  careerDriverId?: string | null;
}

function normalizeDriverName(name: string | null | undefined): string | null {
  if (typeof name !== "string") return null;
  const trimmed = name.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Past driver feedback for this track and car class, from every driver.
 * Each row is one feedback note with the adjustments that were applied to the
 * recommendation it answered (llm_adjustments). Notes with no valid or no
 * applied adjustments are skipped — they carry no direction.
 *
 * Each record carries the driver who wrote it and whether that driver is the
 * requester, so summarizeTrackFeedback can weight own notes higher and cap
 * any single other driver's share.
 *
 * Best-effort: any failure returns [] so a feedback lookup can never stop a
 * recommendation being generated.
 */
export async function fetchTrackFeedback(params: {
  trackId: string;
  carClassId: string;
  requester?: TrackFeedbackRequester | null;
}): Promise<TrackFeedbackRecord[]> {
  const supabase = getSupabase();
  const { data: recs, error: recError } = await supabase
    .schema("pitboss")
    .from("setup_recommendations")
    .select("id, conditions, session_type, driver_id, car_driver_id, car_driver_name_freetext, career_driver_id, created_at, test_plan, test_plan_results")
    .eq("track_id", params.trackId)
    .eq("car_class_id", params.carClassId)
    .order("created_at", { ascending: false })
    .limit(500);
  if (recError) {
    console.error("fetchTrackFeedback: recommendation lookup failed:", recError.message);
    return [];
  }
  const requester = params.requester ?? null;
  const requesterName = normalizeDriverName(requester?.carDriverName);
  const recById = new Map(
    (recs ?? []).map((r) => {
      const driverId = (r.driver_id as string | null) ?? null;
      const carDriverId = (r.car_driver_id as string | null) ?? null;
      const careerDriverId = (r.career_driver_id as string | null) ?? null;
      const driverName = normalizeDriverName(r.car_driver_name_freetext as string | null);
      const driverKey =
        driverId ? `driver:${driverId}` :
        carDriverId ? `car:${carDriverId}` :
        careerDriverId ? `career:${careerDriverId}` :
        driverName ? `name:${driverName}` : null;
      const sameDriver = requester
        ? Boolean(
            (requester.driverId && driverId === requester.driverId) ||
            (requester.carDriverId && carDriverId === requester.carDriverId) ||
            (requester.careerDriverId && careerDriverId === requester.careerDriverId) ||
            (requesterName && driverName && requesterName === driverName)
          )
        : undefined;
      return [
        r.id as string,
        {
          conditions: (r.conditions as string | null) ?? null,
          session_type: (r.session_type as string | null) ?? null,
          driver_key: driverKey,
          same_driver: sameDriver,
          created_at: (r.created_at as string | null) ?? null,
          test_plan: r.test_plan,
          test_plan_results: r.test_plan_results,
        },
      ];
    })
  );
  const recIds = Array.from(recById.keys());
  if (recIds.length === 0) return [];

  const { data, error } = await supabase
    .schema("pitboss")
    .from("setup_feedback")
    .select("recommendation_id, created_at, llm_adjustments, llm_tags")
    .in("recommendation_id", recIds)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error("fetchTrackFeedback failed:", error.message);
    return [];
  }

  const out: TrackFeedbackRecord[] = [];
  for (const row of data ?? []) {
    const tags = (row.llm_tags ?? {}) as Record<string, unknown>;
    if (tags.no_valid_adjustments === true || tags.no_applied_adjustments === true) continue;
    const adjustments = row.llm_adjustments;
    if (!Array.isArray(adjustments) || adjustments.length === 0) continue;
    const rec = recById.get(row.recommendation_id as string);
    if (!rec) continue;
    out.push({
      created_at: row.created_at as string,
      conditions: rec.conditions,
      session_type: rec.session_type,
      adjustments: adjustments as TrackFeedbackRecord["adjustments"],
      // Only tag the driver when the caller asked for per-driver weighting;
      // without a requester the notes keep their old, unweighted read.
      ...(requester ? { driver_key: rec.driver_key, same_driver: rec.same_driver } : {}),
    });
  }

  // Test plan marks: a kept step counts as an accepted direction, a reverted
  // step as a direction to avoid. They feed the same past-feedback layer as a
  // written feedback note, so the next generated setup learns from the test.
  for (const rec of recById.values()) {
    const adjustments = testPlanResultAdjustments(rec.test_plan, rec.test_plan_results);
    if (adjustments.length === 0) continue;
    out.push({
      created_at: rec.created_at ?? new Date().toISOString(),
      conditions: rec.conditions,
      session_type: rec.session_type,
      adjustments,
      ...(requester ? { driver_key: rec.driver_key, same_driver: rec.same_driver } : {}),
    });
  }
  return out;
}
