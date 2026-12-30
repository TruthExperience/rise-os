/**
 * PitBoss race engineer — lap-by-lap strategy calls for a recorded session.
 *
 * Pure functions, no DB or framework imports: turn a TelemetrySession (laps +
 * per-frame data) into a timeline of radio-style calls a driver can follow
 * lap by lap, plus the stints they add up to.
 *
 * What it watches, from the data the dashboard already loads:
 *   - pace:      lap time vs the best clean lap so far
 *   - fuel:      kg burned per lap, and how many laps the tank still holds
 *   - tyres:     wear % added per lap, and laps left before the tyre is spent
 *   - stops:     a compound change between laps marks a pit stop and new stint
 *
 * Later, live lap events from the forwarder can feed buildRaceEngineer() with
 * the same EngineerLap shape (fuel and wear per lap will be null there until
 * the live path carries frame data).
 */
import { cornerAvg, type TelemetrySession } from "@/lib/telemetry-types";

export type EngineerCallLevel = "info" | "advice" | "action";

/** "data" = lap-data reader note; "strategy" = pit loss, undercut, cover or traffic note. */
export type EngineerCallKind = "data" | "strategy";

export interface EngineerCall {
  lapNum: number;
  level: EngineerCallLevel;
  text: string;
  /** Present on lap-data reader notes and strategy notes; plain calls leave this undefined. */
  kind?: EngineerCallKind;
}

/** One lap as the engineer sees it. Fuel and wear are null when frames are missing. */
export interface EngineerLap {
  lapNum: number;
  lapTime: number; // seconds
  valid: boolean;
  compound: string | null;
  fuelEndKg: number | null; // fuel in the tank at the last frame
  fuelUsedKg: number | null; // burned over the lap
  wearPct: number | null; // average tyre wear (0-100) at the last frame
  wearAddedPct: number | null; // average wear added over the lap
  /** Sector times in seconds when the lap carries them (uploaded laps). */
  sector1?: number | null;
  sector2?: number | null;
  sector3?: number | null;
  /**
   * Optional rival data for undercut, cover and traffic calls. Recorded
   * sessions do not carry it today; live laps can fill it in.
   */
  gapAheadS?: number | null;
  gapBehindS?: number | null;
  /** Positive when the car ahead was this many seconds slower on its last lap. */
  carAheadLastLapDeltaS?: number | null;
  carAheadName?: string | null;
  carBehindName?: string | null;
  /** Average tyre wear (% wear, same scale as wearPct) of the car ahead and behind. */
  rivalAheadWearPct?: number | null;
  rivalBehindWearPct?: number | null;
}

export interface EngineerStint {
  startLap: number;
  endLap: number;
  compound: string | null;
}

export interface RaceEngineerPlan {
  calls: EngineerCall[];
  stints: EngineerStint[];
  bestLap: number | null;
  bestLapNum: number | null;
  /** Valid timed laps that are not the first lap of a stint (out laps excluded). */
  cleanLaps: number;
  /** Mean time of the clean laps, seconds. Null when there are none. */
  averageLap: number | null;
  /** Standard deviation of the clean lap times, seconds. Null with fewer than 2 clean laps. */
  consistency: number | null;
  /** Pit stops found in the session (compound changes between laps). */
  pitStops: number;
  /** Last recorded lap number, null for an empty session. */
  lastLapNum: number | null;
  /** Total race laps set by the driver, null when not given. */
  raceLaps: number | null;
  /** Laps in the tank at the last recorded lap, by recent fuel use. Null when unknown. */
  fuelLaps: number | null;
  /** Laps left on the current tyres at the last recorded lap, by recent wear. Null when unknown. */
  tyreLapsLeft: number | null;
  /** Theoretical best lap: fastest valid time in each sector, added together. Null when sector times are missing. */
  theoreticalBestLap: number | null;
  /** Fastest valid sector times used for the theoretical best lap. Null when unavailable. */
  bestSectorTimes: { sector1: number; sector2: number; sector3: number } | null;
  /** Pit-lane time loss used for the stop cost, seconds per stop. */
  pitLossSeconds: number;
  /** Pit-lane time lost over the stops in this session, seconds. Null with no stops. */
  pitStopCostSeconds: number | null;
  /** True when a stop plan was made but the laps had no rival gap or tyre data for undercut and cover calls. */
  rivalDataMissing: boolean;
}

