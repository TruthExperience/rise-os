// Browser text-to-speech helpers shared by the race engineer, coach and voice
// answers. Safe to import from client components only.

// Kept at module level so the browser does not garbage-collect an utterance
// while it is still queued to be spoken (a known Chrome bug).
let pendingUtterances: SpeechSynthesisUtterance[] = [];

export function speakLines(lines: string[]) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  pendingUtterances = [];
  if (synth.paused) synth.resume();
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang === "en-GB") ?? voices.find((v) => v.lang.startsWith("en"));
  for (const line of lines) {
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 1.05;
    utterance.lang = "en-GB";
    if (voice) utterance.voice = voice;
    pendingUtterances.push(utterance);
    synth.speak(utterance);
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
