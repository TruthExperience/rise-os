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

export interface EngineerCall {
  lapNum: number;
  level: EngineerCallLevel;
  text: string;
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
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function average(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

// ─── Session -> engineer laps ────────────────────────────────────────────────

export function engineerLapsFromSession(session: TelemetrySession): EngineerLap[] {
  return [...session.laps]
    .sort((a, b) => a.lapNum - b.lapNum)
    .map((lap) => {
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
      }

      return {
        lapNum: lap.lapNum,
        lapTime: lap.lapTime,
        valid: lap.lapValid,
        compound: lap.tyres ?? null,
        fuelEndKg,
        fuelUsedKg,
        wearPct,
        wearAddedPct,
      };
    });
}

// ─── Engineer ────────────────────────────────────────────────────────────────

export function buildRaceEngineer(laps: EngineerLap[]): RaceEngineerPlan {
  const calls: EngineerCall[] = [];
  const stints: EngineerStint[] = [];

  let bestLap: number | null = null;
  let bestLapNum: number | null = null;

  const ordered = [...laps].sort((a, b) => a.lapNum - b.lapNum);
  if (ordered.length === 0) return { calls, stints, bestLap, bestLapNum };

  let stintStartLap = ordered[0].lapNum;
  let stintCompound: string | null = ordered[0].compound;
  let planWarned = false;
  let boxWarned = false;
  let degCalled = false;
  const fuelSamples: number[] = [];
  const wearSamples: number[] = [];

  const say = (lapNum: number, level: EngineerCallLevel, text: string) => {
    calls.push({ lapNum, level, text });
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
      wearSamples.length = 0;
      say(
        lap.lapNum,
        "advice",
        `Boxed: ${displayCompound(prev.compound)} to ${displayCompound(lap.compound)}. New stint from lap ${lap.lapNum}.`
      );
    }

    // ── Pace ──
    if (lap.lapTime > 0) {
      if (!lap.valid) {
        say(lap.lapNum, "advice", `Lap ${lap.lapNum} is invalid. It will not count as a benchmark.`);
      } else if (stoppedThisLap) {
        say(lap.lapNum, "info", `Out lap on ${displayCompound(lap.compound)}: ${fmtLapTime(lap.lapTime)}.`);
      } else if (bestLap == null) {
        bestLap = lap.lapTime;
        bestLapNum = lap.lapNum;
        say(lap.lapNum, "info", `Baseline set: ${fmtLapTime(lap.lapTime)} on ${displayCompound(lap.compound)}.`);
      } else if (lap.lapTime < bestLap - 0.0005) {
        const gain = bestLap - lap.lapTime;
        bestLap = lap.lapTime;
        bestLapNum = lap.lapNum;
        say(lap.lapNum, "info", `Purple: new best ${fmtLapTime(lap.lapTime)} (${gain.toFixed(3)}s faster).`);
      } else {
        const delta = lap.lapTime - bestLap;
        if (delta <= STEADY_DELTA_S) {
          say(
            lap.lapNum,
            "info",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, steady at +${delta.toFixed(1)}s off your best.`
          );
        } else if (delta <= SLOW_DELTA_S) {
          say(
            lap.lapNum,
            "advice",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${delta.toFixed(1)}s off your best. Watch the tyres.`
          );
        } else {
          say(
            lap.lapNum,
            "advice",
            `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${delta.toFixed(1)}s off your best. Traffic or a big drop-off, check the tyres.`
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
      if (lapsInTank < FUEL_CRITICAL_LAPS) {
        say(
          lap.lapNum,
          "action",
          `Fuel critical: ${lapsInTank.toFixed(1)} laps in hand at ${fuelPerLap.toFixed(2)} kg/lap. Lift and coast now.`
        );
      } else if (lapsInTank < FUEL_SAVE_LAPS) {
        say(
          lap.lapNum,
          "advice",
          `Fuel: ${lapsInTank.toFixed(1)} laps in hand at ${fuelPerLap.toFixed(2)} kg/lap. Save a little.`
        );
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
      if (!boxWarned && (lap.wearPct >= TYRE_WORN_PCT || lapsOnSet <= TYRE_BOX_LAPS)) {
        boxWarned = true;
        say(
          lap.lapNum,
          "action",
          `Tyres are at ${Math.round(lap.wearPct)}% with about ${left} lap${left === 1 ? "" : "s"} left on this set. Box this lap.`
        );
      } else if (!boxWarned && !planWarned && lapsOnSet <= TYRE_PLAN_LAPS) {
        planWarned = true;
        say(
          lap.lapNum,
          "advice",
          `Tyres: ${Math.round(lap.wearPct)}% wear, about ${left} laps left on this set. Start planning the stop.`
        );
      } else if (!boxWarned && !degCalled && wearSamples.length >= 2) {
        degCalled = true;
        const setLaps = Math.max(1, Math.round(TYRE_LIMIT_PCT / wearPerLap));
        say(
          lap.lapNum,
          "advice",
          `Tyre deg on ${displayCompound(lap.compound)}: ${wearPerLap.toFixed(2)}%/lap. This set should last about ${setLaps} laps in total.`
        );
      }
    }
  }

  stints.push({
    startLap: stintStartLap,
    endLap: ordered[ordered.length - 1].lapNum,
    compound: stintCompound,
  });

  return { calls, stints, bestLap, bestLapNum };
}
