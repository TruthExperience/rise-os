import { NextRequest, NextResponse } from "next/server";
import {
  nearestSetup,
  nextFeedbackHint,
  setupToBiasKeyed,
  neutralAnchorBias,
  startingSetupForLean,
  startingSetupForDriver,
  wetStartingSetup,
  averageSetupValues,
  combinePriorFeedback,
  brokenFeedbackFor,
  TrackDownforceLean,
  FM_BIAS_ORDER,
  FM_SETUP_PARAM_ORDER,
  FM_MAX_DRIVER_SLOTS,
  MAX_SETUP_CANDIDATES,
  FmSetupParamKey,
  FmBiasKey,
  FmFeedbackValue,
  FmFeedbackByBias,
} from "@/lib/pitboss/fm-setup-engine";
import { referenceStartingSetup } from "@/lib/pitboss/fm-setup-reference-data";
import {
  fetchFmCircuitSlug,
  fetchFmParamRanges,
  fetchOrCreateFmSetupSession,
  updateFmSetupSession,
  logFmFeedback,
  fetchFmSetupMemory,
  fetchFmWetSetupMemory,
  fetchFmCircuitLean,
  fetchFmSimilarCircuits,
  fetchFmSimilarOptimalSetups,
  fetchFmSimilarSessionFeedback,
  seedFmSetupMemory,
  upsertFmSetupMemory,
  resetFmSetupSessionFeedback,
} from "@/lib/pitboss/fm-setup-engine-data";
import { getAuthedDriver } from "@/lib/getSupabaseUserId";

interface CalculateRequestBody {
  circuit_id: string;
  conditions: "dry" | "wet";
  // 1-2 = main race drivers, 3-12 = up to ten affiliates.
  driver_slot: number;
  driver_slot_name?: string | null;
  // The setup the driver just tried in-game, if this call is reporting new
  // feedback on it. Omit to just re-run the search against existing
  // feedback (e.g. re-fetching candidates after a session was already
  // populated elsewhere).
  current_values?: Record<FmSetupParamKey, number>;
  // One feedback point per bias category being reported this call. Only
  // include the categories the driver actually gave feedback on.
  new_feedback?: Partial<Record<FmBiasKey, FmFeedbackValue>>;
  // Number of ranked candidates to return, capped at MAX_SETUP_CANDIDATES.
  // Defaults to 10 for normal UI calls; stewards/debug views can request up
  // to the full 99 already computed by the search.
  candidate_limit?: number;
  // When set to "reset", clears this session's feedback history and
  // iteration count (current_values is left untouched) instead of running
  // a calculation. All other optional fields above are ignored when this
  // is set. Requires circuit_id, conditions, and driver_slot to resolve
  // which session to clear, same as a normal calculate call.
  action?: "reset";
}

