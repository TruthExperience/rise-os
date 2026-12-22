// Automated test for the voice feedback path (src/lib/pitboss-voice.ts).
// Runs with plain Node: `npm run test:voice`.
//
// The browser APIs (MediaRecorder, getUserMedia, fetch) are faked here. The
// fake MediaRecorder copies Chromium: stop() on an inactive recorder returns
// without throwing and without firing onstop. That is the behaviour that
// left the old mic button on "Transcribing…" forever after the recording cap.

import test from 'node:test';
import assert from 'node:assert/strict';
import { PitBossOmniSession } from '../src/lib/pitboss-voice.ts';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function installFakes({ fetchImpl } = {}) {
  const state = { trackStopped: false, fetchCalls: [], recorderStops: 0 };

  class FakeMediaRecorder {
    static isTypeSupported(type) {
      return type === 'audio/webm' || type === 'audio/mp4';
    }
    constructor(stream, options = {}) {
      this.stream = stream;
      this.mimeType = options.mimeType ?? 'audio/webm';
      this.state = 'inactive';
      this.ondataavailable = null;
      this.onstop = null;
    }
    start() {
      this.state = 'recording';
    }
    stop() {
      // Same as Chromium: a second stop on an inactive recorder does nothing.
      if (this.state === 'inactive') return;
      this.state = 'inactive';
      state.recorderStops += 1;
      setTimeout(() => {
        const chunk = new Blob([new Uint8Array([1, 2, 3, 4])], { type: this.mimeType });
        this.ondataavailable?.({ data: chunk });
        this.onstop?.();
      }, 5);
    }
  }

  globalThis.MediaRecorder = FakeMediaRecorder;

  const stream = {
    getTracks: () => [
      {
        stop() {
          state.trackStopped = true;
        },
      },
    ],
  };
  const mediaDevices = { getUserMedia: async () => stream };

  if (!globalThis.navigator) {
    Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
  }
  Object.defineProperty(globalThis.navigator, 'mediaDevices', {
    value: mediaDevices,
    configurable: true,
    writable: true,
  });

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    state.fetchCalls.push({ url, init });
    if (fetchImpl) return fetchImpl(url, init, state.fetchCalls.length);
    return {
      ok: true,
      status: 200,
      json: async () => ({ text: 'loose on exit' }),
    };
  };

  return {
    state,
    restore() {
      globalThis.fetch = originalFetch;
    },
  };
}

test('manual stop sends the audio and returns the text', async () => {
  const fakes = installFakes();
  try {
    const session = new PitBossOmniSession({ recordingMaxMs: 5000 });
    await session.startRecording();
    await sleep(15);

    const text = await session.stopRecordingAndTranscribe();

    assert.equal(text, 'loose on exit');
    assert.equal(fakes.state.fetchCalls.length, 1);
    const body = fakes.state.fetchCalls[0].init.body;
    const audio = body.get('audio');
    assert.ok(audio instanceof Blob);
    assert.ok(audio.size > 0);
    assert.equal(fakes.state.trackStopped, true);
  } finally {
    fakes.restore();
  }
});

test('a recording that hits the cap still transcribes', async () => {
  const fakes = installFakes();
  try {
    let autoStops = 0;
    const session = new PitBossOmniSession({
      recordingMaxMs: 30,
      onAutoStop: () => {
        autoStops += 1;
      },
    });
    await session.startRecording();
    await sleep(80);

    assert.equal(autoStops, 1);
    assert.equal(session.isRecording, false);

    const text = await session.stopRecordingAndTranscribe();

    assert.equal(text, 'loose on exit');
    assert.equal(fakes.state.fetchCalls.length, 1);
  } finally {
    fakes.restore();
  }
});

test('a failed transcription keeps the audio for retry', async () => {
  const fakes = installFakes({
    fetchImpl: async (_url, _init, callNumber) => {
      if (callNumber === 1) throw new Error('offline');
      return {
        ok: true,
        status: 200,
        json: async () => ({ text: 'understeer into hairpins' }),
      };
    },
  });
  try {
    const session = new PitBossOmniSession({ recordingMaxMs: 5000 });
    await session.startRecording();
    await sleep(15);

    await assert.rejects(() => session.stopRecordingAndTranscribe(), /offline/);
    assert.equal(session.hasAudioToSend, true);

    const text = await session.stopRecordingAndTranscribe();

    assert.equal(text, 'understeer into hairpins');
    assert.equal(fakes.state.fetchCalls.length, 2);
  } finally {
    fakes.restore();
  }
});

test('cancel during recording drops the audio and sends nothing', async () => {
  const fakes = installFakes();
  try {
    const session = new PitBossOmniSession({ recordingMaxMs: 5000 });
    await session.startRecording();
    await sleep(15);

    session.destroy();

    assert.equal(session.isRecording, false);
    assert.equal(session.hasAudioToSend, false);
    assert.equal(fakes.state.trackStopped, true);
    assert.equal(fakes.state.fetchCalls.length, 0);
  } finally {
    fakes.restore();
  }
});
