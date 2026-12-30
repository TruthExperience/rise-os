"use client";

// RaceEngineerPanel — the PitBoss race engineer for a recorded session.
//
// Steps through the session lap by lap and shows the engineer's radio calls
// (pace, tyres, fuel, stops) in order, with optional read-aloud via the
// browser's speech synthesis. All strategy logic lives in
// src/lib/pitboss/race-engineer.ts so a live feed can reuse it later.

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { TelemetrySession } from "@/lib/telemetry-types";
import {
  buildRaceEngineer,
  engineerLapsFromSession,
  DEFAULT_PIT_LOSS_S,
  type EngineerCall,
  type EngineerCallLevel,
} from "@/lib/pitboss/race-engineer";
import { buildLiveEngineer, type LiveEngineerResult } from "@/lib/pitboss/race-engineer-live";
import type { LiveCar, LiveRace } from "@/lib/pitboss/live-race";
import {
  buildLapAnalyses,
  lapDataNotices,
  type LapAnalysis,
} from "@/lib/pitboss/lap-analysis";
import type { SpeedUnit, TempUnit } from "@/lib/pitboss/telemetry-units";
import { answerEngineerQuestion } from "@/lib/pitboss/telemetry-qa";
import { speakLines, stopSpeaking } from "@/lib/pitboss/browser-speech";
import VoiceMicButton from "@/components/pitboss/VoiceMicButton";

const MONO = "'JetBrains Mono', monospace";
const TITLE = "'Titillium Web', sans-serif";
const PLAY_INTERVAL_MS = 4000;

const LEVEL_COLOR: Record<EngineerCallLevel, string> = {
  info: "#00C853",
  advice: "#FFC400",
  action: "#FF5C77",
};

const LEVEL_LABEL: Record<EngineerCallLevel, string> = {
  info: "Info",
  advice: "Advice",
  action: "Action",
};

const STRATEGY_COLOR = "#9B5DE5";
const DATA_COLOR = "#00B8D9";

function callColor(call: EngineerCall): string {
  if (call.kind === "data") return DATA_COLOR;
  if (call.kind === "strategy") return STRATEGY_COLOR;
  return LEVEL_COLOR[call.level];
}

function callLabel(call: EngineerCall): string {
  if (call.kind === "data") return "Data";
  if (call.kind === "strategy") return "Strategy";
  return LEVEL_LABEL[call.level];
}

const inputStyle: React.CSSProperties = {
  width: 62,
  background: "#0B0E11",
  color: "#E7EAEE",
  border: "1px solid #262B33",
  borderRadius: 4,
  padding: "5px 6px",
  fontFamily: MONO,
  fontSize: 11,
};

const buttonStyle: React.CSSProperties = {
  background: "transparent",
  color: "#E7EAEE",
  border: "1px solid #262B33",
  borderRadius: 4,
  padding: "6px 10px",
  fontFamily: MONO,
  fontSize: 12,
  cursor: "pointer",
};

