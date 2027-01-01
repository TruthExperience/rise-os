import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthedDriver } from '@/lib/getSupabaseUserId';
import type { TestPlanResult, TestPlanResultOutcome } from '@/lib/pitboss/setup-engine';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OUTCOMES: readonly TestPlanResultOutcome[] = ['kept', 'reverted'];

interface TestPlanResultBody {
  param_key?: string;
  // null clears the mark for this step.
  outcome?: TestPlanResultOutcome | null;
}

// Record one test plan step as kept or reverted after the next run. The mark
// lives on the recommendation's test_plan_results; the feedback route reads
// it to keep or drop moves, and the past-feedback layer learns from it.
export async function POST(
  req: NextRequest,
  { params }: { params: { recommendationId: string } }
) {
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { recommendationId } = params;
  if (!UUID_RE.test(recommendationId)) {
    return NextResponse.json({ error: 'Invalid recommendation id' }, { status: 400 });
  }

  let body: TestPlanResultBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const paramKey = body?.param_key;
  const outcome = body?.outcome ?? null;
  if (typeof paramKey !== 'string' || !paramKey) {
    return NextResponse.json({ error: 'param_key is required' }, { status: 400 });
  }
  if (outcome !== null && !OUTCOMES.includes(outcome)) {
    return NextResponse.json(
      { error: 'outcome must be kept, reverted, or null' },
      { status: 400 }
    );
  }

  const supabaseAdmin = createAdminClient();
  const { data: rec, error: recErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_recommendations')
    .select('id, driver_id, test_plan, test_plan_results')
    .eq('id', recommendationId)
    .single();

  if (recErr || !rec) {
    return NextResponse.json(
      { error: `Recommendation not found: ${recErr?.message ?? recommendationId}` },
      { status: 404 }
    );
  }

  // Only the driver the recommendation was generated for can mark its test
  // plan. Signed-out recommendations (no driver_id) stay open by id, the same
  // rule as the feedback route.
  if (rec.driver_id && rec.driver_id !== driver.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const stepKeys = new Set<string>();
  if (Array.isArray(rec.test_plan)) {
    for (const step of rec.test_plan as unknown[]) {
      if (!step || typeof step !== 'object') continue;
      const key = (step as { param_key?: unknown }).param_key;
      if (typeof key === 'string') stepKeys.add(key);
    }
  }
  if (!stepKeys.has(paramKey)) {
    return NextResponse.json(
      { error: 'param_key is not in this recommendation test plan' },
      { status: 400 }
    );
  }

  // One mark per slider. Entries that are not on the current test plan are
  // dropped.
  const byKey = new Map<string, TestPlanResult>();
  if (Array.isArray(rec.test_plan_results)) {
    for (const entry of rec.test_plan_results as unknown[]) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      if (typeof e.param_key !== 'string' || !stepKeys.has(e.param_key)) continue;
      if (e.outcome !== 'kept' && e.outcome !== 'reverted') continue;
      byKey.set(e.param_key, {
        param_key: e.param_key,
        outcome: e.outcome,
        marked_at: typeof e.marked_at === 'string' ? e.marked_at : new Date().toISOString(),
      });
    }
  }
  if (outcome === null) {
    byKey.delete(paramKey);
  } else {
    byKey.set(paramKey, {
      param_key: paramKey,
      outcome,
      marked_at: new Date().toISOString(),
    });
  }
  const results = Array.from(byKey.values());

  const { error: updateErr } = await supabaseAdmin
    .schema('pitboss')
    .from('setup_recommendations')
    .update({ test_plan_results: results.length > 0 ? results : null })
    .eq('id', recommendationId);

  if (updateErr) {
    return NextResponse.json(
      { error: `Failed to save test plan result: ${updateErr.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { test_plan_results: results.length > 0 ? results : null },
    { status: 200 }
  );
}
