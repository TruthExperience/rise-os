// src/lib/pitboss/comparison-bias.ts
//
// Shared prompt and response validation for the comparison-driver bias map.
// The `/api/pitboss/llm` `comparison_bias` action and the style profile save
// route both use this so the model sees the same slider effects and both paths
// reject and clamp the same bad output.

import { setupParamEffect } from '@/lib/pitboss/setup-labels';

export const COMPARISON_WEIGHT_LIMIT = 0.15;

export interface ComparisonBiasInput {
  comparison_drivers?: string | null;
  car_feel_notes?: string | null;
  notes?: string | null;
  car_feel_preference?: string | null;
  known_param_keys: string[];
}

export interface ComparisonBiasAdjustment {
  param_key: string;
  delta: number;
  confidence?: string;
  reasoning?: string;
  [key: string]: unknown;
}

export function buildComparisonBiasPrompt(input: ComparisonBiasInput): {
  system: string;
  prompt: string;
} {
  const {
    comparison_drivers,
    car_feel_notes,
    notes,
    car_feel_preference,
    known_param_keys,
  } = input;
  const keys = known_param_keys;
  const effectsBlock = keys
    .map((key) => `- ${key}: ${setupParamEffect(key)}`)
    .join('\n');

  const system = `You are PitBoss AI, translating an F1 25 driver's stated influences and feel preferences into small setup-parameter bias weights.

Valid param keys (only use these, exactly as spelled): ${keys.join(', ')}
WHAT MOVING EACH PARAM UP DOES (moving it down is the opposite):
${effectsBlock}

Each weight is a DIRECTIONAL FRACTION in the range -${COMPARISON_WEIGHT_LIMIT} to ${COMPARISON_WEIGHT_LIMIT}, not a real setup value. Positive means move the slider UP toward its max; negative means move it DOWN toward its min. The weight is a fraction of that param's own range, applied on top of whatever baseline setup is already generated.

Direction rule: check the sign of every weight against WHAT MOVING EACH PARAM UP DOES before you output it. For more rotation or oversteer (aggressive on entry, loose rear), rear_wing_aero is negative, rear_arb positive, rear_ride_height positive, diff_adjustment_on_throttle negative, rear_toe_in negative, rear tyre pressures positive and front tyre pressures negative. For more stability or understeer, use the opposite signs. If a param has no documented effect above, do not weight it.

Stay conservative: most drivers should get 3-6 weighted params, not all of them, and most weights should sit under 0.08 unless the driver's notes are very specific and strong about a characteristic.

The driver already has a separate direct car_feel_preference of "${car_feel_preference ?? 'not set'}" which already biases the setup — do not duplicate that signal, only add what the comparison drivers / freetext notes suggest ON TOP of it (e.g. a specific real driver's known racing style, tyre management habits, or braking/defending characteristics that aren't already implied by the car_feel_preference alone).

Output valid JSON only — an array of objects, no markdown fencing, no commentary.
Format: [{ "param_key": "...", "delta": 0.05, "confidence": "low"|"medium"|"high", "reasoning": "..." }]
If nothing in the notes suggests a meaningful bias beyond the existing car_feel_preference, output an empty array: []`;

  const prompt = `Comparison drivers: ${comparison_drivers ?? 'none given'}
Car feel notes: ${car_feel_notes ?? 'none given'}
Additional notes: ${notes ?? 'none given'}

Generate the bias weight array now. Output JSON array only.`;

  return { system, prompt };
}

// Keep only known slider keys with a finite weight, and clamp each weight to
// the limit the engine also enforces. One weight per slider: the first one
// wins, the same way the stored map keeps one value per key.
export function cleanComparisonBiasAdjustments(
  value: unknown,
  knownKeys: string[]
): ComparisonBiasAdjustment[] {
  const known = new Set(knownKeys);
  const seen = new Set<string>();
  return (Array.isArray(value) ? value : [])
    .filter(
      (a: any) =>
        a &&
        typeof a.param_key === 'string' &&
        known.has(a.param_key) &&
        typeof a.delta === 'number' &&
        Number.isFinite(a.delta)
    )
    .filter((a: any) => {
      if (seen.has(a.param_key)) return false;
      seen.add(a.param_key);
      return true;
    })
    .map((a: any) => ({
      ...a,
      delta: Math.max(
        -COMPARISON_WEIGHT_LIMIT,
        Math.min(COMPARISON_WEIGHT_LIMIT, a.delta)
      ),
    }));
}

export function parseComparisonBiasResponse(
  raw: string,
  knownKeys: string[]
): { adjustments: ComparisonBiasAdjustment[]; parse_error: boolean } {
  let value: unknown;
  try {
    value = JSON.parse(raw.replace(/```json|```/g, '').trim());
  } catch {
    return { adjustments: [], parse_error: true };
  }
  if (!Array.isArray(value)) {
    return { adjustments: [], parse_error: true };
  }
  return {
    adjustments: cleanComparisonBiasAdjustments(value, knownKeys),
    parse_error: false,
  };
}

export function comparisonBiasMapFromAdjustments(
  adjustments: ComparisonBiasAdjustment[]
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const a of adjustments) {
    map[a.param_key] = a.delta;
  }
  return map;
}
