"use client";

// Push-to-talk mic button: records while active, stops on the second click,
// transcribes through /api/pitboss/voice/transcribe (Whisper on the server),
// and hands the text to onText. Any speech that is playing is stopped first so
// the mic does not pick up the engineer or coach voice.

import { useEffect, useRef, useState } from "react";
import { PitBossOmniSession } from "@/lib/pitboss-voice";
import { stopSpeaking } from "@/lib/pitboss/browser-speech";

type Status = "idle" | "recording" | "transcribing";

const DEFAULT_STYLE: React.CSSProperties = {
  background: "transparent",
  color: "#E7EAEE",
  border: "1px solid #262B33",
  borderRadius: 4,
  padding: "6px 10px",
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 12,
  cursor: "pointer",
};

function formatClock(ms: number, mode: "floor" | "ceil" = "ceil") {
  const total = Math.max(0, mode === "floor" ? Math.floor(ms / 1000) : Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function VoiceMicButton({
  onText,
  label = "Talk",
  title,
  disabled = false,
  className,
  shareToken,
}: {
  onText: (text: string) => void;
  label?: string;
  title?: string;
  disabled?: boolean;
  className?: string;
  /** Present on a shared engineer link, so transcription works without sign-in. */
  shareToken?: string;
}) {
  const sessionRef = useRef<PitBossOmniSession | null>(null);
  const startedAtRef = useRef(0);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [maxMs, setMaxMs] = useState(60000);

  useEffect(
    () => () => {
      sessionRef.current?.destroy();
      sessionRef.current = null;
    },
    []
  );

  // Tick the recording timer while the mic is open.
  useEffect(() => {
    if (status !== "recording") return;
    const id = setInterval(() => setElapsedMs(Date.now() - startedAtRef.current), 250);
    return () => clearInterval(id);
  }, [status]);

  async function transcribe(session: PitBossOmniSession) {
    setStatus("transcribing");
    setError(null);
    try {
      const text = await session.stopRecordingAndTranscribe();
      session.destroy();
      if (sessionRef.current === session) sessionRef.current = null;
      setCanRetry(false);
      setNotice(null);
      setStatus("idle");
      const trimmed = text.trim();
      if (trimmed) onText(trimmed);
      else setError("I did not catch any words. Try again.");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not transcribe that.");
      // Keep the session and its audio when the recording exists, so the
      // Retry action can send the same words again.
      if (session.hasAudioToSend) {
        setCanRetry(true);
      } else {
        session.destroy();
        if (sessionRef.current === session) sessionRef.current = null;
        setCanRetry(false);
      }
    }
  }

  async function startRecording() {
    stopSpeaking();
    setError(null);
    setNotice(null);
    setCanRetry(false);
    sessionRef.current?.destroy();
    sessionRef.current = null;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot use the microphone.");
      }
      const session = new PitBossOmniSession({
        transcribeEndpoint: shareToken
          ? `/api/pitboss/voice/transcribe?share_token=${encodeURIComponent(shareToken)}`
          : undefined,
        onAutoStop: () => {
          setNotice(
            `Recording reached the ${formatClock(session.recordingMaxMs)} limit. Sending it now.`
          );
          void transcribe(session);
        },
      });
      await session.startRecording();
      sessionRef.current = session;
      startedAtRef.current = Date.now();
      setMaxMs(session.recordingMaxMs);
      setElapsedMs(0);
      setStatus("recording");
    } catch (err) {
      sessionRef.current?.destroy();
      sessionRef.current = null;
      setStatus("idle");
      setError(
        err instanceof Error
          ? err.message
          : "Could not start the microphone. Check your browser permission."
      );
    }
  }

  async function toggle() {
    if (disabled || status === "transcribing") return;

    if (status === "recording") {
      const session = sessionRef.current;
      if (session) await transcribe(session);
      return;
    }

    await startRecording();
  }

  function cancelRecording() {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    setStatus("idle");
    setElapsedMs(0);
    setNotice(null);
    setError(null);
    setCanRetry(false);
  }

  function retryTranscription() {
    const session = sessionRef.current;
    if (!session) {
      setCanRetry(false);
      return;
    }
    setNotice(null);
    void transcribe(session);
  }

  const active = status === "recording";
  const text =
    status === "recording" ? "Stop" : status === "transcribing" ? "Transcribing…" : `🎤 ${label}`;
  const remainingMs = Math.max(0, maxMs - elapsedMs);
  const smallTextStyle: React.CSSProperties = {
    fontFamily: className ? undefined : "'JetBrains Mono', monospace",
    fontSize: 11,
  };

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <button
          type="button"
          onClick={toggle}
          disabled={disabled || status === "transcribing"}
          title={title ?? "Tap to speak, tap again to stop"}
          aria-pressed={active}
          className={className}
          style={className ? undefined : { ...DEFAULT_STYLE, opacity: disabled ? 0.5 : 1 }}
        >
          {text}
        </button>
        {active && (
          <button
            type="button"
            onClick={cancelRecording}
            title="Stop without sending this recording"
            className={className}
            style={className ? undefined : DEFAULT_STYLE}
          >
            Cancel
          </button>
        )}
      </span>
      {active && (
        <span role="timer" aria-live="off" style={{ ...smallTextStyle, color: "#9AA4B2" }}>
          {formatClock(elapsedMs, "floor")} recorded · {formatClock(remainingMs)} left
        </span>
      )}
      {notice && (
        <span role="status" style={{ ...smallTextStyle, color: "#F5C26B" }}>
          {notice}
        </span>
      )}
      {error && (
        <span role="alert" style={{ ...smallTextStyle, color: "#FF5C77" }}>
          {error}
        </span>
      )}
      {canRetry && !active && status !== "transcribing" && (
        <button
          type="button"
          onClick={retryTranscription}
          disabled={disabled}
          title="Send the same recording again"
          className={className}
          style={className ? undefined : DEFAULT_STYLE}
        >
          Retry transcription
        </button>
      )}
    </span>
  );
}
