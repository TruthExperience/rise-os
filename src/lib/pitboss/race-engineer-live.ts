/**
 * PitBoss race engineer — live calls from the live UDP feed.
 *
 * buildLiveEngineer() reads one LiveRace snapshot (the same shape the Live
 * Race Director shows) and turns your car's state into radio-style calls:
 * fuel, gaps, tyres, pit window, safety car, flags, weather and traffic.
 * It is stateless: each call is rebuilt from the latest snapshot, so it only
 * says what the feed can prove right now. Missing inputs give a plain note,
 * never a guess.
 */
import type { FlagState, LiveCar, LiveRace } from "@/lib/pitboss/live-race";
import { safetyCarLabel } from "@/lib/pitboss/live-race";
import { DEFAULT_PIT_LOSS_S, type EngineerCall, type EngineerCallLevel } from "@/lib/pitboss/race-engineer";

export interface LiveEngineerInput {
  race: LiveRace;
  /** carIndex of the driver's own car in this race. */
  carIndex: number;
  /** Fuel burned per lap in kg, when the driver entered it. */
  fuelPerLapKg?: number | null;
  /** Pit-lane time loss in seconds per stop. Defaults to 22.0. */
  pitLossSeconds?: number | null;
}

export interface LiveEngineerSnapshot {
  lapNum: number;
  totalLaps: number | null;
  position: number | null;
  gapAheadS: number | null;
  gapBehindS: number | null;
  aheadName: string | null;
  behindName: string | null;
  fuelKg: number | null;
  fuelLaps: number | null;
  lapsRemaining: number | null;
  tyre: string | null;
  tyreAgeLaps: number | null;
  weatherLabel: string;
  flag: FlagState;
  safetyCar: string | null;
  pitStatus: number;
  /** True when the feed carries a gap to at least one neighbouring car. */
  gapsAvailable: boolean;
}

export interface LiveEngineerResult {
  /** False when the chosen car is not in the snapshot. */
  ok: boolean;
  /** Plain reason when ok is false. */
  message: string | null;
  snapshot: LiveEngineerSnapshot | null;
  calls: EngineerCall[];
  pitLossSeconds: number;
}

/** Gap to the car ahead or behind in seconds, when the feed carries it. */
function gapSeconds(car: LiveCar, other: LiveCar | null, side: "ahead" | "behind"): number | null {
  if (!other) return null;
  const direct = side === "ahead" ? car.gapToCarAheadMs : car.gapToCarBehindMs;
  if (direct != null && direct >= 0) return direct / 1000;
  // Fall back to the gap-to-leader difference when both cars carry it.
  if (car.gapToLeaderMs != null && other.gapToLeaderMs != null) {
    const diff = side === "ahead" ? car.gapToLeaderMs - other.gapToLeaderMs : other.gapToLeaderMs - car.gapToLeaderMs;
    if (diff >= 0) return diff / 1000;
  }
  return null;
}

/** Wet-weather call: the weather label index and the tyre on the car. */
function isWetWeather(weather: number): boolean {
  return weather >= 3; // Light rain, Heavy rain, Storm
}

function isWetTyre(tyre: string | null): boolean {
  const t = (tyre ?? "").toUpperCase();
  return t === "INTER" || t === "WET";
}

