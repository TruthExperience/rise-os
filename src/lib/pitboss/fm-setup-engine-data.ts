// File: src/lib/pitboss/fm-setup-engine-data.ts
//
// Shared fetch/persist helpers for the F1 Manager setup engine. Kept
// separate from fm-setup-engine.ts (which is pure logic, no I/O), same
// convention as setup-engine.ts / setup-engine-data.ts on the F1 25 side.

import { createAdminClient } from "@/lib/supabase/server";
import type {
  FmParamRange,
  FmSetupParamKey,
  FmFeedbackByBias,
  FmBiasKey,
  FmFeedbackValue,
  TrackDownforceLean,
} from "./fm-setup-engine";
import { FM_BIAS_ORDER } from "./fm-setup-engine";

function getSupabase() {
  return createAdminClient();
}

export async function fetchFmParamRanges(): Promise<FmParamRange[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_params")
    .select("param_key, min_value, max_value, step")
    .order("display_order");

  if (error) throw new Error(`Failed to load fm setup param ranges: ${error.message}`);

  return (data ?? []).map((r) => ({
    param_key: r.param_key as FmSetupParamKey,
    min_value: Number(r.min_value),
    max_value: Number(r.max_value),
    step: Number(r.step),
  }));
}

export interface FmSetupSessionRow {
  id: string;
  driver_id: string;
  circuit_id: string;
  conditions: "dry" | "wet";
  driver_slot: number;
  driver_slot_name: string | null;
  current_values: Record<FmSetupParamKey, number>;
  current_feedback: FmFeedbackByBias;
  iteration_count: number;
}

const SESSION_SELECT =
  "id, driver_id, circuit_id, conditions, driver_slot, driver_slot_name, current_values, current_feedback, iteration_count";

function emptyFeedback(): FmFeedbackByBias {
  const out = {} as FmFeedbackByBias;
  for (const key of FM_BIAS_ORDER) out[key] = [];
  return out;
}

/**
 * Fetches the session for (driver, circuit, conditions, driver_slot), or
 * creates a fresh one if this is the driver's first calculation here.
 * driver_slot is 1-12 (1-2 main drivers, 3-12 affiliates) — always required.
 */
export async function fetchOrCreateFmSetupSession(params: {
  driverId: string;
  circuitId: string;
  conditions: "dry" | "wet";
  driverSlot: number;
  driverSlotName?: string | null;
}): Promise<FmSetupSessionRow> {
  const supabase = getSupabase();
  const { driverId, circuitId, conditions, driverSlot, driverSlotName = null } = params;

  const { data: existing, error: fetchErr } = await supabase
    .schema("pitboss")
    .from("fm_setup_sessions")
    .select(SESSION_SELECT)
    .eq("driver_id", driverId)
    .eq("circuit_id", circuitId)
    .eq("conditions", conditions)
    .eq("driver_slot", driverSlot)
    .maybeSingle();

  if (fetchErr) throw new Error(`Failed to load fm setup session: ${fetchErr.message}`);
  if (existing) return existing as unknown as FmSetupSessionRow;

  const { data: created, error: insertErr } = await supabase
    .schema("pitboss")
    .from("fm_setup_sessions")
    .insert({
      driver_id: driverId,
      circuit_id: circuitId,
      conditions,
      driver_slot: driverSlot,
      driver_slot_name: driverSlotName,
      current_values: {},
      current_feedback: emptyFeedback(),
      iteration_count: 0,
    })
    .select(SESSION_SELECT)
    .single();

  if (insertErr || !created) {
    throw new Error(`Failed to create fm setup session: ${insertErr?.message ?? "unknown error"}`);
  }
  return created as unknown as FmSetupSessionRow;
}

export async function updateFmSetupSession(
  sessionId: string,
  updates: {
    current_values?: Record<FmSetupParamKey, number>;
    current_feedback?: FmFeedbackByBias;
    iteration_count?: number;
  },
): Promise<FmSetupSessionRow> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_sessions")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", sessionId)
    .select(SESSION_SELECT)
    .single();

  if (error || !data) {
    throw new Error(`Failed to update fm setup session: ${error?.message ?? "unknown error"}`);
  }
  return data as unknown as FmSetupSessionRow;
}