export async function POST(req: NextRequest) {
  let body: CalculateRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    circuit_id,
    conditions,
    driver_slot,
    driver_slot_name = null,
    current_values,
    new_feedback,
    candidate_limit,
    action,
  } = body;

  if (!circuit_id || !conditions || !driver_slot) {
    return NextResponse.json(
      { error: "circuit_id, conditions, and driver_slot are required" },
      { status: 400 },
    );
  }
  if (
    typeof driver_slot !== "number" ||
    !Number.isInteger(driver_slot) ||
    driver_slot < 1 ||
    driver_slot > FM_MAX_DRIVER_SLOTS
  ) {
    return NextResponse.json(
      { error: `driver_slot must be an integer from 1 to ${FM_MAX_DRIVER_SLOTS}` },
      { status: 400 },
    );
  }
  if (conditions !== "dry" && conditions !== "wet") {
    return NextResponse.json({ error: "conditions must be 'dry' or 'wet'" }, { status: 400 });
  }

  const limit = Math.min(Math.max(Number(candidate_limit) || 10, 1), MAX_SETUP_CANDIDATES);

  // Identity comes from the Supabase Auth session cookie server-side — see
  // getAuthedDriver's own doc comment for why this replaced the old
  // client-supplied discord_id + next-auth session pattern, which stopped
  // working entirely once the app's real login flow (src/app/login/page.tsx)
  // moved to Supabase Auth and left next-auth's session permanently empty.
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json(
      { error: "Could not resolve driver identity — no authenticated Supabase session found" },
      { status: 401 },
    );
  }
  const driver_id = driver.id;

  let ranges, session;
  try {
    [ranges, session] = await Promise.all([
      fetchFmParamRanges(),
      fetchOrCreateFmSetupSession({
        driverId: driver_id,
        circuitId: circuit_id,
        conditions,
        driverSlot: driver_slot,
        driverSlotName: driver_slot_name,
      }),
    ]);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load fm setup engine inputs" },
      { status: 500 },
    );
  }

  if (ranges.length !== FM_SETUP_PARAM_ORDER.length) {
    return NextResponse.json(
      { error: "fm_setup_params is missing rows — expected all 5 setup params to be configured" },
      { status: 422 },
    );
  }

  // Reset short-circuits everything below: no feedback processing, no
  // solver run, no memory-bank write. Just clears this session's feedback
  // history and iteration count and hands back the cleared state so the
  // frontend can update its history panel / iteration badge immediately.
  // current_values (the driver's slider position) is deliberately left
  // untouched — see resetFmSetupSessionFeedback's doc comment.
  if (action === "reset") {
    try {
      const cleared = await resetFmSetupSessionFeedback(session.id);
      return NextResponse.json(
        {
          session_id: cleared.id,
          iteration_count: cleared.iteration_count,
          current_feedback: cleared.current_feedback,
          current_values: cleared.current_values,
        },
        { status: 200 },
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Failed to reset fm setup feedback" },
        { status: 500 },
      );
    }
  }

  let currentFeedback = session.current_feedback;
  let currentValues = session.current_values;
  let iterationCount = session.iteration_count;
  const loggedPoints: { bias: FmBiasKey; value: number; feedback: FmFeedbackValue }[] = [];

  // If the driver reported new feedback this call, append it to the
  // session's growing history (never collapse/overwrite past points) and
  // update the tracked current setup.
  if (current_values && new_feedback && Object.keys(new_feedback).length > 0) {
    const bias = setupToBiasKeyed(current_values, ranges);
    currentFeedback = { ...currentFeedback };
    for (const key of FM_BIAS_ORDER) {
      currentFeedback[key] = [...(currentFeedback[key] ?? [])];
    }

    for (const [biasKey, feedbackValue] of Object.entries(new_feedback) as [
      FmBiasKey,
      FmFeedbackValue,
    ][]) {
      const point = { value: bias[biasKey], feedback: feedbackValue };
      currentFeedback[biasKey].push(point);
      loggedPoints.push({ bias: biasKey, ...point });
    }

    currentValues = current_values;
    iterationCount += 1;
  }

  // Anchor the search's tie-breaking distance against: the driver's own
  // current setup if they have one this session, otherwise the best
  // community-converged setup on record for this circuit + conditions, and
  // failing that the circuit's downforce-lean starting preset (seeded into
  // the memory bank so it is shared and visible). neutralAnchorBias() is now
  // only the last resort for a circuit whose lean lookup failed — it is the
  // same at every track, which is exactly what the lean preset replaces.
  let anchorBias: number[];
  // Raw anchor setup in slider order, so the search can prefer the answer
  // that moves the fewest slider steps away from it when rule breaks tie.
  let anchorSetup: number[] | null = null;
  // Plain note shown to the driver when this call built a wet starting preset
  // because the circuit has no wet memory yet. Null on the dry path.
  let startNote: string | null = null;
  // Plain note shown when this lane's starting setup was tuned to a known
  // driver preference (Sergio Perez, Valtteri Bottas, etc.).
  let driverPreferenceNote: string | null = null;
  // True when the starting point is a saved setup (the lane's current setup
  // or a marked optimal setup), not a seed or a reference setup.
  let savedSetup = false;
  // Plain note shown when similar-track optimal setups or past ratings guided
  // this starting setup.
  let similarTrackNote: string | null = null;

  const hasCurrentSetup = Object.keys(currentValues).length === FM_SETUP_PARAM_ORDER.length;
  const localRatesBias = (key: FmBiasKey) =>
    (currentFeedback[key] ?? []).some((point) => point.feedback !== "unknown");
  const hasFeedback = FM_BIAS_ORDER.some(localRatesBias);
  const needsPriorFeedback = FM_BIAS_ORDER.some((key) => !localRatesBias(key));
  const driverNameForMatch = driver_slot_name ?? session.driver_slot_name ?? null;

  // Similar tracks share the current circuit's downforce lean. Past ratings and
  // driver-confirmed optimal setups from those tracks warm up a fresh session.
  let circuitLean: TrackDownforceLean = "medium";
  let circuitSlug: string | null = null;
  let similarCircuits: { id: string; name: string }[] = [];
  if (!hasCurrentSetup || needsPriorFeedback) {
    try {
      const similar = await fetchFmSimilarCircuits(circuit_id);
      circuitLean = similar.lean;
      similarCircuits = similar.circuits;
    } catch (err) {
      console.error("[fm/setups/calculate] similar circuit lookup failed", err);
      if (!hasCurrentSetup) {
        try {
          circuitLean = await fetchFmCircuitLean(circuit_id);
        } catch (leanErr) {
          console.error("[fm/setups/calculate] fm circuit lean lookup failed", leanErr);
        }
      }
    }
  }
  if (!hasCurrentSetup && conditions === "dry") {
    try {
      circuitSlug = await fetchFmCircuitSlug(circuit_id);
    } catch (err) {
      console.error("[fm/setups/calculate] fm circuit slug lookup failed", err);
    }
  }
  let referenceSetup: Record<FmSetupParamKey, number> | null = null;
  const similarNameById = new Map(similarCircuits.map((c) => [c.id, c.name]));

  const similarOptimalSetups =
    !hasCurrentSetup && similarCircuits.length > 0
      ? await fetchFmSimilarOptimalSetups({
          circuitIds: similarCircuits.map((c) => c.id),
          conditions,
        }).catch((err) => {
          console.error("[fm/setups/calculate] similar optimal setup lookup failed", err);
          return [] as { circuit_id: string; setup_values: Record<FmSetupParamKey, number> }[];
        })
      : [];

  let priorFeedbackRows: { circuit_id: string; current_feedback: FmFeedbackByBias }[] = [];
  if (needsPriorFeedback && similarCircuits.length > 0) {
    try {
      priorFeedbackRows = await fetchFmSimilarSessionFeedback({
        driverId: driver_id,
        circuitIds: similarCircuits.map((c) => c.id),
        conditions,
        driverSlot: driver_slot,
        driverName: driverNameForMatch,
      });
    } catch (err) {
      console.error("[fm/setups/calculate] similar session feedback lookup failed", err);
    }
  }

  if (hasCurrentSetup) {
    anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(currentValues, ranges)[k]);
    anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => currentValues[key]);
    savedSetup = true;
  } else {
    let memory;
    try {
      memory = await fetchFmSetupMemory(circuit_id, conditions);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Failed to load fm setup memory" },
        { status: 500 },
      );
    }

    const similarAverage =
      similarOptimalSetups.length > 0
        ? averageSetupValues(
            ranges,
            similarOptimalSetups.map((row) => row.setup_values),
          )
        : null;

    const trackReference = referenceStartingSetup({
      slug: circuitSlug,
      ranges,
      driverName: driverNameForMatch,
      conditions,
    });
    referenceSetup = trackReference;

    if (memory && memory.verified) {
      // A driver-confirmed setup at this exact track outranks similar tracks.
      // It also skips the driver preference shift below: a marked optimal
      // setup is never replaced or moved.
      anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(memory.setup_values, ranges)[k]);
      anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => memory.setup_values[key]);
      savedSetup = true;
    } else if (trackReference) {
      // A player reference setup for this track outranks an unverified seed
      // and similar-track averages. Stored as an unverified seed so a real
      // convergence or a driver-confirmed setup replaces it.
      anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(trackReference, ranges)[k]);
      anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => trackReference[key]);
      // The driver preference shift was already applied inside
      // referenceStartingSetup, so it is not applied again below.
      referenceSetup = trackReference;
      if (!memory) {
        try {
          await seedFmSetupMemory({ circuitId: circuit_id, conditions, setupValues: trackReference });
        } catch (err) {
          console.error("[fm/setups/calculate] fm setup memory seed failed", err);
        }
      }
    } else if (similarAverage) {
      // A verified setup at a similar track outranks an unverified seed.
      anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(similarAverage, ranges)[k]);
      anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => similarAverage[key]);
      const names = Array.from(
        new Set(
          similarOptimalSetups
            .map((row) => similarNameById.get(row.circuit_id))
            .filter((name): name is string => !!name),
        ),
      );
      similarTrackNote = `Start built from ${similarOptimalSetups.length} optimal setup${
        similarOptimalSetups.length === 1 ? "" : "s"
      } at similar track${similarOptimalSetups.length === 1 ? "" : "s"}${
        names.length > 0 ? ` (${names.join(", ")})` : ""
      }.`;
      if (!memory) {
        try {
          await seedFmSetupMemory({ circuitId: circuit_id, conditions, setupValues: similarAverage });
        } catch (err) {
          console.error("[fm/setups/calculate] fm setup memory seed failed", err);
        }
      }
    } else if (memory) {
      anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(memory.setup_values, ranges)[k]);
      anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => memory.setup_values[key]);
    } else {
      // A brand-new circuit with no similar optimal setup: derive its starting
      // preset from downforce_lean (fm_circuits), then seed that preset into
      // the memory bank for later drivers.
      let seed: Record<FmSetupParamKey, number> | null = null;
      try {
        if (conditions === "wet") {
          // Wet start: average the wet setups converged at other circuits if
          // any exist, else the fixed rain-safe wet preset. Dry keeps the
          // downforce-lean start exactly as before.
          let wetMemory: Record<FmSetupParamKey, number>[] | null = null;
          try {
            wetMemory = await fetchFmWetSetupMemory();
          } catch (err) {
            // Non-fatal — falls through to the fixed wet preset.
            console.error("[fm/setups/calculate] wet setup memory lookup failed", err);
          }
          const wet = wetStartingSetup(ranges, circuitLean, wetMemory);
          seed = wet.setup;
          startNote =
            wet.source === "wet_memory"
              ? "Wet start: built from wet setups already found at other tracks. No wet setup exists for this track yet."
              : "Wet start: rain-safe preset (more front and rear wing, softer anti-roll bar, less tyre camber and toe-out). No wet setup exists for this track yet.";
        } else {
          seed = startingSetupForLean(ranges, circuitLean);
        }
      } catch (err) {
        console.error("[fm/setups/calculate] fm circuit lean lookup failed", err);
      }

      if (seed) {
        anchorBias = FM_BIAS_ORDER.map((k) => setupToBiasKeyed(seed!, ranges)[k]);
        anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => seed![key]);
        try {
          await seedFmSetupMemory({ circuitId: circuit_id, conditions, setupValues: seed });
        } catch (err) {
          // Non-fatal — the driver still gets their result this call.
          console.error("[fm/setups/calculate] fm setup memory seed failed", err);
        }
      } else {
        anchorBias = neutralAnchorBias();
      }
    }
  }

  // Starting point for a lane with no ratings yet: move the base anchor
  // slightly toward a known driver's preferred balance, at every track.
  // An earlier saved setup (for example after Reset Feedback or Mark as
  // Optimal) is still tuned, so the preference shows until the driver gives
  // their first rating. Skipped once ratings exist, so tie-breaking stays
  // close to what they actually ran.
  if (
    !hasFeedback &&
    !referenceSetup &&
    !savedSetup &&
    anchorSetup &&
    anchorSetup.length === FM_SETUP_PARAM_ORDER.length
  ) {
    const baseSetup = Object.fromEntries(
      FM_SETUP_PARAM_ORDER.map((key, i) => [key, anchorSetup![i]]),
    ) as Record<FmSetupParamKey, number>;
    const preferred = startingSetupForDriver({
      ranges,
      baseSetup,
      driverName: driver_slot_name ?? session.driver_slot_name,
      conditions,
    });
    if (preferred.preference) {
      const preferredBias = setupToBiasKeyed(preferred.setup, ranges);
      anchorSetup = FM_SETUP_PARAM_ORDER.map((key) => preferred.setup[key]);
      anchorBias = FM_BIAS_ORDER.map((key) => preferredBias[key]);
      driverPreferenceNote = `Start tuned for ${preferred.preference.name}: ${preferred.preference.summary}.`;
    }
  }

  const solverFeedback =
    priorFeedbackRows.length > 0
      ? combinePriorFeedback(
          currentFeedback,
          priorFeedbackRows.map((row) => row.current_feedback),
        )
      : currentFeedback;
  let priorPointsUsed = 0;
  for (const key of FM_BIAS_ORDER) {
    if (localRatesBias(key)) continue;
    priorPointsUsed +=
      (solverFeedback[key]?.length ?? 0) - (currentFeedback[key]?.length ?? 0);
  }
  if (priorPointsUsed > 0) {
    const priorTracks = Array.from(
      new Set(
        priorFeedbackRows
          .map((row) => similarNameById.get(row.circuit_id))
          .filter((name): name is string => !!name),
      ),
    );
    const feedbackNote = `Past ratings from similar track${
      priorTracks.length === 1 ? "" : "s"
    }${priorTracks.length > 0 ? ` (${priorTracks.join(", ")})` : ""} guide categories you have not rated yet at this track.`;
    similarTrackNote = [similarTrackNote, feedbackNote].filter(Boolean).join(" ");
  }

  const result = nearestSetup({
    ranges,
    feedbackByBias: solverFeedback,
    anchorBias,
    anchorSetup,
  });

  // Only report conflicts with this session's own ratings, not transferred
  // points from similar tracks.
  const reportedBrokenFeedback = result.best
    ? brokenFeedbackFor(
        FM_BIAS_ORDER.map(
          (key) =>
            setupToBiasKeyed(
              Object.fromEntries(
                FM_SETUP_PARAM_ORDER.map((param, i) => [param, result.best![i]]),
              ) as Record<FmSetupParamKey, number>,
              ranges,
            )[key],
        ),
        currentFeedback,
      )
    : result.brokenFeedback;

  try {
    const updated = await updateFmSetupSession(session.id, {
      current_values: currentValues,
      current_feedback: currentFeedback,
      iteration_count: iterationCount,
    });

    if (loggedPoints.length > 0) {
      // FIX: this used to pass `loggedPoints` (an array of
      // {bias, value, feedback} objects) straight through as `feedback`.
      // The frontend's history panel does
      // `Object.entries(it.feedback ?? {}).map(([bias, fb]) => ...)`,
      // which on an array yields index keys ("0", "1", ...) with `fb` being
      // the *entire* {bias, value, feedback} object — hence
      // `String(fb)` rendering as "[object Object]" in the UI. Reshaping
      // into a bias-keyed object here (e.g. {oversteer: 'good', braking:
      // 'bad'}) matches what the frontend's HistoryIteration type and
      // render code actually expect.
      const feedbackByBias = Object.fromEntries(
        loggedPoints.map((p) => [p.bias, p.feedback]),
      ) as Partial<Record<FmBiasKey, FmFeedbackValue>>;

      await logFmFeedback({
        sessionId: session.id,
        iterationNumber: iterationCount,
        feedback: feedbackByBias,
        appliedDeltas: {
          lowestRuleBreak: result.lowestRuleBreak,
          possibleSetups: result.possibleSetups,
          bestSetup: result.best,
          brokenFeedback: reportedBrokenFeedback.length,
        },
      });
    }

    // Record this converged setup as the new memory-bank best for this
    // circuit + conditions. Only when feedback was actually given this call:
    // with an empty feedback history every candidate ties at 0 rule-breaks and
    // result.best is just whichever setup sits closest to the anchor, so
    // writing it would (a) stamp the anchor back into memory and (b) at 0
    // rule-breaks make the row permanently un-replaceable, since
    // upsertFmSetupMemory only overwrites strictly better entries.
    if (result.best && loggedPoints.length > 0) {
      try {
        await upsertFmSetupMemory({
          circuitId: circuit_id,
          conditions,
          setupValues: Object.fromEntries(
            FM_SETUP_PARAM_ORDER.map((key, i) => [key, result.best![i]]),
          ) as Record<FmSetupParamKey, number>,
          lowestRuleBreak: result.lowestRuleBreak,
          possibleSetups: result.possibleSetups,
        });
      } catch (err) {
        // Non-fatal — don't fail the whole calculation if the memory bank
        // write fails, the driver still gets their result this call.
        console.error("[fm/setups/calculate] fm setup memory upsert failed", err);
      }
    }

    return NextResponse.json(
      {
        session_id: session.id,
        iteration_count: updated.iteration_count,
        lowest_rule_break: result.lowestRuleBreak,
        possible_setups: result.possibleSetups,
        best_setup: result.best
          ? Object.fromEntries(FM_SETUP_PARAM_ORDER.map((key, i) => [key, result.best![i]]))
          : null,
        candidates: result.candidates.slice(0, limit).map((c) => ({
          setup: Object.fromEntries(FM_SETUP_PARAM_ORDER.map((key, i) => [key, c.setup[i]])),
          diff: c.diff,
        })),
        // Recorded feedback points the best setup still violates (empty when
        // it satisfies every rating). Names the old ratings to review/reset.
        broken_feedback: reportedBrokenFeedback,
        // Bias whose next rating narrows the search most (null when pinned).
        next_feedback: nextFeedbackHint(solverFeedback),
        // Plain note when a wet starting preset was built for this call.
        start_note: startNote,
        // Plain note when the starting setup used a known driver preference.
        driver_preference_note: driverPreferenceNote,
        // Plain note when similar-track optimal setups or past ratings were used.
        similar_track_note: similarTrackNote,
        current_feedback: currentFeedback,
      },
      { status: 200 },
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to persist fm setup session" },
      { status: 500 },
    );
  }
}