export interface RaceEngineerOptions {
  /** Total race laps when known (for example 57 in a 57-lap race), to compare tyre life and fuel with the finish. */
  totalRaceLaps?: number | null;
  /** Pit-lane time loss in seconds per stop. Defaults to 22.0. */
  pitLossSeconds?: number | null;
}

// ─── Tuning thresholds ───────────────────────────────────────────────────────

/** Wear % at which a tyre is treated as spent. */
const TYRE_LIMIT_PCT = 100;
const STEADY_DELTA_S = 0.3;
const SLOW_DELTA_S = 1.0;
const FUEL_SAVE_LAPS = 1.5; // below this many laps in the tank: advice
const FUEL_CRITICAL_LAPS = 0.8; // below this: action
const TYRE_PLAN_LAPS = 4; // call a stop plan when the set has this many laps left
const TYRE_BOX_LAPS = 1.5; // box now when the set has this many laps left
const TYRE_WORN_PCT = 95; // or when wear is already this high
const SAMPLE_WINDOW = 3; // laps averaged for fuel per lap and wear per lap
/** Default time lost in the pit lane for a stop, seconds. A common F1 estimate. */
export const DEFAULT_PIT_LOSS_S = 22;
/** Rival tyre wear must be this much higher (% wear) before an undercut or cover call. */
const RIVAL_WEAR_MARGIN_PCT = 5;
/** Car ahead must be at least this slow per lap for a traffic call. */
const TRAFFIC_SLOW_S = 0.5;
/** Only call traffic when the gap closes within this many laps. */
const TRAFFIC_CATCH_LAPS = 3;
/** Car behind within this gap gets a defend call. */
const TRAFFIC_CLOSE_S = 1.0;

// ─── Formatting ──────────────────────────────────────────────────────────────

