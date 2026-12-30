// Deterministic answers to spoken questions for the race engineer and the
// PitBoss coach. No LLM call: every answer is built from the engineer plan or
// coaching report already on screen, so it cannot invent numbers.

import type { RaceEngineerPlan } from "./race-engineer";
import type { CoachingReport } from "./telemetry-coach-types";
import type { LapAnalysis } from "./lap-analysis";

function fmtLapTime(t: number): string {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function fmtStints(plan: RaceEngineerPlan): string {
  return plan.stints
    .map(
      (s) =>
        `laps ${s.startLap}${s.endLap !== s.startLap ? `–${s.endLap}` : ""} on ${s.compound ?? "unknown tyres"}`
    )
    .join(", ");
}

function lastMatching(plan: RaceEngineerPlan, pattern: RegExp) {
  for (let i = plan.calls.length - 1; i >= 0; i--) {
    if (pattern.test(plan.calls[i].text.toLowerCase())) return plan.calls[i];
  }
  return null;
}

export function answerEngineerQuestion(plan: RaceEngineerPlan, rawQuestion: string): string {
  const q = rawQuestion.toLowerCase().trim();
  if (!q) return "Ask me about your best lap, pace, tyres, fuel or pit plan.";
  if (plan.calls.length === 0) return "No engineer calls in this session yet.";

  if (/\b(theoretical|ideal|potential|perfect|best sectors|combined sectors)\b/.test(q)) {
    if (plan.theoreticalBestLap == null || plan.bestSectorTimes == null) {
      return "No valid sector times to build a theoretical lap.";
    }
    const sectors = `${plan.bestSectorTimes.sector1.toFixed(3)}s + ${plan.bestSectorTimes.sector2.toFixed(3)}s + ${plan.bestSectorTimes.sector3.toFixed(3)}s`;
    const gap = plan.bestLap != null ? plan.bestLap - plan.theoreticalBestLap : null;
    return (
      `Theoretical best lap: ${fmtLapTime(plan.theoreticalBestLap)} from your best sectors (${sectors}).` +
      (gap != null && gap > 0.0005
        ? ` Your best lap is ${gap.toFixed(3)}s slower than that.`
        : plan.bestLap != null
          ? " Your best lap matches it."
          : "")
    );
  }

  if (/\b(best|fastest|purple)\b/.test(q)) {
    if (plan.bestLap == null) return "No valid lap time in this session yet.";
    return `Best lap: ${plan.bestLapNum != null ? `lap ${plan.bestLapNum}, ` : ""}${fmtLapTime(plan.bestLap)}.`;
  }

  const lapMatch = q.match(/\blap\s*(\d+)\b/) ?? q.match(/\bl\s*(\d+)\b/);
  if (lapMatch) {
    const lapNum = Number(lapMatch[1]);
    const calls = plan.calls.filter((c) => c.lapNum === lapNum);
    if (calls.length > 0) return calls.map((c) => c.text).join(" ");
    return `No engineer calls for lap ${lapNum}.`;
  }

  if (/\b(data|analysis|readout|reader|notice|notices|observed|observe|sector|sectors|top speed|full throttle|braking|coasting|average speed|tyre temp|tyre temps|tire temp|tire temps)\b/.test(q)) {
    const dataCalls = plan.calls.filter((c) => c.kind === "data");
    if (dataCalls.length > 0) return dataCalls[dataCalls.length - 1].text;
  }

  if (/\b(consistent|consistency|standard deviation|spread|variance)\b/.test(q)) {
    if (plan.consistency == null || plan.cleanLaps < 2) {
      return `Not enough clean laps yet to measure consistency (${plan.cleanLaps} clean lap${plan.cleanLaps === 1 ? "" : "s"}).`;
    }
    const avg = plan.averageLap != null ? ` Average clean lap ${fmtLapTime(plan.averageLap)}.` : "";
    return `Consistency across ${plan.cleanLaps} clean laps: ±${plan.consistency.toFixed(3)}s.${avg}`;
  }

  if (/\b(average|avg|mean)\b.*\b(lap|pace|time)\b/.test(q) || /\bpace\b/.test(q)) {
    if (plan.averageLap == null) return "No clean timed laps yet for an average pace.";
    return (
      `Average clean lap: ${fmtLapTime(plan.averageLap)} over ${plan.cleanLaps} clean lap${plan.cleanLaps === 1 ? "" : "s"}` +
      `${plan.bestLap != null ? ` (best ${fmtLapTime(plan.bestLap)})` : ""}` +
      `${plan.consistency != null ? `, consistency ±${plan.consistency.toFixed(3)}s` : ""}.`
    );
  }

  if (/\b(how many|number of|count)\b.*\b(stops?|pits?)\b/.test(q) || /\bpit stops?\b/.test(q)) {
    const stints = fmtStints(plan);
    if (plan.pitStops === 0) return `No pit stops in this session.${stints ? ` Stints: ${stints}.` : ""}`;
    return `${plan.pitStops} pit stop${plan.pitStops === 1 ? "" : "s"}.${stints ? ` Stints: ${stints}.` : ""}`;
  }

  const raceDistanceWord = /\b(last|finish|end|whole race|race distance|to the end|make it|short|enough)\b/.test(q);
  if (raceDistanceWord && /\b(tyre|tyres|tire|tires)\b/.test(q)) {
    if (plan.raceLaps == null || plan.lastLapNum == null) {
      return "Set the race length in laps first, then I can check the tyres against the finish.";
    }
    if (plan.tyreLapsLeft == null) return "No tyre wear data yet to predict tyre life.";
    const toGo = Math.max(0, plan.raceLaps - plan.lastLapNum);
    if (plan.tyreLapsLeft >= toGo) {
      return `Yes: about ${plan.tyreLapsLeft} lap${plan.tyreLapsLeft === 1 ? "" : "s"} left on this set, with ${toGo} lap${toGo === 1 ? "" : "s"} to go in the ${plan.raceLaps}-lap race.`;
    }
    return `No: about ${plan.tyreLapsLeft} lap${plan.tyreLapsLeft === 1 ? "" : "s"} left on this set, with ${toGo} lap${toGo === 1 ? "" : "s"} still to run in the ${plan.raceLaps}-lap race. Plan a stop or manage the wear.`;
  }
  if (raceDistanceWord && /\b(fuel|gas|petrol)\b/.test(q)) {
    if (plan.raceLaps == null || plan.lastLapNum == null) {
      return "Set the race length in laps first, then I can check the fuel against the finish.";
    }
    if (plan.fuelLaps == null) return "No fuel data yet to predict fuel range.";
    const toGo = Math.max(0, plan.raceLaps - plan.lastLapNum);
    if (plan.fuelLaps >= toGo) {
      return `Yes: fuel for about ${plan.fuelLaps.toFixed(1)} laps, with ${toGo} lap${toGo === 1 ? "" : "s"} to go in the ${plan.raceLaps}-lap race.`;
    }
    return `No: fuel for about ${plan.fuelLaps.toFixed(1)} laps, with ${toGo} lap${toGo === 1 ? "" : "s"} still to run in the ${plan.raceLaps}-lap race. Lift and coast to reach the finish.`;
  }

  if (/\b(fuel|gas|petrol)\b/.test(q)) {
    const call = lastMatching(plan, /fuel/);
    return call
      ? call.text
      : "No fuel calls in this session. Fuel data needs frame data or live lap fuel data.";
  }

  if (/\b(stint|stints|compound|compounds|strategy)\b/.test(q)) {
    const stints = fmtStints(plan);
    const advice = lastMatching(plan, /tyre|tire|box|pit|stop/);
    return `${stints ? `Stints: ${stints}.` : ""}${advice ? ` Latest tyre call: ${advice.text}` : ""}`.trim() ||
      "No stint data in this session.";
  }

  if (/\b(tyre|tyres|tire|tires|wear|deg|grip|box|pit|stop)\b/.test(q)) {
    const call = lastMatching(plan, /tyre|tire|box|pit|stop|deg/);
    return call
      ? call.text
      : "No tyre or pit calls in this session. Tyre calls need frame data or live lap compound data.";
  }

  if (/\b(plan|advice|next|should|do)\b/.test(q)) {
    for (let i = plan.calls.length - 1; i >= 0; i--) {
      if (plan.calls[i].level !== "info") return plan.calls[i].text;
    }
    return "No advice calls yet. Keep building clean laps.";
  }

  if (/\b(summary|overview|how|doing|status)\b/.test(q)) {
    const parts: string[] = [];
    if (plan.bestLap != null) {
      parts.push(
        `Best lap ${plan.bestLapNum != null ? `on lap ${plan.bestLapNum}: ` : ""}${fmtLapTime(plan.bestLap)}.`
      );
    }
    const latestAction = [...plan.calls].reverse().find((c) => c.level !== "info");
    if (latestAction) parts.push(`Latest call: ${latestAction.text}`);
    return parts.join(" ") || `You have ${plan.calls.length} calls so far.`;
  }

  // Fallback: the latest advice call, else the latest call.
  for (let i = plan.calls.length - 1; i >= 0; i--) {
    if (plan.calls[i].level !== "info") return plan.calls[i].text;
  }
  return plan.calls[plan.calls.length - 1].text;
}

export function answerCoachQuestion(
  report: CoachingReport,
  rawQuestion: string,
  lapAnalysis?: LapAnalysis
): string {
  const q = rawQuestion.toLowerCase().trim();
  if (!q) return "Ask me about a corner, where you lost time, or what to change next lap.";

  const cornerMatch = q.match(/\b(?:corner|turn|t)\s*(\d+)\b/);
  if (cornerMatch) {
    const n = Number(cornerMatch[1]);
    const corner = report.corners.find((c) => c.corner.id === n - 1);
    if (corner) {
      return [corner.coachingNote, corner.suggestion].filter(Boolean).join(" ");
    }
    return `Corner ${n} was not detected on this lap.`;
  }

  if (
    /\b(corner|turn)\b/.test(q) &&
    /\b(worst|weakest|slowest|biggest|most|cost|costing|lose|lost|losing|loss|time)\b/.test(q) &&
    report.corners.some((c) => c.deltaVsReferenceSeconds != null)
  ) {
    const ranked = report.corners
      .filter((c) => c.deltaVsReferenceSeconds != null)
      .sort((a, b) => (b.deltaVsReferenceSeconds as number) - (a.deltaVsReferenceSeconds as number))
      .slice(0, 3);
    const first = ranked[0];
    const top = ranked
      .map(
        (c) =>
          `Corner ${c.corner.id + 1} (${
            (c.deltaVsReferenceSeconds as number) >= 0 ? "+" : ""
          }${(c.deltaVsReferenceSeconds as number).toFixed(2)}s)`
      )
      .join(", ");
    const lead =
      (first.deltaVsReferenceSeconds as number) > 0.05
        ? `Biggest corner losses vs lap ${report.referenceLapNum}: ${top}.`
        : `No corner lost time vs lap ${report.referenceLapNum}: ${top}.`;
    return [lead, first.coachingNote, first.suggestion].filter(Boolean).join(" ");
  }

  if (/\b(issue|issues|lockup|lock up|lockups|snap|spin|rev|limiter|mistake|off track)\b/.test(q)) {
    const all = [...report.issues, ...report.corners.flatMap((c) => c.issues)];
    if (all.length === 0) return "No issues were detected on this lap.";
    const counts = new Map<string, number>();
    for (const issue of all) counts.set(issue.kind, (counts.get(issue.kind) ?? 0) + 1);
    const summary = [...counts.entries()]
      .map(([kind, count]) => `${count} ${kind.replace(/_/g, " ")}`)
      .join(", ");
    return `${all.length} issue${all.length === 1 ? "" : "s"} detected: ${summary}. First at ${Math.round(all[0].dist)}m: ${all[0].note}`;
  }

  // Advice and comparison questions must win over the data-summary branch.
  // Words like "sector", "tyre" and "lap time" appear in both, so checking
  // the summary first swallowed uploaded-lap comparisons and tips.
  if (/\b(suggest|suggestion|suggestions|tip|tips|next lap|what should|what do i change|what can i change|change|improve|faster|advice|recommend)\b/.test(q)) {
    if (report.suggestions.length > 0) {
      return `Top tips: ${report.suggestions.slice(0, 3).map((s, i) => `${i + 1}. ${s}`).join(" ")}`;
    }
    return report.summaryText || "No suggestions for this lap.";
  }

  if (
    /\b(compare|comparison|delta|lose|lost|loss|gain|gained|reference|sector|sectors)\b/.test(q) ||
    /\bwhere\b.*\b(lose|lost|time|delta|gain|gained|slower|slow)\b/.test(q)
  ) {
    const cmp = report.comparison;
    if (!cmp) return `No comparison lap for this lap. ${report.summaryText}`;
    const parts = [
      `Total delta ${cmp.totalDeltaSeconds >= 0 ? "+" : ""}${cmp.totalDeltaSeconds.toFixed(3)}s vs lap ${report.referenceLapNum}.`,
    ];
    const sd = cmp.sectorDeltas;
    if (sd && [sd.sector1, sd.sector2, sd.sector3].every((v) => Number.isFinite(v))) {
      const fmtDelta = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}s`;
      parts.push(`Sectors: S1 ${fmtDelta(sd.sector1)}, S2 ${fmtDelta(sd.sector2)}, S3 ${fmtDelta(sd.sector3)}.`);
    }
    if (cmp.biggestLossZone) {
      parts.push(
        `Biggest loss ${cmp.biggestLossZone.lostSeconds.toFixed(2)}s between ${Math.round(cmp.biggestLossZone.startDist)}m and ${Math.round(cmp.biggestLossZone.endDist)}m.`
      );
    }
    if (cmp.biggestGainZone) {
      parts.push(
        `Best gain ${cmp.biggestGainZone.gainedSeconds.toFixed(2)}s between ${Math.round(cmp.biggestGainZone.startDist)}m and ${Math.round(cmp.biggestGainZone.endDist)}m.`
      );
    }
    const cornerLosses = report.corners
      .filter((c) => c.deltaVsReferenceSeconds != null && (c.deltaVsReferenceSeconds as number) > 0.05)
      .sort((a, b) => (b.deltaVsReferenceSeconds as number) - (a.deltaVsReferenceSeconds as number))
      .slice(0, 3);
    if (cornerLosses.length > 0) {
      parts.push(
        `Worst corners: ${cornerLosses
          .map((c) => `Corner ${c.corner.id + 1} (${(c.deltaVsReferenceSeconds as number).toFixed(2)}s)`)
          .join(", ")}.`
      );
    }
    return parts.join(" ");
  }

  if (
    lapAnalysis &&
    /\b(notice|data|readout|reader|observe|observed|top speed|full throttle|braking|coasting|average speed|fuel|tyre temp|tyre temps|tire temp|tire temps|compound|tyre|tyres|tire|tires|sector|sectors|lap time|timing|live|what do you see|what did you notice)\b/.test(q)
  ) {
    return lapAnalysis.spokenSummary;
  }

  if (/\b(straight|straights|top speed|drs)\b/.test(q)) {
    if (report.straights.length === 0) return "No straights were detected on this lap.";
    const worst = [...report.straights]
      .filter((s) => s.analysis.deltaVsReferenceSeconds != null)
      .sort(
        (a, b) =>
          (b.analysis.deltaVsReferenceSeconds ?? 0) - (a.analysis.deltaVsReferenceSeconds ?? 0)
      )[0];
    const pick = worst ?? report.straights[0];
    return [pick.coachingNote, pick.suggestion].filter(Boolean).join(" ");
  }

  if (report.corners.length === 0 && /\b(corner|turn|brak|throttle|apex)\b/.test(q)) {
    return report.summaryText || "No corner data for this lap.";
  }

  return report.summaryText || report.suggestions[0] || "No coaching data for this lap.";
}