export function buildLiveEngineer(input: LiveEngineerInput): LiveEngineerResult {
  const pitLossSeconds =
    typeof input.pitLossSeconds === "number" && Number.isFinite(input.pitLossSeconds) && input.pitLossSeconds > 0
      ? input.pitLossSeconds
      : DEFAULT_PIT_LOSS_S;

  const { race } = input;
  const car = race.cars.find((c) => c.carIndex === input.carIndex) ?? null;
  if (!car) {
    return {
      ok: false,
      message: "Pick your car to get live calls.",
      snapshot: null,
      calls: [],
      pitLossSeconds,
    };
  }

  const ordered = race.cars;
  const index = ordered.findIndex((c) => c.carIndex === car.carIndex);
  const ahead = index > 0 ? ordered[index - 1] : null;
  const behind = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;

  const gapAheadS = gapSeconds(car, ahead, "ahead");
  const gapBehindS = gapSeconds(car, behind, "behind");

  const isRace = race.sessionType === 15 || race.sessionType === 16;
  const totalLaps = isRace ? race.totalLaps : null;
  const lapsRemaining = totalLaps != null && car.lap > 0 ? Math.max(0, totalLaps - car.lap) : null;

  const fuelKg = car.fuelKg;
  const fuelPerLap = input.fuelPerLapKg != null && Number.isFinite(input.fuelPerLapKg) && input.fuelPerLapKg > 0.05
    ? input.fuelPerLapKg
    : null;
  const fuelLaps = fuelKg != null && fuelPerLap != null ? fuelKg / fuelPerLap : null;

  const lapNum = car.lap > 0 ? car.lap : 0;
  const calls: EngineerCall[] = [];
  const say = (level: EngineerCallLevel, text: string, kind?: EngineerCall["kind"]) => {
    calls.push(kind ? { lapNum, level, text, kind } : { lapNum, level, text });
  };

  // ── Status line ──
  const statusParts: string[] = [];
  statusParts.push(
    lapNum > 0 ? `Lap ${lapNum}${totalLaps != null ? ` of ${totalLaps}` : ""}` : "Lap not in the feed yet"
  );
  if (car.position != null) statusParts.push(`P${car.position}`);
  if (car.tyre) {
    statusParts.push(
      `tyres ${car.tyre}${car.tyreAgeLaps != null ? ` (${car.tyreAgeLaps} laps old)` : ""}`
    );
  } else {
    statusParts.push("tyre compound not in the feed yet");
  }
  statusParts.push(fuelKg != null ? `${fuelKg.toFixed(1)} kg fuel` : "fuel not in the feed yet");
  statusParts.push(`weather ${race.weatherLabel}`);
  say("info", `${statusParts.join(", ")}.`);

  // ── Safety car, flags ──
  const sc = safetyCarLabel(race.safetyCarStatus);
  if (race.safetyCarStatus === 1) {
    say("action", "Safety car is out: the pit lane is cheap now. Box this lap if you still need a stop.");
  } else if (race.safetyCarStatus === 2) {
    say(
      "advice",
      `Virtual safety car: a stop costs less than the usual ${pitLossSeconds.toFixed(1)}s. Box now if you are near the stop window.`
    );
  } else if (race.safetyCarStatus === 3) {
    say("info", "Formation lap: stay on your marks and keep the gap.");
  }
  if (race.flag === "red") {
    say("action", "Red flag: the race is stopped. Slow down and save fuel.");
  } else if (race.flag === "yellow" && !sc) {
    say("advice", "Yellow flag: slow down in the flagged sector and be ready to stop.");
  } else if (race.flag === "blue") {
    say("advice", "Blue flag: let the car behind through, then get back on the pace.");
  }

  // ── Weather vs tyre ──
  if (isWetWeather(race.weather) && car.tyre && !isWetTyre(car.tyre)) {
    say("action", `Rain (${race.weatherLabel}): box for inters now. Your ${car.tyre} tyres will lose grip.`);
  } else if (!isWetWeather(race.weather) && car.tyre && isWetTyre(car.tyre)) {
    say("advice", `Track is dry (${race.weatherLabel}) and you are on ${car.tyre} tyres. Box for slicks.`);
  } else if (isWetWeather(race.weather)) {
    say("advice", `Rain (${race.weatherLabel}): keep to the wet tyre and brake earlier.`);
  }

  // ── Fuel ──
  if (fuelKg == null) {
    say("info", "Fuel is not in the feed yet.", "strategy");
  } else if (fuelLaps == null) {
    say(
      "info",
      `Fuel: ${fuelKg.toFixed(2)} kg left. Enter fuel per lap to see how many laps the tank holds.`,
      "strategy"
    );
  } else {
    const kgPerLap = fuelPerLap as number;
    if (lapsRemaining != null && lapsRemaining > 0) {
      if (fuelLaps < lapsRemaining - 0.05) {
        const save = Math.max(0, kgPerLap - fuelKg / lapsRemaining);
        say(
          "action",
          `Fuel will not reach the finish: ${fuelKg.toFixed(2)} kg is about ${fuelLaps.toFixed(1)} laps at ${kgPerLap.toFixed(2)} kg per lap, with ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"} to go. Lift and coast now and save ${save.toFixed(2)} kg per lap, or box to run shorter stints.`,
          "strategy"
        );
      } else {
        say(
          "info",
          `Fuel covers the finish: about ${fuelLaps.toFixed(1)} laps in the tank at ${kgPerLap.toFixed(2)} kg per lap, with ${lapsRemaining} lap${lapsRemaining === 1 ? "" : "s"} to go.`,
          "strategy"
        );
      }
    } else {
      say(
        "info",
        `Fuel: ${fuelKg.toFixed(2)} kg left, about ${fuelLaps.toFixed(1)} laps at ${kgPerLap.toFixed(2)} kg per lap. Race distance is not in the feed yet, so no finish check.`,
        "strategy"
      );
    }
  }

  // ── Tyres ──
  if (car.tyreAgeLaps != null && car.tyreAgeLaps >= 20) {
    say("advice", `Tyres: ${Math.round(car.tyreAgeLaps)} laps old on ${car.tyre ?? "unknown compound"}. Plan a stop soon.`);
  }
  if (car.pitStatus === 1 || car.pitStatus === 2) {
    say("info", car.pitStatus === 1 ? "In the pit lane: stop in progress." : "In the pit lane.");
  }

  // ── Pit window: undercut, cover ──
  const gapKnown = gapAheadS != null || gapBehindS != null;
  const ageKnown = car.tyreAgeLaps != null;
  if (gapKnown && ageKnown) {
    if (
      ahead &&
      gapAheadS != null &&
      gapAheadS <= pitLossSeconds &&
      ahead.tyreAgeLaps != null &&
      ahead.tyreAgeLaps >= (car.tyreAgeLaps as number) + 2
    ) {
      say(
        "advice",
        `Undercut possible: ${ahead.name} is ${gapAheadS.toFixed(1)}s ahead on older tyres (${ahead.tyreAgeLaps} laps). Box this lap and use fresh tyres to jump it.`
      );
    }
    if (
      behind &&
      gapBehindS != null &&
      gapBehindS <= pitLossSeconds &&
      behind.tyreAgeLaps != null &&
      behind.tyreAgeLaps >= (car.tyreAgeLaps as number) + 2
    ) {
      say(
        "advice",
        `Cover: ${behind.name} is ${gapBehindS.toFixed(1)}s behind and its tyres are more worn (${behind.tyreAgeLaps} laps). Box soon to stay ahead of its stop.`
      );
    }
  } else if (gapKnown && !ageKnown && car.tyreAgeLaps == null) {
    say(
      "info",
      "Tyre age is not in the feed yet, so no undercut or cover call. Pit loss stays at your setting.",
      "strategy"
    );
  } else if (!gapKnown) {
    say(
      "info",
      "Gaps to the cars ahead and behind are not in the feed yet, so no undercut, cover or traffic call.",
      "strategy"
    );
  }

  // ── Traffic and gap calls ──
  if (gapAheadS != null && ahead && ahead.lastLapMs != null && car.lastLapMs != null) {
    const closingPerLapS = (car.lastLapMs - ahead.lastLapMs) / 1000;
    if (closingPerLapS >= 0.5 && gapAheadS > 0.2) {
      const lapsToCatch = gapAheadS / closingPerLapS;
      if (lapsToCatch <= 3) {
        const catchLaps = Math.max(1, Math.ceil(lapsToCatch));
        say(
          "advice",
          `Traffic: ${ahead.name} ahead is ${closingPerLapS.toFixed(1)}s slower per lap and ${gapAheadS.toFixed(1)}s up the road. You should catch it in about ${catchLaps} lap${catchLaps === 1 ? "" : "s"}.`
        );
      }
    }
  }
  if (gapBehindS != null && behind && gapBehindS <= 1.0) {
    say(
      "advice",
      `Car behind: ${behind.name} is ${gapBehindS.toFixed(2)}s back${behind.drs ? " and can use DRS" : ""}. Defend the inside line on the next straight.`
    );
  }

  const snapshot: LiveEngineerSnapshot = {
    lapNum,
    totalLaps,
    position: car.position,
    gapAheadS,
    gapBehindS,
    aheadName: ahead?.name ?? null,
    behindName: behind?.name ?? null,
    fuelKg,
    fuelLaps,
    lapsRemaining,
    tyre: car.tyre,
    tyreAgeLaps: car.tyreAgeLaps,
    weatherLabel: race.weatherLabel,
    flag: race.flag,
    safetyCar: sc,
    pitStatus: car.pitStatus,
    gapsAvailable: gapKnown,
  };

  return { ok: true, message: null, snapshot, calls, pitLossSeconds };
}
