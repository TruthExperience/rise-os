// Lap data analysis reader.
//
// Turns each lap in a TelemetrySession into short, plain-English notes the race
// engineer and coach can show and read aloud. Timing and sectors work for every
// stored upload (including CSV imports with no frames). Speed, throttle, brake,
// tyre and fuel notes are added when recorded frames exist. The same session
// shape is used for stored uploads and live sessions, so both paths can reuse
// this reader.

import { cornerAvg, type TelemetryLap, type TelemetrySession } from "@/lib/telemetry-types";
import {
  convertSpeed,
  convertTemp,
  speedUnitLabel,
  tempUnitLabel,
  type SpeedUnit,
  type TempUnit,
} from "@/lib/pitboss/telemetry-units";

export interface LapAnalysisMetrics {
  topSpeedKph: number | null;
  avgSpeedKph: number | null;
  minSpeedKph: number | null;
  fullThrottlePct: number | null;
  brakingPct: number | null;
  coastingPct: number | null;
  peakLatG: number | null;
  peakLongG: number | null;
  fuelUsedKg: number | null;
  fuelEndKg: number | null;
  avgTyreTempC: number | null;
  peakTyreTempC: number | null;
  tyreWearEndPct: number | null;
  tyreWearAddedPct: number | null;
  frameCount: number;
}

export interface LapAnalysis {
  lapNum: number;
  lapTime: number;
  valid: boolean;
  compound: string | null;
  sector1: number;
  sector2: number;
  sector3: number;
  bestSector1: number;
  bestSector2: number;
  bestSector3: number;
  bestLapTime: number | null;
  bestLapNum: number | null;
  deltaToBest: number | null;
  isBestLap: boolean;
  isPitLap: boolean;
  notes: string[];
  spokenSummary: string;
  metrics: LapAnalysisMetrics;
}

export interface LapAnalysisOptions {
  speedUnit?: SpeedUnit;
  tempUnit?: TempUnit;
}

