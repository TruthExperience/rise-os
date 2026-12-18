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
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () => () => {
      sessionRef.current?.destroy();
      sessionRef.current = null;
    },
    []
  );

  async function toggle() {
    if (disabled || status === "transcribing") return;

    if (status === "recording") {
      setStatus("transcribing");
      setError(null);
      try {
        const text = await sessionRef.current!.stopRecordingAndTranscribe();
        sessionRef.current = null;
        setStatus("idle");
        const trimmed = text.trim();
        if (trimmed) onText(trimmed);
        else setError("I did not catch any words. Try again.");
      } catch (err) {
        sessionRef.current?.destroy();
        sessionRef.current = null;
        setStatus("idle");
        setError(err instanceof Error ? err.message : "Could not transcribe that.");
      }
      return;
    }

    stopSpeaking();
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot use the microphone.");
      }
      const session = new PitBossOmniSession({
        transcribeEndpoint: shareToken
          ? `/api/pitboss/voice/transcribe?share_token=${encodeURIComponent(shareToken)}`
          : undefined,
      });
      await session.startRecording();
      sessionRef.current = session;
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

  const active = status === "recording";
  const text =
    status === "recording" ? "Stop" : status === "transcribing" ? "Transcribing…" : `🎤 ${label}`;

  return (
    <span style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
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
      {error && (
        <span
          role="alert"
          style={{
            fontFamily: className ? undefined : "'JetBrains Mono', monospace",
            fontSize: 11,
            color: "#FF5C77",
          }}
        >
          {error}
        </span>
      )}
    </span>
  );
}