/**
 * Clears every feedback point recorded on this session and resets the
 * iteration counter, without touching current_values (the driver's slider
 * position stays put — this is "forget what I've told the search", not
 * "start the whole session over").
 *
 * Why this exists: every feedback point ever given is kept forever and
 * revalidated on every search (see fm-setup-engine.ts's header comment).
 * That's correct for a setup that hasn't changed, but it means an old
 * "bad" rating near a bias value stays binding indefinitely — including
 * after track/car balance assumptions have moved on, or after a rating
 * was just a mis-tap. Once enough of these pile up (especially
 * contradictory ones), lowest_rule_break stops being 0 and the search
 * starts returning whichever setup violates the *fewest* old points
 * rather than honoring the driver's latest slider position — which reads
 * as "not following the feedback" even though the engine is working
 * exactly as designed against a stale feedback history.
 */
export async function resetFmSetupSessionFeedback(sessionId: string): Promise<FmSetupSessionRow> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_sessions")
    .update({
      current_feedback: emptyFeedback(),
      iteration_count: 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .select(SESSION_SELECT)
    .single();

  if (error || !data) {
    throw new Error(`Failed to reset fm setup session feedback: ${error?.message ?? "unknown error"}`);
  }
  return data as unknown as FmSetupSessionRow;
}

/**
 * Appends an audit row to fm_setup_feedback_log for this calculation.
 * `feedback` is a bias-keyed map of the feedback points just recorded this
 * call — e.g. { oversteer: 'good', braking: 'bad' } — matching what the
 * frontend history panel reads (Object.entries keyed by bias name).
 * FIX: this used to be typed (and called) as an array of
 * {bias, value, feedback} entries. `Object.entries()` on an array yields
 * numeric-index keys with the whole entry object as the value, which is why
 * the history panel rendered "[object Object]" instead of the feedback
 * label — see calculate/route.ts for the corresponding call-site fix.
 * `appliedDeltas` is whatever the caller wants to record about the
 * resulting search (e.g. lowestRuleBreak, possibleSetups, chosen candidate)
 * for later debugging/analysis — shape is intentionally loose (jsonb).
 */
export async function logFmFeedback(params: {
  sessionId: string;
  iterationNumber: number;
  feedback: Partial<Record<FmBiasKey, FmFeedbackValue>>;
  appliedDeltas: Record<string, unknown>;
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.schema("pitboss").from("fm_setup_feedback_log").insert({
    session_id: params.sessionId,
    iteration_number: params.iterationNumber,
    feedback: params.feedback,
    applied_deltas: params.appliedDeltas,
  });

  if (error) throw new Error(`Failed to log fm feedback: ${error.message}`);
}

/**
 * A circuit's downforce lean ('low' | 'medium' | 'high'). Drives the starting
 * preset a brand-new circuit gets before any driver feedback exists — see
 * startingSetupForLean in fm-setup-engine.ts. Defaults to 'medium' for a
 * circuit row with an unexpected/missing value rather than failing a
 * calculation over a preset hint.
 */
export async function fetchFmCircuitLean(circuitId: string): Promise<TrackDownforceLean> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_circuits")
    .select("downforce_lean")
    .eq("id", circuitId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load fm circuit downforce lean: ${error.message}`);

  const lean = data?.downforce_lean;
  return lean === "low" || lean === "high" ? lean : "medium";
}

/**
 * A circuit's slug (pitboss.fm_circuits.slug). Used to find the circuit's
 * reference setup. Returns null when the lookup fails or the slug is missing.
 */
export async function fetchFmCircuitSlug(circuitId: string): Promise<string | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_circuits")
    .select("slug")
    .eq("id", circuitId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load fm circuit slug: ${error.message}`);
  return typeof data?.slug === "string" && data.slug.trim() ? data.slug : null;
}

/**
 * Writes a circuit's lean-derived starting setup into the memory bank so the
 * warm start is visible (and shared by every driver) instead of being
 * recomputed per request.
 *
 * lowest_rule_break is 1, deliberately NOT 0: upsertFmSetupMemory only
 * overwrites a strictly better entry, and 0 is the best score a genuinely
 * converged setup can reach. A seed at 0 would be permanent. At 1 the seed
 * anchors new sessions but the first real convergence (0 rule-breaks) takes
 * over.
 *
 * ignoreDuplicates keeps the write race-safe: if another request seeded or a
 * driver converged this circuit between our read and this insert, the existing
 * row is left untouched.
 */
export async function seedFmSetupMemory(params: {
  circuitId: string;
  conditions: "dry" | "wet";
  setupValues: Record<FmSetupParamKey, number>;
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .upsert(
      {
        circuit_id: params.circuitId,
        conditions: params.conditions,
        setup_values: params.setupValues,
        lowest_rule_break: 1,
        possible_setups: 0,
        sample_count: 0,
        verified: false,
        verified_session_id: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "circuit_id,conditions", ignoreDuplicates: true },
    );

  if (error) throw new Error(`Failed to seed fm setup memory: ${error.message}`);
}

/**
 * Reads the best converged setup on record for a given circuit + conditions,
 * if any driver has ever converged one. Used to seed a brand-new session's
 * anchor bias instead of starting from neutral every time — new drivers get
 * a warm start based on what's already been proven at this circuit.
 */
export async function fetchFmSetupMemory(
  circuitId: string,
  conditions: "dry" | "wet",
): Promise<{
  setup_values: Record<FmSetupParamKey, number>;
  lowest_rule_break: number;
  possible_setups: number;
  sample_count: number;
  verified: boolean;
} | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .select("setup_values, lowest_rule_break, possible_setups, sample_count, verified")
    .eq("circuit_id", circuitId)
    .eq("conditions", conditions)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch fm setup memory: ${error.message}`);
  return data as {
    setup_values: Record<FmSetupParamKey, number>;
    lowest_rule_break: number;
    possible_setups: number;
    sample_count: number;
    verified: boolean;
  } | null;
}

/**
 * Circuits that share a downforce lean with the current circuit. A similar
 * circuit is one with the same downforce_lean value, since that is the only
 * track-shape attribute stored for the FM calendar.
 */
export async function fetchFmSimilarCircuits(circuitId: string): Promise<{
  lean: TrackDownforceLean;
  circuits: { id: string; name: string }[];
}> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_circuits")
    .select("id, name, downforce_lean");

  if (error) throw new Error(`Failed to load fm circuits for similarity: ${error.message}`);

  const rows = (data ?? []) as { id: string; name: string | null; downforce_lean: string | null }[];
  const normalizeLean = (v: string | null | undefined): TrackDownforceLean =>
    v === "low" || v === "high" ? v : "medium";
  const current = rows.find((r) => r.id === circuitId);
  const lean = normalizeLean(current?.downforce_lean);
  const circuits = rows
    .filter((r) => r.id !== circuitId && normalizeLean(r.downforce_lean) === lean)
    .map((r) => ({ id: r.id, name: r.name || "Similar track" }));
  return { lean, circuits };
}

/**
 * Driver-confirmed optimal setups stored for a set of circuits and
 * conditions. Only verified rows count as optimal; seeded presets and
 * unconfirmed search results are ignored.
 */
export async function fetchFmSimilarOptimalSetups(params: {
  circuitIds: string[];
  conditions: "dry" | "wet";
}): Promise<{ circuit_id: string; setup_values: Record<FmSetupParamKey, number> }[]> {
  if (params.circuitIds.length === 0) return [];
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .select("circuit_id, setup_values")
    .in("circuit_id", params.circuitIds)
    .eq("conditions", params.conditions)
    .eq("verified", true);

  if (error) throw new Error(`Failed to load similar fm optimal setups: ${error.message}`);
  return ((data ?? []) as { circuit_id: string; setup_values: Record<FmSetupParamKey, number> | null }[])
    .filter(
      (r): r is { circuit_id: string; setup_values: Record<FmSetupParamKey, number> } =>
        !!r.setup_values && typeof r.setup_values === "object",
    );
}

/**
 * Past session feedback at similar circuits for the same account and driver.
 * Matches the driver name when one is given; otherwise matches the slot.
 */
export async function fetchFmSimilarSessionFeedback(params: {
  driverId: string;
  circuitIds: string[];
  conditions: "dry" | "wet";
  driverSlot: number;
  driverName: string | null;
}): Promise<{ circuit_id: string; current_feedback: FmFeedbackByBias }[]> {
  if (params.circuitIds.length === 0) return [];
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_sessions")
    .select("circuit_id, driver_slot, driver_slot_name, current_feedback")
    .eq("driver_id", params.driverId)
    .eq("conditions", params.conditions)
    .in("circuit_id", params.circuitIds);

  if (error) throw new Error(`Failed to load similar fm session feedback: ${error.message}`);

  const normalize = (name: string | null | undefined) =>
    (name ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const wanted = normalize(params.driverName);
  const rows = (data ?? []) as {
    circuit_id: string;
    driver_slot: number;
    driver_slot_name: string | null;
    current_feedback: FmFeedbackByBias | null;
  }[];
  return rows
    .filter((r) => (wanted ? normalize(r.driver_slot_name) === wanted : r.driver_slot === params.driverSlot))
    .filter((r) => !!r.current_feedback && typeof r.current_feedback === "object" && !Array.isArray(r.current_feedback))
    .map((r) => ({ circuit_id: r.circuit_id, current_feedback: r.current_feedback as FmFeedbackByBias }));
}

/**
 * Reads every converged wet setup in the memory bank, across all circuits.
 * Used by the wet starting preset when the current circuit has no wet memory
 * yet (see wetStartingSetup in fm-setup-engine.ts).
 */
export async function fetchFmWetSetupMemory(): Promise<Record<FmSetupParamKey, number>[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .select("setup_values")
    .eq("conditions", "wet");

  if (error) throw new Error(`Failed to fetch wet fm setup memory: ${error.message}`);
  return ((data ?? []) as { setup_values: Record<FmSetupParamKey, number> | null }[])
    .map((row) => row.setup_values)
    .filter((v): v is Record<FmSetupParamKey, number> => !!v && typeof v === "object");
}

/**
 * Records a converged setup for a circuit + conditions when it is a better
 * answer than the stored one:
 *   - a driver-confirmed (verified) setup is never replaced by a search
 *     result;
 *   - fewer rule breaks wins;
 *   - on the same rule-break count, the tighter fit wins (fewer possible
 *     setups), so the memory keeps improving after the first 0-break hit
 *     instead of freezing there forever;
 *   - anything else is a lateral move (another setup nearest to a different
 *     driver's anchor) and is ignored.
 *
 * Sample_count still only increments on a real write.
 */
export async function upsertFmSetupMemory(params: {
  circuitId: string;
  conditions: "dry" | "wet";
  setupValues: Record<FmSetupParamKey, number>;
  lowestRuleBreak: number;
  possibleSetups: number;
}): Promise<void> {
  const supabase = getSupabase();

  const { data: existing, error: fetchErr } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .select("id, lowest_rule_break, possible_setups, sample_count, verified")
    .eq("circuit_id", params.circuitId)
    .eq("conditions", params.conditions)
    .maybeSingle();

  if (fetchErr) throw new Error(`Failed to check fm setup memory: ${fetchErr.message}`);

  if (existing) {
    if (existing.verified) return;
    const worse = existing.lowest_rule_break < params.lowestRuleBreak;
    const looserTie =
      existing.lowest_rule_break === params.lowestRuleBreak &&
      existing.possible_setups <= params.possibleSetups;
    if (worse || looserTie) return;
  }

  const { error: upsertErr } = await supabase
    .schema("pitboss")
    .from("fm_setup_memory")
    .upsert(
      {
        circuit_id: params.circuitId,
        conditions: params.conditions,
        setup_values: params.setupValues,
        lowest_rule_break: params.lowestRuleBreak,
        possible_setups: params.possibleSetups,
        sample_count: (existing?.sample_count ?? 0) + 1,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "circuit_id,conditions" },
    );

  if (upsertErr) throw new Error(`Failed to upsert fm setup memory: ${upsertErr.message}`);
}