function fmtLapTime(t: number): string {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function normCompound(c: string | null): string | null {
  const s = (c ?? "").trim().toLowerCase();
  return s || null;
}

function displayCompound(c: string | null): string {
  const raw = (c ?? "").trim();
  if (!raw) return "unknown tyres";
  const key = raw.toLowerCase();
  if (key === "f2soft") return "F2 soft";
  if (key === "f2medium") return "F2 medium";
  if (key === "f2hard") return "F2 hard";
  if (key === "f2supersoft") return "F2 super soft";
  if (key === "f2wet") return "F2 wet";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function average(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

// ─── Session -> engineer laps ────────────────────────────────────────────────

export function engineerLapsFromSession(session: TelemetrySession): EngineerLap[] {
  const ordered = [...session.laps].sort((a, b) => a.lapNum - b.lapNum);
  let prevFuelEnd: number | null = null;
  let prevLapNum: number | null = null;

  return ordered.map((lap) => {
    const frames = lap.frames;
    let fuelEndKg: number | null = null;
    let fuelUsedKg: number | null = null;
    let wearPct: number | null = null;
    let wearAddedPct: number | null = null;

    if (frames.length > 0) {
      const first = frames[0];
      const last = frames[frames.length - 1];

      const end = Number(last.fuel);
      if (Number.isFinite(end) && end > 0) fuelEndKg = end;

      const used = Number(first.fuel) - Number(last.fuel);
      if (Number.isFinite(used) && used > 0.01) fuelUsedKg = used;

      if (last.tyreWear) {
        const endWear = cornerAvg(last.tyreWear);
        if (Number.isFinite(endWear) && endWear > 0) wearPct = endWear;
        const startWear = first.tyreWear ? cornerAvg(first.tyreWear) : null;
        if (startWear != null) {
          const added = endWear - startWear;
          if (Number.isFinite(added) && added > 0.001) wearAddedPct = added;
        }
      }
    } else if (lap.fuelRemainingKg != null && Number.isFinite(lap.fuelRemainingKg)) {
      // Live UDP lap: fuel remaining comes from the lap summary. Fuel used is
      // the drop from the previous consecutive lap when both values exist.
      if (lap.fuelRemainingKg > 0) fuelEndKg = lap.fuelRemainingKg;
      if (
        prevFuelEnd != null &&
        prevLapNum != null &&
        prevLapNum === lap.lapNum - 1 &&
        lap.fuelRemainingKg > 0
      ) {
        const used = prevFuelEnd - lap.fuelRemainingKg;
        if (Number.isFinite(used) && used > 0.01) fuelUsedKg = used;
      }
    }

    prevFuelEnd = fuelEndKg;
    prevLapNum = lap.lapNum;

    return {
      lapNum: lap.lapNum,
      lapTime: lap.lapTime,
      valid: lap.lapValid,
      compound: lap.tyres ?? null,
      fuelEndKg,
      fuelUsedKg,
      wearPct,
      wearAddedPct,
      sector1: lap.sector1 > 0 ? lap.sector1 : null,
      sector2: lap.sector2 > 0 ? lap.sector2 : null,
      sector3: lap.sector3 > 0 ? lap.sector3 : null,
    };
  });
}

// ─── Engineer ────────────────────────────────────────────────────────────────

export function buildRaceEngineer(laps: EngineerLap[], options: RaceEngineerOptions = {}): RaceEngineerPlan {
  const calls: EngineerCall[] = [];
  const stints: EngineerStint[] = [];
  const raceLaps =
    typeof options.totalRaceLaps === "number" && Number.isFinite(options.totalRaceLaps) && options.totalRaceLaps > 0
      ? Math.floor(options.totalRaceLaps)
      : null;
  const pitLossSeconds =
    typeof options.pitLossSeconds === "number" && Number.isFinite(options.pitLossSeconds) && options.pitLossSeconds > 0
      ? options.pitLossSeconds
      : DEFAULT_PIT_LOSS_S;

  let bestLap: number | null = null;
  let bestLapNum: number | null = null;
  let lastFuelLaps: number | null = null;
  let lastTyreLapsLeft: number | null = null;

  const ordered = [...laps].sort((a, b) => a.lapNum - b.lapNum);
  if (ordered.length === 0) {
    return {
      calls,
      stints,
      bestLap,
      bestLapNum,
      cleanLaps: 0,
      averageLap: null,
      consistency: null,
      pitStops: 0,
      lastLapNum: null,
      raceLaps,
      fuelLaps: null,
      tyreLapsLeft: null,
      theoreticalBestLap: null,
      bestSectorTimes: null,
      pitLossSeconds,
      pitStopCostSeconds: null,
      rivalDataMissing: false,
    };
  }

  let stintStartLap = ordered[0].lapNum;
  let stintCompound: string | null = ordered[0].compound;
  let planWarned = false;
  let boxWarned = false;
  let degCalled = false;
  let fuelRangeWarned = false;
  let fuelCoversCalled = false;
  let tyreRangeWarned = false;
  let tyreCoversCalled = false;
  let rivalDataMissing = false;
  let rivalNoteDone = false;
  let trafficAheadWarned = false;
  let trafficBehindWarned = false;
  const fuelSamples: number[] = [];
  const wearSamples: number[] = [];

  const say = (lapNum: number, level: EngineerCallLevel, text: string, kind?: EngineerCallKind) => {
    calls.push(kind ? { lapNum, level, text, kind } : { lapNum, level, text });
  };

  for (let i = 0; i < ordered.length; i++) {
    const lap = ordered[i];
    const prev = i > 0 ? ordered[i - 1] : null;
    const c = normCompound(lap.compound);
    const prevC = prev ? normCompound(prev.compound) : null;

    // A compound change between two laps is a pit stop and a fresh stint.
    let stoppedThisLap = false;
    if (prev && c && prevC && c !== prevC) {
      stoppedThisLap = true;
      stints.push({
        startLap: stintStartLap,
        endLap: prev.lapNum,
        compound: stintCompound,
      });
      stintStartLap = lap.lapNum;
      stintCompound = lap.compound;
      planWarned = false;
      boxWarned = false;
      degCalled = false;
      fuelRangeWarned = false;
      fuelCoversCalled = false;
      tyreRangeWarned = false;
      tyreCoversCalled = false;
      rivalNoteDone = false;
      trafficAheadWarned = false;
      trafficBehindWarned = false;
      wearSamples.length = 0;
      say(
        lap.lapNum,
        "advice",
        `Boxed: changed from ${displayCompound(prev.compound)} to ${displayCompound(lap.compound)}. New stint starts on lap ${lap.lapNum}.`
      );
    }

    // ── Pace ──
    if (lap.lapTime > 0) {
      if (!lap.valid) {
        say(
          lap.lapNum,
          "advice",
          `Lap ${lap.lapNum} is invalid at ${fmtLapTime(lap.lapTime)}. It will not count as a benchmark.`
            + (bestLapNum != null && bestLap != null
              ? ` Your fastest valid lap is still lap ${bestLapNum} at ${fmtLapTime(bestLap)}.`
              : "")
        );
      } else if (stoppedThisLap) {
        say(
          lap.lapNum,
          "info",
          `Out lap on ${displayCompound(lap.compound)}: ${fmtLapTime(lap.lapTime)}. This lap includes time in the pit lane; next lap is the first timed lap on this set.`
        );
      } else if (bestLap == null) {
        bestLap = lap.lapTime;
        bestLapNum = lap.lapNum;
        say(
          lap.lapNum,
          "info",
          `Lap ${lap.lapNum} baseline: ${fmtLapTime(lap.lapTime)} on ${displayCompound(lap.compound)}. Use this lap as your reference until you set a faster valid lap.`
        );
      } else if (lap.lapTime < bestLap - 0.0005) {
        const oldBest = bestLap;
        const oldBestNum = bestLapNum;
        const gain = oldBest - lap.lapTime;
        bestLap = lap.lapTime;
        bestLapNum = lap.lapNum;
        say(
          lap.lapNum,
          "info",
          `New fastest lap on lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}. It is ${gain.toFixed(3)}s faster than ${oldBestNum != null ? `lap ${oldBestNum} (${fmtLapTime(oldBest)})` : "your previous best"}.`
        );
      } else {
        const delta = lap.lapTime - bestLap;
        if (delta <= STEADY_DELTA_S) {
          say(
            lap.lapNum,
            "info",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${delta.toFixed(3)}s slower than your fastest lap (lap ${bestLapNum}, ${fmtLapTime(bestLap)}). Hold this pace.`
          );
        } else if (delta <= SLOW_DELTA_S) {
          say(
            lap.lapNum,
            "advice",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${delta.toFixed(3)}s slower than your fastest lap (lap ${bestLapNum}, ${fmtLapTime(bestLap)}). Find ${delta.toFixed(2)}s on the next lap. Repeat your lap ${bestLapNum} braking points and get back on throttle earlier.`
          );
        } else {
          say(
            lap.lapNum,
            "advice",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${delta.toFixed(3)}s slower than your fastest lap (lap ${bestLapNum}, ${fmtLapTime(bestLap)}). That is a large loss. Check for traffic or a mistake, and next lap copy your lap ${bestLapNum} braking points.`
          );
        }
      }
    }

    // ── Fuel ──
    if (lap.fuelUsedKg != null) {
      fuelSamples.push(lap.fuelUsedKg);
      if (fuelSamples.length > SAMPLE_WINDOW) fuelSamples.shift();
    }
    const fuelPerLap = average(fuelSamples);
    if (lap.fuelEndKg != null && fuelPerLap != null && fuelPerLap > 0.05) {
      const lapsInTank = lap.fuelEndKg / fuelPerLap;
      lastFuelLaps = lapsInTank;
      // When the race length is known, "laps remaining" means laps to the
      // finish; otherwise it is laps to the last recorded lap.
      const lapsRemaining =
        raceLaps != null
          ? Math.max(0, raceLaps - lap.lapNum)
          : Math.max(0, ordered[ordered.length - 1].lapNum - lap.lapNum);
      const targetFuelPerLap = lapsRemaining > 0 ? lap.fuelEndKg / lapsRemaining : null;
      const savePerLap = targetFuelPerLap != null ? Math.max(0, fuelPerLap - targetFuelPerLap) : null;
      if (lapsInTank < FUEL_CRITICAL_LAPS) {
        say(
          lap.lapNum,
          "action",
          `Fuel critical: ${lap.fuelEndKg.toFixed(2)} kg left, ${lapsInTank.toFixed(1)} laps at ${fuelPerLap.toFixed(2)} kg per lap.`
            + (lapsRemaining > 0 && savePerLap != null
              ? ` You still need ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"}. Lift and coast now and cut use to ${targetFuelPerLap!.toFixed(2)} kg per lap.`
              : " Lift and coast now.")
        );
      } else if (lapsInTank < FUEL_SAVE_LAPS) {
        say(
          lap.lapNum,
          "advice",
          `Fuel: ${lap.fuelEndKg.toFixed(2)} kg left, ${lapsInTank.toFixed(1)} laps at ${fuelPerLap.toFixed(2)} kg per lap.`
            + (lapsRemaining > 0 && savePerLap != null && savePerLap > 0.01
              ? ` You need ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"}. Save ${savePerLap.toFixed(2)} kg per lap by lifting earlier on the straights.`
              : " Save a little fuel on the next lap.")
        );
      } else if (raceLaps != null && lapsRemaining > 0) {
        // Race length set: say once per stint whether the tank reaches the finish.
        if (lapsInTank < lapsRemaining - 0.05) {
          if (!fuelRangeWarned) {
            fuelRangeWarned = true;
            const needPerLap = lap.fuelEndKg / lapsRemaining;
            say(
              lap.lapNum,
              lapsInTank < lapsRemaining - 1.5 ? "action" : "advice",
              `Fuel for the race: ${lap.fuelEndKg.toFixed(2)} kg left, enough for ${lapsInTank.toFixed(1)} laps at ${fuelPerLap.toFixed(2)} kg per lap, but ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"} remain in the ${raceLaps}-lap race. Save ${Math.max(0, fuelPerLap - needPerLap).toFixed(2)} kg per lap to reach the finish.`
            );
          }
        } else if (!fuelCoversCalled) {
          fuelCoversCalled = true;
          say(
            lap.lapNum,
            "info",
            `Fuel covers the finish: ${lapsInTank.toFixed(1)} laps in the tank at ${fuelPerLap.toFixed(2)} kg per lap, with ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"} to go.`
          );
        }
      }
    }

    // ── Tyres ──
    if (lap.wearAddedPct != null) {
      wearSamples.push(lap.wearAddedPct);
      if (wearSamples.length > SAMPLE_WINDOW) wearSamples.shift();
    }
    const wearPerLap = average(wearSamples);
    if (!stoppedThisLap && lap.wearPct != null && wearPerLap != null && wearPerLap > 0.01) {
      const lapsOnSet = Math.max(0, (TYRE_LIMIT_PCT - lap.wearPct) / wearPerLap);
      const left = Math.max(0, Math.ceil(lapsOnSet));
      lastTyreLapsLeft = left;
      if (!boxWarned && (lap.wearPct >= TYRE_WORN_PCT || lapsOnSet <= TYRE_BOX_LAPS)) {
        boxWarned = true;
        say(
          lap.lapNum,
          "action",
          `Tyres are ${Math.round(lap.wearPct)}% worn with about ${left} lap${left === 1 ? "" : "s"} left at ${wearPerLap.toFixed(2)}% wear per lap. Box this lap for fresh tyres.`
        );
      } else if (!boxWarned && !planWarned && lapsOnSet <= TYRE_PLAN_LAPS) {
        planWarned = true;
        say(
          lap.lapNum,
          "advice",
          `Tyres: ${Math.round(lap.wearPct)}% worn with about ${left} laps left at ${wearPerLap.toFixed(2)}% wear per lap. Plan to box within the next ${Math.max(1, left - 1)} lap${left - 1 === 1 ? "" : "s"}.`
        );
        // Stop cost and undercut / cover calls for this stop window.
        say(
          lap.lapNum,
          "info",
          `Pit loss: a stop costs about ${pitLossSeconds.toFixed(1)}s in the pit lane at your setting.`,
          "strategy"
        );
        const gapAhead = lap.gapAheadS != null && lap.gapAheadS >= 0 ? lap.gapAheadS : null;
        const gapBehind = lap.gapBehindS != null && lap.gapBehindS >= 0 ? lap.gapBehindS : null;
        const aheadWear = lap.rivalAheadWearPct ?? null;
        const behindWear = lap.rivalBehindWearPct ?? null;
        let rivalCall = false;
        if (
          gapAhead != null &&
          gapAhead <= pitLossSeconds &&
          aheadWear != null &&
          aheadWear > lap.wearPct + RIVAL_WEAR_MARGIN_PCT
        ) {
          rivalCall = true;
          say(
            lap.lapNum,
            "advice",
            `Undercut possible: the car ahead${lap.carAheadName ? ` (${lap.carAheadName})` : ""} is ${gapAhead.toFixed(1)}s up the road and its tyres are more worn. Box this lap and use fresh tyres to jump it.`
          );
        }
        if (
          gapBehind != null &&
          gapBehind <= pitLossSeconds &&
          behindWear != null &&
          behindWear > lap.wearPct + RIVAL_WEAR_MARGIN_PCT
        ) {
          rivalCall = true;
          say(
            lap.lapNum,
            "advice",
            `Cover: the car behind${lap.carBehindName ? ` (${lap.carBehindName})` : ""} is ${gapBehind.toFixed(1)}s back and its tyres are more worn. Stop in the next laps to stay ahead of its stop.`
          );
        }
        if (
          !rivalCall &&
          !rivalNoteDone &&
          (gapAhead == null || gapBehind == null || aheadWear == null || behindWear == null)
        ) {
          rivalNoteDone = true;
          rivalDataMissing = true;
          const what =
            gapAhead == null && gapBehind == null
              ? "gaps to the cars ahead and behind"
              : "rival tyre wear";
          say(
            lap.lapNum,
            "info",
            `Undercut and cover calls need ${what}, and this recording does not have it. The stop plan uses a pit loss of ${pitLossSeconds.toFixed(1)}s.`,
            "strategy"
          );
        }
      } else if (!boxWarned && !degCalled && wearSamples.length >= 2) {
        degCalled = true;
        const setLaps = Math.max(1, Math.round(TYRE_LIMIT_PCT / wearPerLap));
        say(
          lap.lapNum,
          "advice",
          `Tyre wear on ${displayCompound(lap.compound)}: ${wearPerLap.toFixed(2)}% per lap. This set has about ${left} laps left and should last about ${setLaps} laps in total.`
        );
      }
      // Race length set: say once per stint whether this set reaches the finish.
      const raceLapsLeft = raceLaps != null ? Math.max(0, raceLaps - lap.lapNum) : 0;
      if (!boxWarned && raceLaps != null && raceLapsLeft > 0) {
        if (lapsOnSet < raceLapsLeft - 0.5) {
          if (!tyreRangeWarned) {
            tyreRangeWarned = true;
            say(
              lap.lapNum,
              lapsOnSet < raceLapsLeft - 3 ? "action" : "advice",
              `Tyres vs race distance: ${Math.round(lap.wearPct)}% worn, about ${left} lap${left === 1 ? "" : "s"} left at ${wearPerLap.toFixed(2)}% per lap, with ${raceLapsLeft} lap${raceLapsLeft === 1 ? "" : "s"} still to run in the ${raceLaps}-lap race. Plan a stop or manage the wear.`
            );
          }
        } else if (!tyreCoversCalled) {
          tyreCoversCalled = true;
          say(
            lap.lapNum,
            "info",
            `Tyres can reach the finish on this set: about ${left} lap${left === 1 ? "" : "s"} left at ${wearPerLap.toFixed(2)}% per lap, with ${raceLapsLeft} lap${raceLapsLeft === 1 ? "" : "s"} to go.`
          );
        }
      }
    }

    // ── Traffic and gaps (only when the lap carries rival data) ──
    const gapAheadS = lap.gapAheadS != null && lap.gapAheadS >= 0 ? lap.gapAheadS : null;
    const gapBehindS = lap.gapBehindS != null && lap.gapBehindS >= 0 ? lap.gapBehindS : null;
    const aheadDelta = lap.carAheadLastLapDeltaS ?? null;
    if (gapAheadS != null && aheadDelta != null && aheadDelta >= TRAFFIC_SLOW_S && gapAheadS > 0.2) {
      const lapsToCatch = gapAheadS / aheadDelta;
      if (lapsToCatch <= TRAFFIC_CATCH_LAPS && !trafficAheadWarned) {
        trafficAheadWarned = true;
        const catchLaps = Math.max(1, Math.ceil(lapsToCatch));
        say(
          lap.lapNum,
          "advice",
          `Traffic: the car ahead${lap.carAheadName ? ` (${lap.carAheadName})` : ""} is ${aheadDelta.toFixed(1)}s slower per lap and ${gapAheadS.toFixed(1)}s up the road. You should catch it in about ${catchLaps} lap${catchLaps === 1 ? "" : "s"}.`
        );
      }
    } else if (gapAheadS == null || aheadDelta == null || aheadDelta < TRAFFIC_SLOW_S) {
      trafficAheadWarned = false;
    }
    if (gapBehindS != null && gapBehindS <= TRAFFIC_CLOSE_S) {
      if (!trafficBehindWarned) {
        trafficBehindWarned = true;
        say(
          lap.lapNum,
          "advice",
          `Car behind${lap.carBehindName ? ` (${lap.carBehindName})` : ""} is ${gapBehindS.toFixed(2)}s back. Defend the inside line on the next straight.`
        );
      }
    } else if (gapBehindS == null || gapBehindS > TRAFFIC_CLOSE_S + 0.5) {
      trafficBehindWarned = false;
    }
  }

  stints.push({
    startLap: stintStartLap,
    endLap: ordered[ordered.length - 1].lapNum,
    compound: stintCompound,
  });

  // Clean-lap pace: valid timed laps that are not the first lap of a stint
  // (out laps after a stop carry pit-lane time, and the first lap of the
  // session carries the standing start).
  const stintStartLaps = new Set(stints.map((s) => s.startLap));
  const cleanTimes = ordered
    .filter((l) => l.valid && l.lapTime > 0 && !stintStartLaps.has(l.lapNum))
    .map((l) => l.lapTime);
  const cleanLaps = cleanTimes.length;
  const averageLap = average(cleanTimes);
  const consistency =
    cleanLaps >= 2 && averageLap != null
      ? Math.sqrt(cleanTimes.reduce((sum, t) => sum + (t - averageLap) ** 2, 0) / cleanLaps)
      : null;
  const pitStops = Math.max(0, stints.length - 1);

  // Theoretical best lap: fastest valid time in each sector, added together.
  // Shows how much lap time is left in the driver's own best sectors.
  let bestS1: number | null = null;
  let bestS2: number | null = null;
  let bestS3: number | null = null;
  for (const l of ordered) {
    if (!l.valid) continue;
    const s1 = l.sector1 != null && l.sector1 > 0 ? l.sector1 : null;
    const s2 = l.sector2 != null && l.sector2 > 0 ? l.sector2 : null;
    const s3 = l.sector3 != null && l.sector3 > 0 ? l.sector3 : null;
    if (s1 != null && (bestS1 == null || s1 < bestS1)) bestS1 = s1;
    if (s2 != null && (bestS2 == null || s2 < bestS2)) bestS2 = s2;
    if (s3 != null && (bestS3 == null || s3 < bestS3)) bestS3 = s3;
  }
  const bestSectorTimes =
    bestS1 != null && bestS2 != null && bestS3 != null
      ? { sector1: bestS1, sector2: bestS2, sector3: bestS3 }
      : null;
  const theoreticalBestLap = bestSectorTimes
    ? bestSectorTimes.sector1 + bestSectorTimes.sector2 + bestSectorTimes.sector3
    : null;

  // Closing summary call on the last recorded lap: pace, consistency,
  // stops and stints in one radio line.
  const lastLapNum = ordered[ordered.length - 1].lapNum;
  const summary: string[] = [
    `${ordered.length} lap${ordered.length === 1 ? "" : "s"} recorded${raceLaps != null ? ` of ${raceLaps}` : ""}`,
  ];
  if (bestLap != null) {
    summary.push(`best lap ${bestLapNum != null ? `lap ${bestLapNum} ` : ""}${fmtLapTime(bestLap)}`);
  }
  if (averageLap != null && consistency != null) {
    summary.push(
      `average clean lap ${fmtLapTime(averageLap)} over ${cleanLaps} laps, consistency ±${consistency.toFixed(3)}s`
    );
  } else if (averageLap != null) {
    summary.push(`average clean lap ${fmtLapTime(averageLap)} (${cleanLaps} lap${cleanLaps === 1 ? "" : "s"})`);
  }
  if (theoreticalBestLap != null) {
    const gap = bestLap != null ? bestLap - theoreticalBestLap : null;
    summary.push(
      `theoretical best ${fmtLapTime(theoreticalBestLap)} from best sectors` +
        (gap != null && gap > 0.0005 ? ` (${gap.toFixed(3)}s faster than your best lap)` : "")
    );
  }
  summary.push(`${pitStops} pit stop${pitStops === 1 ? "" : "s"}`);
  if (pitStops > 0) {
    summary.push(
      `pit-lane time lost about ${(pitStops * pitLossSeconds).toFixed(1)}s at ${pitLossSeconds.toFixed(1)}s per stop`
    );
  }
  summary.push(
    `stints: ${stints
      .map((s) => `${displayCompound(s.compound)} laps ${s.startLap}${s.endLap !== s.startLap ? `–${s.endLap}` : ""}`)
      .join(", ")}`
  );
  say(lastLapNum, "info", `Session summary: ${summary.join("; ")}.`);

  return {
    calls,
    stints,
    bestLap,
    bestLapNum,
    cleanLaps,
    averageLap,
    consistency,
    pitStops,
    lastLapNum,
    raceLaps,
    fuelLaps: lastFuelLaps,
    tyreLapsLeft: lastTyreLapsLeft,
    theoreticalBestLap,
    bestSectorTimes,
    pitLossSeconds,
    pitStopCostSeconds: pitStops > 0 ? pitStops * pitLossSeconds : null,
    rivalDataMissing,
  };
}