export default function RaceEngineerPanel({
  session,
  shareToken,
  lapAnalyses,
  speedUnit = "kmh",
  tempUnit = "c",
}: {
  session: TelemetrySession;
  shareToken?: string;
  lapAnalyses?: LapAnalysis[];
  speedUnit?: SpeedUnit;
  tempUnit?: TempUnit;
}) {
  const analyses = useMemo(
    () => lapAnalyses ?? buildLapAnalyses(session, { speedUnit, tempUnit }),
    [lapAnalyses, session, speedUnit, tempUnit]
  );
  // Race length in laps, remembered per browser: lets the engineer compare
  // tyre life and fuel with the finish.
  const [raceLapsInput, setRaceLapsInput] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem("pitboss.raceEngineer.raceLaps") ?? "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("pitboss.raceEngineer.raceLaps", raceLapsInput);
    } catch {
      // Storage can be blocked; keep working without it.
    }
  }, [raceLapsInput]);
  const totalRaceLaps = useMemo(() => {
    const n = Number(raceLapsInput);
    return raceLapsInput !== "" && Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
  }, [raceLapsInput]);

  // Mode: "recorded" steps through this session's laps; "live" reads the live
  // UDP feed the Live Race Director uses.
  const [mode, setMode] = useState<"recorded" | "live">("recorded");

  // Pit-lane time loss per stop, remembered per browser. The default is 22.0s.
  const [pitLossInput, setPitLossInput] = useState<string>(() => {
    if (typeof window === "undefined") return String(DEFAULT_PIT_LOSS_S);
    try {
      return window.localStorage.getItem("pitboss.raceEngineer.pitLoss") ?? String(DEFAULT_PIT_LOSS_S);
    } catch {
      return String(DEFAULT_PIT_LOSS_S);
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("pitboss.raceEngineer.pitLoss", pitLossInput);
    } catch {
      // Storage can be blocked; keep working without it.
    }
  }, [pitLossInput]);
  const pitLossSeconds = useMemo(() => {
    const n = Number(pitLossInput);
    return pitLossInput !== "" && Number.isFinite(n) && n > 0 ? n : DEFAULT_PIT_LOSS_S;
  }, [pitLossInput]);

  // Fuel burned per lap for the live fuel call, remembered per browser.
  const [liveFuelInput, setLiveFuelInput] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem("pitboss.raceEngineer.fuelPerLap") ?? "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("pitboss.raceEngineer.fuelPerLap", liveFuelInput);
    } catch {
      // Storage can be blocked; keep working without it.
    }
  }, [liveFuelInput]);
  const liveFuelPerLap = useMemo(() => {
    const n = Number(liveFuelInput);
    return liveFuelInput !== "" && Number.isFinite(n) && n > 0 ? n : null;
  }, [liveFuelInput]);

  const basePlan = useMemo(
    () => buildRaceEngineer(engineerLapsFromSession(session), { totalRaceLaps, pitLossSeconds }),
    [session, totalRaceLaps, pitLossSeconds]
  );
  const plan = useMemo(() => {
    const dataCalls: EngineerCall[] = lapDataNotices(analyses).map((n) => ({
      lapNum: n.lapNum,
      level: "info",
      kind: "data",
      text: n.text,
    }));
    return {
      ...basePlan,
      calls: [...basePlan.calls, ...dataCalls].sort((a, b) => a.lapNum - b.lapNum),
    };
  }, [basePlan, analyses]);
  const lapNums = useMemo(
    () => [...new Set(session.laps.map((l) => l.lapNum))].sort((a, b) => a - b),
    [session]
  );
  const total = lapNums.length;

  // How many laps of the session have been revealed. Starts at the full race so
  // the whole transcript is readable at once; "Start over" replays lap by lap.
  const [revealed, setRevealed] = useState(total);
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [exchange, setExchange] = useState<{ q: string; a: string } | null>(null);
  const [speechTick, setSpeechTick] = useState(0);
  const lastSpokenRef = useRef(revealed);
  const lastCompletedRef = useRef(-1);
  const restartAfterSpeechRef = useRef(false);
  const playingRef = useRef(playing);
  const speakingRef = useRef(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const currentLapNum = total > 0 ? lapNums[Math.min(Math.max(revealed, 1), total) - 1] : null;
  const visibleCalls = useMemo(
    () => (currentLapNum == null ? [] : plan.calls.filter((c) => c.lapNum <= currentLapNum)),
    [plan.calls, currentLapNum]
  );

  // Auto-advance one lap at a time while playing. With voice on, the speech
  // effect below advances only after the current lap's full reading ends.
  useEffect(() => {
    if (!playing) return;
    if (voiceOn && typeof window !== "undefined" && "speechSynthesis" in window) return;
    if (revealed >= total) {
      playingRef.current = false;
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setRevealed((n) => Math.min(total, n + 1)), PLAY_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [playing, revealed, total, voiceOn]);

  // Read every call and data notice for the current lap, in full. A new lap
  // waits for the previous lap's speech to finish instead of cancelling it.
  useEffect(() => {
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) {
      lastSpokenRef.current = revealed;
      return;
    }
    if (lastSpokenRef.current === revealed) return;
    if (speakingRef.current) return;
    if (currentLapNum == null) return;
    lastSpokenRef.current = revealed;
    speakingRef.current = true;
    const lines = plan.calls.filter((c) => c.lapNum === currentLapNum).map((c) => c.text);
    speakLines(lines, (completed) => {
      speakingRef.current = false;
      if (!completed) {
        restartAfterSpeechRef.current = false;
        if (playingRef.current) {
          playingRef.current = false;
          setPlaying(false);
        }
        return;
      }
      lastCompletedRef.current = revealed;
      if (restartAfterSpeechRef.current) {
        // Play was pressed while the last lap was speaking. Finish that lap
        // first, then start the walkthrough again from lap 1.
        restartAfterSpeechRef.current = false;
        lastSpokenRef.current = -1;
        lastCompletedRef.current = -1;
        setSpeechTick((t) => t + 1);
        setRevealed(total > 0 ? 1 : 0);
        return;
      }
      setSpeechTick((t) => t + 1);
      if (playingRef.current) {
        if (revealed >= total) {
          playingRef.current = false;
          setPlaying(false);
        } else {
          setRevealed((n) => Math.min(total, n + 1));
        }
      }
    });
  }, [revealed, voiceOn, currentLapNum, plan.calls, total, speechTick]);

  // Stop any speech when the panel goes away.
  useEffect(() => () => stopSpeaking(), []);

  // Keep the newest calls in view while stepping.
  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [revealed]);

  const stopVoice = () => {
    speakingRef.current = false;
    restartAfterSpeechRef.current = false;
    stopSpeaking();
  };

  const startOver = () => {
    playingRef.current = false;
    restartAfterSpeechRef.current = false;
    stopVoice();
    setPlaying(false);
    lastCompletedRef.current = -1;
    const target = total > 0 ? 1 : 0;
    setRevealed(target);
    if (voiceOn) {
      lastSpokenRef.current = -1;
      setSpeechTick((t) => t + 1);
    }
  };

  const step = (delta: number) => {
    playingRef.current = false;
    restartAfterSpeechRef.current = false;
    setPlaying(false);
    // With voice on, let the current lap finish. The speech effect reads the
    // new lap after the current utterance ends.
    if (!voiceOn) stopVoice();
    setRevealed((n) => Math.max(1, Math.min(total, n + delta)));
  };

  const togglePlay = () => {
    if (playing) {
      playingRef.current = false;
      restartAfterSpeechRef.current = false;
      stopVoice();
      setPlaying(false);
      return;
    }

    const hasSpeech = voiceOn && typeof window !== "undefined" && "speechSynthesis" in window;

    // Pressing play at the end starts the walkthrough again from lap 1.
    if (revealed >= total) {
      if (hasSpeech && speakingRef.current) {
        // Do not cut off the last lap. After it finishes, restart at lap 1.
        restartAfterSpeechRef.current = true;
        playingRef.current = true;
        setPlaying(true);
        return;
      }
      playingRef.current = true;
      lastCompletedRef.current = -1;
      if (voiceOn) {
        lastSpokenRef.current = -1;
        setSpeechTick((t) => t + 1);
      }
      setRevealed(total > 0 ? 1 : 0);
      setPlaying(true);
      return;
    }

    playingRef.current = true;
    setPlaying(true);
    if (voiceOn) {
      if (speakingRef.current) return; // current lap finishes, then advances
      if (lastCompletedRef.current === revealed) {
        // The current lap was already read in full while paused. Continue
        // with the next lap instead of repeating it.
        lastSpokenRef.current = revealed;
        setRevealed(revealed + 1);
        return;
      }
      lastSpokenRef.current = -1;
      setSpeechTick((t) => t + 1);
    }
  };

  const askEngineer = (question: string) => {
    const answer = answerEngineerQuestion(plan, question);
    setExchange({ q: question, a: answer });
    playingRef.current = false;
    setPlaying(false);
    speakLines([answer]);
  };

  const toggleVoice = () => {
    if (voiceOn) {
      stopVoice();
      setVoiceOn(false);
      return;
    }
    // Turning voice on reads the current lap right away. The speech effect
    // runs the full reading and advances only after it finishes.
    lastSpokenRef.current = -1;
    setVoiceOn(true);
    setSpeechTick((t) => t + 1);
  };

  return (
    <div
      style={{
        background: "#14181D",
        border: "1px solid #262B33",
        borderRadius: 6,
        padding: "16px 18px",
        marginBottom: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: TITLE,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#E7EAEE",
            }}
          >
            Race Engineer
          </div>
          <div style={{ fontFamily: MONO, fontSize: 11, color: "#5B6572", marginTop: 2 }}>
            {mode === "recorded"
              ? "radio calls lap by lap · pace, lap data, tyres, fuel and stops"
              : "live UDP calls · fuel, gaps, tyres, stops, safety car, weather"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {(["recorded", "live"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              title={
                m === "recorded"
                  ? "Radio calls for this recorded session"
                  : "Live calls from the live UDP feed (same feed as the Live Race Director)"
              }
              style={{
                ...buttonStyle,
                borderColor: mode === m ? "#00B8D9" : "#262B33",
                color: mode === m ? "#00B8D9" : "#9AA3AF",
                fontWeight: mode === m ? 700 : 400,
              }}
            >
              {m === "recorded" ? "Recorded" : "Live"}
            </button>
          ))}
          <label
            style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: "#5B6572" }}
            title="Time lost in the pit lane per stop. Default 22.0s; change it to your league's pit loss."
          >
            Pit loss (s)
            <input
              inputMode="decimal"
              value={pitLossInput}
              onChange={(e) => setPitLossInput(e.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="22"
              style={{ ...inputStyle, width: 50 }}
            />
          </label>
        </div>
        {mode === "recorded" && total > 0 && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", width: "100%" }}>
            <label
              style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: "#5B6572" }}
              title="Total laps in the race, to compare tyre life and fuel with the finish"
            >
              Race laps
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={raceLapsInput}
                onChange={(e) => setRaceLapsInput(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="e.g. 57"
                style={{
                  width: 58,
                  background: "#0B0E11",
                  color: "#E7EAEE",
                  border: "1px solid #262B33",
                  borderRadius: 4,
                  padding: "5px 6px",
                  fontFamily: MONO,
                  fontSize: 11,
                }}
              />
            </label>
            <button onClick={startOver} style={buttonStyle} title="Start again from lap 1">
              Start over
            </button>
            <button
              onClick={() => step(-1)}
              style={buttonStyle}
              disabled={revealed <= 1}
              title="Previous lap"
            >
              Prev
            </button>
            <button
              onClick={togglePlay}
              style={{
                ...buttonStyle,
                background: "#00B8D9",
                borderColor: "#00B8D9",
                color: "#0B0E11",
                fontWeight: 700,
                minWidth: 64,
              }}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button
              onClick={() => step(1)}
              style={buttonStyle}
              disabled={revealed >= total}
              title="Next lap"
            >
              Next
            </button>
            <button
              onClick={toggleVoice}
              aria-pressed={voiceOn}
              style={{
                ...buttonStyle,
                borderColor: voiceOn ? "#00B8D9" : "#262B33",
                color: voiceOn ? "#00B8D9" : "#9AA3AF",
              }}
              title={voiceOn ? "Turn read-aloud off" : "Read every call and lap data aloud in this browser"}
            >
              Voice {voiceOn ? "on" : "off"}
            </button>
            <VoiceMicButton
              label="Ask"
              shareToken={shareToken}
              onText={askEngineer}
              title="Talk to the engineer: best lap, tyres, fuel, pit plan, lap N or lap data"
            />
            <span style={{ fontFamily: MONO, fontSize: 11, color: "#5B6572" }}>
              Lap {currentLapNum} · {Math.min(revealed, total)}/{total}
            </span>
          </div>
        )}
      </div>

      {mode === "live" ? (
        <LiveEngineerView
          pitLossSeconds={pitLossSeconds}
          fuelPerLapKg={liveFuelPerLap}
          fuelInput={liveFuelInput}
          onFuelInput={setLiveFuelInput}
        />
      ) : (
        <>
      {exchange && (
        <div
          style={{
            background: "#0B0E11",
            border: "1px solid #262B33",
            borderRadius: 4,
            padding: "8px 10px",
            marginBottom: 10,
            fontFamily: MONO,
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          <div style={{ color: "#5B6572" }}>You: {exchange.q}</div>
          <div style={{ color: "#00B8D9" }}>Engineer: {exchange.a}</div>
        </div>
      )}

      {total === 0 || plan.calls.length === 0 ? (
        <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>
          No completed laps with data in this session to engineer from.
        </div>
      ) : (
        <>
          <div
            ref={feedRef}
            style={{
              maxHeight: 320,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 6,
              paddingRight: 4,
            }}
          >
            {visibleCalls.map((call, i) => {
              const color = callColor(call);
              return (
              <div
                key={`${call.lapNum}-${i}`}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "baseline",
                  background: "#0B0E11",
                  borderLeft: `3px solid ${color}`,
                  borderRadius: 4,
                  padding: "7px 10px",
                }}
              >
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 11,
                    color: "#5B6572",
                    minWidth: 34,
                  }}
                >
                  L{call.lapNum}
                </span>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 10,
                    color,
                    minWidth: 48,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  {callLabel(call)}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 12, color: "#E7EAEE", lineHeight: 1.5 }}>
                  {call.text}
                </span>
              </div>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              gap: 14,
              flexWrap: "wrap",
              marginTop: 12,
              fontFamily: MONO,
              fontSize: 11,
              color: "#5B6572",
            }}
          >
            <span>
              Stints:{" "}
              {plan.stints
                .map(
                  (s) =>
                    `L${s.startLap}${s.endLap !== s.startLap ? `–${s.endLap}` : ""} on ${s.compound ?? "unknown"}`
                )
                .join(" · ")}
            </span>
            {plan.bestLap != null && (
              <span>
                Best: {plan.bestLapNum != null ? `L${plan.bestLapNum} · ` : ""}
                {plan.bestLap.toFixed(3)}s
              </span>
            )}
            {plan.averageLap != null && (
              <span>
                Clean avg: {plan.averageLap.toFixed(3)}s{" "}
                {plan.consistency != null
                  ? `(±${plan.consistency.toFixed(3)}s over ${plan.cleanLaps} clean laps)`
                  : `(${plan.cleanLaps} clean lap${plan.cleanLaps === 1 ? "" : "s"}; consistency needs 2 clean laps)`}
              </span>
            )}
            {plan.theoreticalBestLap != null && (
              <span>Theoretical: {plan.theoreticalBestLap.toFixed(3)}s (best sectors)</span>
            )}
            <span>
              Pit loss: {plan.pitLossSeconds.toFixed(1)}s per stop
              {plan.pitStopCostSeconds != null
                ? ` · ${plan.pitStops} stop${plan.pitStops === 1 ? "" : "s"} ≈ ${plan.pitStopCostSeconds.toFixed(1)}s lost`
                : ""}
            </span>
            {plan.rivalDataMissing && (
              <span>
                Undercut and cover calls need gap and rival tyre data, which this recording does not have.
              </span>
            )}
          </div>
        </>
      )}
        </>
      )}
    </div>
  );
}