function fmtLapTime(t: number): string {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function ordinalSector(index: number): string {
  return `Sector ${index + 1}`;
}

function compoundLabel(raw: string | null | undefined): string {
  const s = (raw ?? "").trim();
  if (!s) return "unknown tyres";
  const key = s.toLowerCase();
  if (key === "f2soft") return "F2 soft";
  if (key === "f2medium") return "F2 medium";
  if (key === "f2hard") return "F2 hard";
  if (key === "f2supersoft") return "F2 super soft";
  if (key === "f2wet") return "F2 wet";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function analyseFrames(lap: TelemetryLap): LapAnalysisMetrics {
  const frames = lap.frames;
  const empty: LapAnalysisMetrics = {
    topSpeedKph: null,
    avgSpeedKph: null,
    minSpeedKph: null,
    fullThrottlePct: null,
    brakingPct: null,
    coastingPct: null,
    peakLatG: null,
    peakLongG: null,
    fuelUsedKg: null,
    fuelEndKg: null,
    avgTyreTempC: null,
    peakTyreTempC: null,
    tyreWearEndPct: null,
    tyreWearAddedPct: null,
    frameCount: frames.length,
  };
  if (frames.length === 0) return empty;

  let topSpeed = -Infinity;
  let minSpeed = Infinity;
  let sumSpeed = 0;
  let fullThrottle = 0;
  let braking = 0;
  let coasting = 0;
  let peakLatG = 0;
  let peakLongG = 0;
  let tyreTempSum = 0;
  let tyreTempCount = 0;
  let peakTyreTemp = -Infinity;

  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    if (f.speed > topSpeed) topSpeed = f.speed;
    if (f.speed < minSpeed) minSpeed = f.speed;
    sumSpeed += f.speed;
    if (f.throttle >= 0.98) fullThrottle++;
    if (f.brake > 0.05) braking++;
    if (f.throttle < 0.05 && f.brake <= 0.05) coasting++;
    peakLatG = Math.max(peakLatG, Math.abs(f.gLat));
    peakLongG = Math.max(peakLongG, Math.abs(f.gLon));
    if (f.tyreTemp) {
      const avgTemp = cornerAvg(f.tyreTemp);
      if (Number.isFinite(avgTemp)) {
        tyreTempSum += avgTemp;
        tyreTempCount++;
        if (avgTemp > peakTyreTemp) peakTyreTemp = avgTemp;
      }
    }
  }

  const n = frames.length;
  const first = frames[0];
  const last = frames[n - 1];
  const fuelUsed = Number(first.fuel) - Number(last.fuel);
  const fuelEnd = Number(last.fuel);
  let tyreWearEndPct: number | null = null;
  let tyreWearAddedPct: number | null = null;

  if (last.tyreWear) {
    const endWear = cornerAvg(last.tyreWear);
    if (Number.isFinite(endWear) && endWear > 0) {
      tyreWearEndPct = endWear;
      const startWear = first.tyreWear ? cornerAvg(first.tyreWear) : null;
      if (startWear != null) {
        const added = endWear - startWear;
        if (Number.isFinite(added) && added > 0.001) tyreWearAddedPct = added;
      }
    }
  }

  return {
    topSpeedKph: Number.isFinite(topSpeed) ? topSpeed : null,
    avgSpeedKph: sumSpeed / n,
    minSpeedKph: Number.isFinite(minSpeed) ? minSpeed : null,
    fullThrottlePct: (fullThrottle / n) * 100,
    brakingPct: (braking / n) * 100,
    coastingPct: (coasting / n) * 100,
    peakLatG,
    peakLongG,
    fuelUsedKg: Number.isFinite(fuelUsed) && fuelUsed > 0.01 ? fuelUsed : null,
    fuelEndKg: Number.isFinite(fuelEnd) && fuelEnd > 0 ? fuelEnd : null,
    avgTyreTempC: tyreTempCount > 0 ? tyreTempSum / tyreTempCount : null,
    peakTyreTempC: Number.isFinite(peakTyreTemp) ? peakTyreTemp : null,
    tyreWearEndPct,
    tyreWearAddedPct,
    frameCount: n,
  };
}

export function buildLapAnalyses(
  session: TelemetrySession,
  options: LapAnalysisOptions = {}
): LapAnalysis[] {
  const speedUnit = options.speedUnit ?? "kmh";
  const tempUnit = options.tempUnit ?? "c";
  const ordered = [...session.laps].sort((a, b) => a.lapNum - b.lapNum);
  if (ordered.length === 0) return [];

  const validTimed = ordered.filter((l) => l.lapValid && l.lapTime > 0);
  const timedSource = validTimed.length > 0 ? validTimed : ordered.filter((l) => l.lapTime > 0);
  const bestLapSource =
    timedSource.length > 0
      ? timedSource.reduce((a, b) => (a.lapTime <= b.lapTime ? a : b))
      : null;
  const bestLapTime = bestLapSource?.lapTime ?? null;
  const bestLapNum = bestLapSource?.lapNum ?? null;

  const sectorSourceAll = ordered.filter(
    (l) => l.lapValid && l.sector1 > 0 && l.sector2 > 0 && l.sector3 > 0
  );
  const sectorSource = sectorSourceAll.length > 0 ? sectorSourceAll : ordered;
  const bestSector1 = Math.min(...sectorSource.map((l) => l.sector1).filter((v) => v > 0), Infinity);
  const bestSector2 = Math.min(...sectorSource.map((l) => l.sector2).filter((v) => v > 0), Infinity);
  const bestSector3 = Math.min(...sectorSource.map((l) => l.sector3).filter((v) => v > 0), Infinity);
  const cleanBest = (v: number) => (Number.isFinite(v) ? v : 0);

  const isLive = session.source === "live_udp";

  return ordered.map((lap, index) => {
    const prev = index > 0 ? ordered[index - 1] : null;
    const prevCompound = (prev?.tyres ?? "").trim().toLowerCase();
    const thisCompound = (lap.tyres ?? "").trim().toLowerCase();
    const isPitLap = !!(prev && prevCompound && thisCompound && prevCompound !== thisCompound);
    const metrics = analyseFrames(lap);

    // Live UDP laps have no frame samples. Use the lap summary fields saved
    // by the forwarder so top speed, fuel remaining and fuel used are still
    // explained by the engineer and coach.
    if (metrics.frameCount === 0) {
      if (lap.topSpeedKph != null && Number.isFinite(lap.topSpeedKph) && lap.topSpeedKph > 0) {
        metrics.topSpeedKph = lap.topSpeedKph;
      }
      if (lap.fuelRemainingKg != null && Number.isFinite(lap.fuelRemainingKg) && lap.fuelRemainingKg > 0) {
        metrics.fuelEndKg = lap.fuelRemainingKg;
        if (
          prev &&
          prev.lapNum === lap.lapNum - 1 &&
          prev.fuelRemainingKg != null &&
          Number.isFinite(prev.fuelRemainingKg)
        ) {
          const used = prev.fuelRemainingKg - lap.fuelRemainingKg;
          if (Number.isFinite(used) && used > 0.01) metrics.fuelUsedKg = used;
        }
      }
    }

    const deltaToBest =
      bestLapTime != null && lap.lapTime > 0 ? Math.max(0, lap.lapTime - bestLapTime) : null;
    const isBestLap = bestLapNum === lap.lapNum;
    const notes: string[] = [];

    // ── Lap time ──
    if (lap.lapTime <= 0) {
      notes.push(`Lap ${lap.lapNum} has no lap time.`);
    } else if (!lap.lapValid) {
      notes.push(`Lap ${lap.lapNum} is invalid: ${fmtLapTime(lap.lapTime)}. It will not count as a benchmark.`);
    } else if (isBestLap) {
      notes.push(`Lap ${lap.lapNum} is the fastest lap: ${fmtLapTime(lap.lapTime)}.`);
    } else if (bestLapTime != null && bestLapNum != null && deltaToBest != null) {
      notes.push(
        `Lap ${lap.lapNum}: ${fmtLapTime(lap.lapTime)}, ${deltaToBest.toFixed(3)}s off the fastest lap (lap ${bestLapNum}).`
      );
    }

    if (isPitLap) {
      notes.push(
        `Pit lap: compound changed to ${compoundLabel(lap.tyres)}. This lap includes the pit lane; the next lap starts the new timed stint.`
      );
    }

    // ── Sectors ──
    const sectors = [lap.sector1, lap.sector2, lap.sector3];
    const bestSectors = [cleanBest(bestSector1), cleanBest(bestSector2), cleanBest(bestSector3)];
    const sectorDeltas = sectors.map((s, i) => (s > 0 && bestSectors[i] > 0 ? s - bestSectors[i] : null));
    const bestSectorIndexes = sectorDeltas
      .map((d, i) => ({ d, i }))
      .filter((x): x is { d: number; i: number } => x.d != null && x.d <= 0.001)
      .map((x) => x.i);
    if (bestSectorIndexes.length > 0) {
      notes.push(
        bestSectorIndexes
          .map((i) => `${ordinalSector(i)} is a session best at ${sectors[i].toFixed(3)}s.`)
          .join(" ")
      );
    }
    const worstDelta = sectorDeltas
      .map((d, i) => ({ d, i }))
      .filter((x): x is { d: number; i: number } => x.d != null)
      .sort((a, b) => b.d - a.d)[0];
    if (worstDelta && worstDelta.d > 0.15) {
      notes.push(
        `Biggest sector loss is ${ordinalSector(worstDelta.i).toLowerCase()}: ${worstDelta.d.toFixed(3)}s off the best sector. Target sector ${worstDelta.i + 1} on the next lap.`
      );
    } else if (worstDelta && bestSectorIndexes.length === 0) {
      notes.push(`All three sectors are within ${worstDelta.d.toFixed(3)}s of the session best.`);
    }

    // ── Recorded frame channels ──
    if (metrics.frameCount > 0) {
      if (metrics.topSpeedKph != null && metrics.avgSpeedKph != null) {
        notes.push(
          `Top speed ${Math.round(convertSpeed(metrics.topSpeedKph, speedUnit))} ${speedUnitLabel(speedUnit)}; average ${Math.round(convertSpeed(metrics.avgSpeedKph, speedUnit))} ${speedUnitLabel(speedUnit)}.`
        );
      }
      if (metrics.fullThrottlePct != null && metrics.brakingPct != null && metrics.coastingPct != null) {
        notes.push(
          `Full throttle ${metrics.fullThrottlePct.toFixed(0)}% of the lap; braking ${metrics.brakingPct.toFixed(0)}%; coasting ${metrics.coastingPct.toFixed(0)}%.`
        );
      }
      const tempParts: string[] = [];
      if (metrics.avgTyreTempC != null) {
        tempParts.push(
          `average tyre temp ${Math.round(convertTemp(metrics.avgTyreTempC, tempUnit))}${tempUnitLabel(tempUnit)}`
        );
      }
      if (metrics.peakTyreTempC != null) {
        tempParts.push(
          `peak ${Math.round(convertTemp(metrics.peakTyreTempC, tempUnit))}${tempUnitLabel(tempUnit)}`
        );
      }
      if (metrics.tyreWearEndPct != null) {
        tempParts.push(
          `wear ended at ${metrics.tyreWearEndPct.toFixed(1)}%${metrics.tyreWearAddedPct != null ? ` (up ${metrics.tyreWearAddedPct.toFixed(1)}% this lap)` : ""}`
        );
      }
      if (tempParts.length > 0) notes.push(`Tyres: ${tempParts.join(", ")}.`);
      if (metrics.fuelUsedKg != null) {
        notes.push(
          `Fuel used ${metrics.fuelUsedKg.toFixed(2)} kg${metrics.fuelEndKg != null ? `, ${metrics.fuelEndKg.toFixed(2)} kg left` : ""}.`
        );
      }
    } else if (isLive) {
      notes.push("Live UDP lap: no frame samples were stored.");
      if (lap.tyres) notes.push(`Tyre compound: ${compoundLabel(lap.tyres)}.`);
      if (metrics.topSpeedKph != null) {
        notes.push(
          `Top speed ${Math.round(convertSpeed(metrics.topSpeedKph, speedUnit))} ${speedUnitLabel(speedUnit)}.`
        );
      }
      if (metrics.fuelEndKg != null) {
        notes.push(
          `Fuel remaining ${metrics.fuelEndKg.toFixed(2)} kg${metrics.fuelUsedKg != null ? `, used ${metrics.fuelUsedKg.toFixed(2)} kg from the previous lap` : ""}.`
        );
      }
    } else if (index === 0 || ordered[index - 1].frames.length > 0) {
      notes.push("No frame data in this upload; timing and sectors only.");
    }

    return {
      lapNum: lap.lapNum,
      lapTime: lap.lapTime,
      valid: lap.lapValid,
      compound: lap.tyres ?? null,
      sector1: lap.sector1,
      sector2: lap.sector2,
      sector3: lap.sector3,
      bestSector1: bestSectors[0],
      bestSector2: bestSectors[1],
      bestSector3: bestSectors[2],
      bestLapTime,
      bestLapNum,
      deltaToBest,
      isBestLap,
      isPitLap,
      notes,
      spokenSummary: notes.join(" "),
      metrics,
    };
  });
}

/** Short data-notice lines for the race engineer's lap-by-lap radio feed. */
export function lapDataNotices(analyses: LapAnalysis[]): Array<{ lapNum: number; text: string }> {
  return analyses
    .filter((a) => a.spokenSummary.trim().length > 0)
    .map((a) => ({ lapNum: a.lapNum, text: a.spokenSummary }));
}
