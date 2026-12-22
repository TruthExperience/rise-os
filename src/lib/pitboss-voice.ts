// Browser-only client for wake-word listening, voice capture, and
// server-side Whisper transcription via Groq.
// Must be used from a 'use client' component.
//
// Wake-word detection uses the browser's free, built-in SpeechRecognition
// API (continuous mode) rather than a paid SDK like Picovoice — consistent
// with this project's free-first approach. Once the wake phrase is heard,
// recognition stops and a real MediaRecorder capture begins for the actual
// command, which is sent server-side to Groq's Whisper endpoint via
// /api/pitboss/voice/transcribe (so GROQ_API_KEY never touches the browser).
//
// Browser support note: SpeechRecognition is well-supported in Chrome/Edge
// but not in Firefox and has partial support in Safari.

export interface PitBossOmniSessionOptions {
  wakePhrase?: string;
  recordingMaxMs?: number; // safety cap on command recording length
  mimeType?: string; // MediaRecorder mimeType
  transcribeEndpoint?: string; // defaults to TRANSCRIBE_ENDPOINT
}

const TRANSCRIBE_ENDPOINT = '/api/pitboss/voice/transcribe';

export const TRANSCRIBE_TIMEOUT_MS = 45000;

type SpeechRecognitionCtor = new () => SpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  return (
    (window as any).SpeechRecognition ??
    (window as any).webkitSpeechRecognition ??
    null
  );
}

export class PitBossOmniSession {
  private options: Required<PitBossOmniSessionOptions>;
  private recognition: SpeechRecognition | null = null;
  private mediaStream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private recordedType = 'audio/webm';
  private wakeListening = false;
  private capTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(options: PitBossOmniSessionOptions = {}) {
    this.options = {
      wakePhrase: (options.wakePhrase ?? 'hey pitboss').toLowerCase(),
      recordingMaxMs: options.recordingMaxMs ?? 60000,
      mimeType: options.mimeType ?? 'audio/webm',
      transcribeEndpoint: options.transcribeEndpoint ?? TRANSCRIBE_ENDPOINT,
    };
  }

  get isWakeListening(): boolean {
    return this.wakeListening;
  }

  get isRecording(): boolean {
    return this.recorder?.state === 'recording';
  }

  /**
   * Starts continuous, free wake-word listening using the browser's
   * built-in SpeechRecognition. Calls onWake() once the configured wake
   * phrase is heard, then stops listening (call this again to re-arm it).
   */
  startWakeWordListening(onWake: () => void, onError?: (err: Error) => void): void {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      throw new Error(
        'SpeechRecognition is not supported in this browser — wake-word listening unavailable.'
      );
    }
    if (this.wakeListening) return;

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript.toLowerCase();
        if (transcript.includes(this.options.wakePhrase)) {
          this.stopWakeWordListening();
          onWake();
          return;
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.wakeListening = false;
      onError?.(new Error(`Wake-word recognition error: ${event.error}`));
    };

    // Browsers auto-stop SpeechRecognition after a period of silence —
    // restart automatically to keep wake-word listening continuous.
    recognition.onend = () => {
      if (this.wakeListening) recognition.start();
    };

    this.recognition = recognition;
    this.wakeListening = true;
    recognition.start();
  }

  stopWakeWordListening(): void {
    this.wakeListening = false;
    this.recognition?.stop();
    this.recognition = null;
  }

  /** Starts recording the actual voice command via MediaRecorder. */
  async startRecording(): Promise<void> {
    if (this.recorder?.state === 'recording') return;

    this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.chunks = [];
    // Safari and some Chrome builds do not support audio/webm. Fall back to
    // the browser's default recording type rather than throwing.
    const supported = [this.options.mimeType, 'audio/webm', 'audio/mp4'].find(
      (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(t)
    );
    this.recorder = supported
      ? new MediaRecorder(this.mediaStream, { mimeType: supported })
      : new MediaRecorder(this.mediaStream);
    this.recordedType = this.recorder.mimeType || supported || this.options.mimeType;
    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.recorder.start();

    // Safety cap in case stopRecording is never called (e.g. a dropped UI event).
    this.capTimer = setTimeout(() => {
      if (this.recorder?.state === 'recording') this.recorder.stop();
    }, this.options.recordingMaxMs);
  }

  private stopRecording(): Promise<Blob> {
    return new Promise((resolve) => {
      const recorder = this.recorder;
      if (!recorder) return resolve(new Blob());
      const finish = () => {
        if (this.capTimer) {
          clearTimeout(this.capTimer);
          this.capTimer = null;
        }
        const blob = new Blob(this.chunks, { type: this.recordedType });
        this.mediaStream?.getTracks().forEach((t) => t.stop());
        this.mediaStream = null;
        this.recorder = null;
        resolve(blob);
      };
      // The safety cap may have already stopped the recorder. Then onstop
      // will not fire again, so resolve with the audio we already have.
      if (recorder.state === 'inactive') return finish();
      recorder.onstop = finish;
      recorder.stop();
    });
  }

  /**
   * Stops the current recording and sends the audio to the server for
   * Whisper transcription. Returns the transcribed text.
   */
  async stopRecordingAndTranscribe(): Promise<string> {
    const blob = await this.stopRecording();
    if (blob.size === 0) {
      throw new Error('No audio captured — was startRecording() called first?');
    }

    const formData = new FormData();
    const ext = this.recordedType.includes('mp4') ? 'm4a' : 'webm';
    formData.append('audio', blob, `command.${ext}`);

    // Without a timeout a stalled request left the button on "Transcribing…"
    // forever.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS);
    try {
      const res = await fetch(this.options.transcribeEndpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      let data: { text?: string; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        // Not JSON (for example a gateway timeout page).
      }
      if (data.error) {
        throw new Error(`Transcription failed: ${data.error}`);
      }
      if (!res.ok) {
        throw new Error(`Transcription failed (${res.status})`);
      }

      return data.text ?? '';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Transcription timed out. Check your connection and try again.');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Tears down all active listeners and media resources. */
  destroy(): void {
    this.stopWakeWordListening();
    if (this.capTimer) {
      clearTimeout(this.capTimer);
      this.capTimer = null;
    }
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
    this.recorder = null;
  }
}