interface LiveResponse {
  leagues: Array<{ id: string; name: string }>;
  races: LiveRace[];
  serverTime: string;
}

const selectStyle: React.CSSProperties = {
  background: "#0B0E11",
  color: "#E7EAEE",
  border: "1px solid #262B33",
  borderRadius: 4,
  padding: "5px 6px",
  fontFamily: MONO,
  fontSize: 11,
  maxWidth: 220,
};

/**
 * Live mode: polls the same live UDP endpoint the Live Race Director uses
 * (/api/pitboss/telemetry/live) and shows your car's calls from the latest
 * snapshot. No new feed, no stored state.
 */
function LiveEngineerView({
  pitLossSeconds,
  fuelPerLapKg,
  fuelInput,
  onFuelInput,
}: {
  pitLossSeconds: number;
  fuelPerLapKg: number | null;
  fuelInput: string;
  onFuelInput: (v: string) => void;
}) {
  const [data, setData] = useState<LiveResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [raceKey, setRaceKey] = useState<string>("");
  const [carIndex, setCarIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      try {
        const res = await fetch("/api/pitboss/telemetry/live", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          setData(json as LiveResponse);
        }
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) {
          setLoading(false);
          timer = setTimeout(load, 2000);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const races = data?.races ?? [];
  const race = races.find((r) => r.raceKey === raceKey) ?? races[0] ?? null;

  // Pick the driver's own car from the connected-driver names when they match
  // a car name; otherwise start on the first human car.
  useEffect(() => {
    if (!race) return;
    if (carIndex != null && race.cars.some((c) => c.carIndex === carIndex)) return;
    let picked: LiveCar | null = null;
    for (const d of race.connectedDrivers) {
      const name = (d.name ?? "").trim().toLowerCase();
      if (!name) continue;
      const match = race.cars.find((c) => {
        const cn = c.name.trim().toLowerCase();
        return cn.length > 0 && (cn.includes(name) || name.includes(cn));
      });
      if (match) {
        picked = match;
        break;
      }
    }
    if (!picked) picked = race.cars.find((c) => !c.ai) ?? race.cars[0] ?? null;
    setCarIndex(picked ? picked.carIndex : null);
  }, [race, carIndex]);

  const result: LiveEngineerResult | null = useMemo(() => {
    if (!race || carIndex == null) return null;
    return buildLiveEngineer({ race, carIndex, fuelPerLapKg, pitLossSeconds });
  }, [race, carIndex, fuelPerLapKg, pitLossSeconds]);

  const snap = result?.snapshot ?? null;

  return (
    <div>
      {error && (
        <div
          style={{
            background: "#1B1014",
            border: "1px solid #5B1E2A",
            borderRadius: 4,
            padding: "8px 10px",
            marginBottom: 10,
            fontFamily: MONO,
            fontSize: 12,
            color: "#F2A0AE",
          }}
        >
          {error}
        </div>
      )}

      {loading && !data ? (
        <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>Loading live data…</div>
      ) : races.length === 0 ? (
        <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>
          No live sessions right now. When you or a driver in your league has UDP telemetry switched on and a port
          assigned, the session appears here within a few seconds. Live mode needs steward or director access.
        </div>
      ) : race ? (
        <>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
            {races.length > 1 && (
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: "#5B6572" }}>
                Session
                <select value={race.raceKey} onChange={(e) => setRaceKey(e.target.value)} style={selectStyle}>
                  {races.map((r) => (
                    <option key={r.raceKey} value={r.raceKey}>
                      {r.trackName} · {r.sessionTypeLabel}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: "#5B6572" }}>
              My car
              <select
                value={carIndex ?? ""}
                onChange={(e) => setCarIndex(e.target.value === "" ? null : Number(e.target.value))}
                style={selectStyle}
              >
                {race.cars.map((c) => (
                  <option key={c.carIndex} value={c.carIndex}>
                    {c.position ? `P${c.position} ` : ""}
                    {c.raceNumber != null ? `#${c.raceNumber} ` : ""}
                    {c.name}
                    {c.ai ? " (AI)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label
              style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: "#5B6572" }}
              title="Fuel your car burns per lap, in kg. Used to turn the fuel in the tank into laps."
            >
              Fuel per lap (kg)
              <input
                inputMode="decimal"
                value={fuelInput}
                onChange={(e) => onFuelInput(e.target.value.replace(/[^0-9.]/g, ""))}
                placeholder="e.g. 1.8"
                style={{ ...inputStyle, width: 58 }}
              />
            </label>
            <span style={{ fontFamily: MONO, fontSize: 11, color: "#5B6572" }}>
              {race.trackName} · {race.sessionTypeLabel} · {race.weatherLabel} · updated{" "}
              {Math.max(0, Math.round((Date.now() - new Date(race.capturedAt).getTime()) / 1000))}s ago
            </span>
          </div>

          {!result ? (
            <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>
              {race.cars.length === 0 ? "The live snapshot has no car data yet." : "Pick your car to get live calls."}
            </div>
          ) : !result.ok ? (
            <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>
              {result.message ?? "Pick your car to get live calls."}
            </div>
          ) : (
            <>
              {snap && (
                <div
                  style={{
                    display: "flex",
                    gap: 14,
                    flexWrap: "wrap",
                    marginBottom: 12,
                    padding: "8px 10px",
                    background: "#0B0E11",
                    border: "1px solid #262B33",
                    borderRadius: 4,
                    fontFamily: MONO,
                    fontSize: 11,
                    color: "#C7CED6",
                  }}
                >
                  <span>
                    Lap {snap.lapNum || "—"}
                    {snap.totalLaps != null ? `/${snap.totalLaps}` : ""}
                  </span>
                  <span>P{snap.position ?? "—"}</span>
                  <span>Ahead: {snap.gapAheadS != null ? `${snap.gapAheadS.toFixed(1)}s` : "—"}</span>
                  <span>Behind: {snap.gapBehindS != null ? `${snap.gapBehindS.toFixed(1)}s` : "—"}</span>
                  <span>
                    Tyres: {snap.tyre ?? "—"}
                    {snap.tyreAgeLaps != null ? ` (${snap.tyreAgeLaps})` : ""}
                  </span>
                  <span>
                    Fuel: {snap.fuelKg != null ? `${snap.fuelKg.toFixed(1)} kg` : "—"}
                    {snap.fuelLaps != null ? ` · ${snap.fuelLaps.toFixed(1)} laps` : ""}
                  </span>
                  <span>
                    {snap.weatherLabel} · {snap.flag === "none" ? "track clear" : `${snap.flag} flag`}
                    {snap.safetyCar ? ` · ${snap.safetyCar}` : ""}
                  </span>
                  <span>Pit loss: {result.pitLossSeconds.toFixed(1)}s</span>
                </div>
              )}

              {result.calls.length === 0 ? (
                <div style={{ fontFamily: MONO, fontSize: 12, color: "#5B6572" }}>
                  No live calls yet.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {result.calls.map((call, i) => {
                    const color = callColor(call);
                    return (
                      <div
                        key={`${call.text}-${i}`}
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "baseline",
                          background: "#0B0E11",
                          borderLeft: `3px solid ${color}`,
                          borderRadius: 4,
                          padding: "7px 10px",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: MONO,
                            fontSize: 11,
                            color: "#5B6572",
                            minWidth: 34,
                          }}
                        >
                          L{call.lapNum}
                        </span>
                        <span
                          style={{
                            fontFamily: MONO,
                            fontSize: 10,
                            color,
                            minWidth: 48,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {callLabel(call)}
                        </span>
                        <span style={{ fontFamily: MONO, fontSize: 12, color: "#E7EAEE", lineHeight: 1.5 }}>
                          {call.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  );
}
