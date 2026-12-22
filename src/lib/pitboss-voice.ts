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
  /** Called when the recording hits recordingMaxMs and stops by itself. */
  onAutoStop?: () => void;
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
  private capped = false;
  // The finished recording. Kept after a failed transcription so the same
  // audio can be sent again with the Retry action.
  private finalizedBlob: Blob | null = null;
  private stopWaiters: Array<(blob: Blob) => void> = [];

  constructor(options: PitBossOmniSessionOptions = {}) {
    this.options = {
      wakePhrase: (options.wakePhrase ?? 'hey pitboss').toLowerCase(),
      recordingMaxMs: options.recordingMaxMs ?? 60000,
      mimeType: options.mimeType ?? 'audio/webm',
      transcribeEndpoint: options.transcribeEndpoint ?? TRANSCRIBE_ENDPOINT,
      onAutoStop: options.onAutoStop ?? (() => {}),
    };
  }

  get isWakeListening(): boolean {
    return this.wakeListening;
  }

  get isRecording(): boolean {
    return this.recorder?.state === 'recording';
  }

  /** Length of the recording cap, so the UI can show time left. */
  get recordingMaxMs(): number {
    return this.options.recordingMaxMs;
  }

  /** True when a finished recording is held and can be sent again. */
  get hasAudioToSend(): boolean {
    return !!this.finalizedBlob && this.finalizedBlob.size > 0;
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
    this.finalizedBlob = null;
    this.capped = false;
    this.stopWaiters = [];
    // Safari and some Chrome builds do not support audio/webm. Fall back to
    // the browser's default recording type rather than throwing.
    const supported = [this.options.mimeType, 'audio/webm', 'audio/mp4'].find(
      (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(t)
    );
    const recorder = supported
      ? new MediaRecorder(this.mediaStream, { mimeType: supported })
      : new MediaRecorder(this.mediaStream);
    this.recorder = recorder;
    this.recordedType = recorder.mimeType || supported || this.options.mimeType;
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    // Set onstop before start. When the cap stopped the recorder earlier,
    // stop() on the inactive recorder fired no event and a later Stop click
    // waited forever. Now every stop ends in finalizeRecording().
    recorder.onstop = () => this.finalizeRecording();
    recorder.start();

    // Safety cap in case stopRecording is never called (e.g. a dropped UI event).
    this.capTimer = setTimeout(() => {
      this.capTimer = null;
      if (this.recorder && this.recorder.state === 'recording') {
        this.capped = true;
        this.recorder.stop();
      }
    }, this.options.recordingMaxMs);
  }

  private finalizeRecording(): void {
    if (this.capTimer) {
      clearTimeout(this.capTimer);
      this.capTimer = null;
    }
    const blob = new Blob(this.chunks, { type: this.recordedType });
    this.finalizedBlob = blob;

    const stream = this.mediaStream;
    this.mediaStream = null;
    stream?.getTracks().forEach((t) => t.stop());
    this.recorder = null;

    const waiters = this.stopWaiters;
    this.stopWaiters = [];
    for (const resolve of waiters) resolve(blob);

    if (this.capped) {
      this.capped = false;
      this.options.onAutoStop();
    }
  }

  private stopRecording(): Promise<Blob> {
    // Already finished by the cap or an earlier stop: send the same audio.
    if (this.finalizedBlob) return Promise.resolve(this.finalizedBlob);

    const recorder = this.recorder;
    if (!recorder) return Promise.resolve(new Blob());

    return new Promise((resolve) => {
      this.stopWaiters.push(resolve);
      if (recorder.state === 'inactive') {
        // stop() was called and onstop is still on its way. Wait for it, so
        // the last audio chunk is included.
        return;
      }
      try {
        recorder.stop();
      } catch {
        this.finalizeRecording();
      }
    });
  }

  /**
   * Stops the current recording and sends the audio to the server for
   * Whisper transcription. Returns the transcribed text. The audio stays in
   * the session after a failure, so a retry sends it again.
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

  /** Tears down all active listeners and media resources. Discards audio. */
  destroy(): void {
    this.stopWakeWordListening();
    if (this.capTimer) {
      clearTimeout(this.capTimer);
      this.capTimer = null;
    }
    const recorder = this.recorder;
    if (recorder) {
      recorder.onstop = null;
      if (recorder.state === 'recording') {
        try {
          recorder.stop();
        } catch {
          // Already inactive.
        }
      }
    }
    this.recorder = null;
    this.capped = false;
    this.chunks = [];
    this.finalizedBlob = null;
    const waiters = this.stopWaiters;
    this.stopWaiters = [];
    for (const resolve of waiters) resolve(new Blob());
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
  }
}
