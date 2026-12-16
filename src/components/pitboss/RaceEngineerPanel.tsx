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
  type EngineerCallLevel,
} from "@/lib/pitboss/race-engineer";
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
}: {
  session: TelemetrySession;
  shareToken?: string;
}) {
  const plan = useMemo(
    () => buildRaceEngineer(engineerLapsFromSession(session)),
    [session]
  );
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
  const lastSpokenRef = useRef(revealed);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const currentLapNum = total > 0 ? lapNums[Math.min(Math.max(revealed, 1), total) - 1] : null;
  const visibleCalls = useMemo(
    () => (currentLapNum == null ? [] : plan.calls.filter((c) => c.lapNum <= currentLapNum)),
    [plan.calls, currentLapNum]
  );

  // Auto-advance one lap at a time while playing.
  useEffect(() => {
    if (!playing) return;
    if (revealed >= total) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setRevealed((n) => Math.min(total, n + 1)), PLAY_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [playing, revealed, total]);

  // Read the new lap's calls aloud when stepping with voice on. Turning voice
  // on reads the current lap directly in toggleVoice, then marks it as spoken
  // here so it is not read twice.
  useEffect(() => {
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) {
      lastSpokenRef.current = revealed;
      return;
    }
    if (lastSpokenRef.current === revealed) return;
    lastSpokenRef.current = revealed;
    if (currentLapNum == null) return;
    speakLines(plan.calls.filter((c) => c.lapNum === currentLapNum).map((c) => c.text));
  }, [revealed, voiceOn, currentLapNum, plan.calls]);

  // Stop any speech when the panel goes away.
  useEffect(() => () => stopSpeaking(), []);

  // Keep the newest calls in view while stepping.
  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [revealed]);

  const stopVoice = () => stopSpeaking();

  const startOver = () => {
    stopVoice();
    setPlaying(false);
    const target = total > 0 ? 1 : 0;
    setRevealed(target);
    // If we are already on lap 1 the step effect will not run, so read it here.
    if (voiceOn && revealed === target && lapNums[0] != null) {
      lastSpokenRef.current = target;
      speakLines(plan.calls.filter((c) => c.lapNum === lapNums[0]).map((c) => c.text));
    }
  };

  const step = (delta: number) => {
    setPlaying(false);
    stopVoice();
    setRevealed((n) => Math.max(1, Math.min(total, n + delta)));
  };

  const togglePlay = () => {
    if (playing) {
      stopVoice();
      setPlaying(false);
      return;
    }
    // Pressing play at the end starts the walkthrough again from lap 1.
    if (revealed >= total) setRevealed(total > 0 ? 1 : 0);
    setPlaying(true);
  };

  const speakCurrentLap = () => {
    const lines =
      currentLapNum == null
        ? []
        : plan.calls.filter((c) => c.lapNum === currentLapNum).map((c) => c.text);
    // Make sure the latest advice or action the engineer noticed is spoken too,
    // even when it landed on an earlier lap than the one on screen.
    const latestAdvice = [...plan.calls].reverse().find((c) => c.level !== "info");
    if (latestAdvice && !lines.includes(latestAdvice.text)) lines.push(latestAdvice.text);
    if (lines.length > 0) speakLines(lines);
  };

  const askEngineer = (question: string) => {
    const answer = answerEngineerQuestion(plan, question);
    setExchange({ q: question, a: answer });
    speakLines([answer]);
  };

  const toggleVoice = () => {
    if (voiceOn) {
      stopVoice();
      setVoiceOn(false);
      return;
    }
    // Turning voice on should read the lap on screen right away, not wait for
    // the next step. Mark it as spoken so the step effect does not read it twice.
    lastSpokenRef.current = revealed;
    setVoiceOn(true);
    speakCurrentLap();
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
            radio calls lap by lap · pace, tyres, fuel and stops
          </div>
        </div>
        {total > 0 && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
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
              title={voiceOn ? "Turn read-aloud off" : "Read the calls aloud in this browser"}
            >
              Voice {voiceOn ? "on" : "off"}
            </button>
            <VoiceMicButton
              label="Ask"
              shareToken={shareToken}
              onText={askEngineer}
              title="Talk to the engineer: best lap, tyres, fuel, pit plan, lap N"
            />
            <span style={{ fontFamily: MONO, fontSize: 11, color: "#5B6572" }}>
              Lap {currentLapNum} · {Math.min(revealed, total)}/{total}
            </span>
          </div>
        )}
      </div>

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
            {visibleCalls.map((call, i) => (
              <div
                key={`${call.lapNum}-${i}`}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "baseline",
                  background: "#0B0E11",
                  borderLeft: `3px solid ${LEVEL_COLOR[call.level]}`,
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
                    color: LEVEL_COLOR[call.level],
                    minWidth: 48,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  {LEVEL_LABEL[call.level]}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 12, color: "#E7EAEE", lineHeight: 1.5 }}>
                  {call.text}
                </span>
              </div>
            ))}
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
          </div>
        </>
      )}
    </div>
  );
}
