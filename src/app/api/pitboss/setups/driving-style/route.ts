// File: src/app/api/pitboss/setups/driving-style/route.ts
//
// Session-gated GET/PUT for the calling driver's own row in
// pitboss.driver_style_profiles. Unlike career_mode_drivers (a searchable
// library, no ownership), this table has a real 1:1 tie to a driver via the
// unique driver_id column, so it's resolved from the session the same way
// the rest of the app treats "my own record" — the signed-in user's
// pitboss.drivers row via getAuthedDriver() (linked by discord_id OR
// user_id, so email sign-ups work too) — not a route param.

import { NextResponse } from "next/server";
import { getAuthedDriver } from "@/lib/getSupabaseUserId";
import { createAdminClient } from "@/lib/supabase/server";
import { pbInfer } from "@/lib/pitboss-llm";
import {
  buildComparisonBiasPrompt,
  comparisonBiasMapFromAdjustments,
  parseComparisonBiasResponse,
} from "@/lib/pitboss/comparison-bias";
import { SETUP_PARAM_KEYS } from "@/lib/pitboss/setup-labels";

// Saving with comparison text waits for one model call (25s client ceiling).
export const maxDuration = 60;

const CAR_FEEL_OPTIONS = [
  "loose_oversteer",
  "planted_understeer",
  "balanced",
  "aggressive_rotation",
  "stable_predictable",
] as const;

const RACE_LENGTH_OPTIONS = [
  "5_lap",
  "25_percent",
  "35_percent",
  "50_percent",
  "100_percent",
] as const;

export async function GET() {
  const authed = await getAuthedDriver();
  if (!authed) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const driverId = authed.id;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("driver_style_profiles")
    .select(
      "id, driver_id, comparison_drivers, car_feel_preference, car_feel_notes, preferred_race_length, assists, notes, created_at, updated_at"
    )
    .eq("driver_id", driverId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data ?? null });
}

interface PutBody {
  car_feel_preference: string;
  preferred_race_length: string;
  assists?: Record<string, unknown>;
  comparison_drivers?: string | null;
  car_feel_notes?: string | null;
  notes?: string | null;
}

export async function PUT(req: Request) {
  const authed = await getAuthedDriver();
  if (!authed) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const driverId = authed.id;

  let body: PutBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { car_feel_preference, preferred_race_length, assists, comparison_drivers, car_feel_notes, notes } = body;

  if (!CAR_FEEL_OPTIONS.includes(car_feel_preference as (typeof CAR_FEEL_OPTIONS)[number])) {
    return NextResponse.json({ error: "Invalid car_feel_preference" }, { status: 400 });
  }
  if (!RACE_LENGTH_OPTIONS.includes(preferred_race_length as (typeof RACE_LENGTH_OPTIONS)[number])) {
    return NextResponse.json({ error: "Invalid preferred_race_length" }, { status: 400 });
  }
  for (const [field, value] of Object.entries({ comparison_drivers, car_feel_notes, notes })) {
    if (value != null && (typeof value !== "string" || value.length > 2000)) {
      return NextResponse.json({ error: `${field} must be a string under 2000 characters` }, { status: 400 });
    }
  }

  const supabase = createAdminClient();

  const hasComparisonText = Boolean(
    (comparison_drivers ?? "").trim() || (car_feel_notes ?? "").trim()
  );
  // undefined keeps the stored comparison_bias unchanged (same inputs, bias
  // already cached); null clears it; an object replaces it.
  let comparisonBiasUpdate: Record<string, number> | null | undefined = hasComparisonText
    ? undefined
    : null;
  let comparisonBiasError: string | null = null;

  if (hasComparisonText) {
    const { data: existing } = await supabase
      .schema("pitboss")
      .from("driver_style_profiles")
      .select("car_feel_preference, comparison_drivers, car_feel_notes, notes, comparison_bias")
      .eq("driver_id", driverId)
      .maybeSingle();

    const existingRow = existing as {
      car_feel_preference?: string | null;
      comparison_drivers?: string | null;
      car_feel_notes?: string | null;
      notes?: string | null;
      comparison_bias?: unknown;
    } | null;
    const sameInputs =
      existingRow != null &&
      (existingRow.car_feel_preference ?? null) === car_feel_preference &&
      (existingRow.comparison_drivers ?? null) === (comparison_drivers ?? null) &&
      (existingRow.car_feel_notes ?? null) === (car_feel_notes ?? null) &&
      (existingRow.notes ?? null) === (notes ?? null);
    const hasStoredBias = existingRow?.comparison_bias != null;

    if (!sameInputs || !hasStoredBias) {
      try {
        const { system, prompt } = buildComparisonBiasPrompt({
          comparison_drivers,
          car_feel_notes,
          notes,
          car_feel_preference,
          known_param_keys: SETUP_PARAM_KEYS,
        });
        const result = await pbInfer({
          mode: "fast",
          system,
          prompt,
          max_tokens: 768,
          temperature: 0.3,
        });
        const parsed = parseComparisonBiasResponse(result.response, SETUP_PARAM_KEYS);
        if (parsed.parse_error) {
          comparisonBiasUpdate = null;
          comparisonBiasError = "The model reply was not a valid weight list, so comparison bias was cleared.";
        } else {
          comparisonBiasUpdate = comparisonBiasMapFromAdjustments(parsed.adjustments);
        }
      } catch (err) {
        comparisonBiasUpdate = null;
        const detail = err instanceof Error ? err.message : String(err);
        comparisonBiasError = `Comparison bias could not be generated, so it was cleared: ${detail}`;
      }
    }
  }

  const { data, error } = await supabase
    .schema("pitboss")
    .from("driver_style_profiles")
    .upsert(
      {
        driver_id: driverId,
        car_feel_preference,
        preferred_race_length,
        assists: assists ?? {},
        comparison_drivers: comparison_drivers ?? null,
        car_feel_notes: car_feel_notes ?? null,
        notes: notes ?? null,
        updated_at: new Date().toISOString(),
        ...(comparisonBiasUpdate !== undefined
          ? { comparison_bias: comparisonBiasUpdate }
          : {}),
      },
      { onConflict: "driver_id" }
    )
    .select(
      "id, driver_id, comparison_drivers, car_feel_preference, car_feel_notes, preferred_race_length, assists, notes, comparison_bias, created_at, updated_at"
    )
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Failed to save style profile" }, { status: 500 });
  }

  return NextResponse.json({
    profile: data,
    ...(comparisonBiasError ? { comparison_bias_error: comparisonBiasError } : {}),
  });
}
