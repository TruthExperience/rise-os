// Browser text-to-speech helpers shared by the race engineer, coach and voice
// answers. Safe to import from client components only.

// Kept at module level so the browser does not garbage-collect an utterance
// while it is still queued to be spoken (a known Chrome bug).
let pendingUtterances: SpeechSynthesisUtterance[] = [];
let speechToken = 0;
let cancelActive: (() => void) | null = null;

export function speakLines(lines: string[], onDone?: (completed: boolean) => void) {
  // Tell the caller of any speech we replace that it did not finish, so it can
  // clear its speaking state without moving to the next lap.
  if (cancelActive) {
    const cancel = cancelActive;
    cancelActive = null;
    cancel();
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onDone?.(false);
    return;
  }
  const synth = window.speechSynthesis;
  speechToken++;
  const token = speechToken;
  synth.cancel();
  pendingUtterances = [];
  if (synth.paused) synth.resume();
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang === "en-GB") ?? voices.find((v) => v.lang.startsWith("en"));
  let done = false;
  let firstStarted = false;
  let noStartTimer: ReturnType<typeof setTimeout> | null = null;
  let endWatchdog: ReturnType<typeof setTimeout> | null = null;
  const clearTimers = () => {
    if (noStartTimer) {
      clearTimeout(noStartTimer);
      noStartTimer = null;
    }
    if (endWatchdog) {
      clearTimeout(endWatchdog);
      endWatchdog = null;
    }
  };
  const finish = (completed: boolean) => {
    if (done || token !== speechToken) return;
    done = true;
    clearTimers();
    if (cancelActive) cancelActive = null;
    onDone?.(completed);
  };
  cancelActive = () => finish(false);
  if (lines.length === 0) {
    finish(true);
    return;
  }
  const lastIndex = lines.length - 1;
  lines.forEach((line, index) => {
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 1.05;
    utterance.lang = "en-GB";
    if (voice) utterance.voice = voice;
    utterance.onerror = () => {
      finish(false);
      if (token === speechToken) synth.cancel();
    };
    utterance.onstart = () => {
      if (index === 0) {
        firstStarted = true;
        if (noStartTimer) {
          clearTimeout(noStartTimer);
          noStartTimer = null;
        }
      }
      if (index === lastIndex) {
        if (endWatchdog) clearTimeout(endWatchdog);
        const words = line.trim().split(/\s+/).filter(Boolean).length;
        const limitMs = Math.max(10_000, words * 450 + 8000);
        endWatchdog = setTimeout(() => {
          const stillSpeaking = synth.speaking || synth.pending;
          finish(!stillSpeaking && firstStarted);
          if (token === speechToken && stillSpeaking) synth.cancel();
        }, limitMs);
      }
    };
    if (index === 0) {
      // If the engine never starts the first line, release the caller instead
      // of leaving the panel stuck in a speaking state.
      noStartTimer = setTimeout(() => {
        finish(false);
        if (token === speechToken) synth.cancel();
      }, 5000);
    }
    if (index === lastIndex) {
      utterance.onend = () => finish(firstStarted);
    }
    pendingUtterances.push(utterance);
    synth.speak(utterance);
  });
}

export function stopSpeaking() {
  if (cancelActive) {
    const cancel = cancelActive;
    cancelActive = null;
    cancel();
  }
  speechToken++;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
