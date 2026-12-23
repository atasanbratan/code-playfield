// Original quiet synthesized music and sound effects. No external audio files.
const melody = [261.63, 329.63, 392, 440, 392, 329.63, 293.66, 349.23, 440, 523.25, 392, 349.23];
const chords = [[130.81, 164.81, 196], [110, 130.81, 164.81], [87.31, 130.81, 174.61], [98, 146.83, 196]];

export function createAudio(settings) {
  let context, timer, chordIndex = 0;
  function tone(frequency, delay, duration, volume, type = "sine") {
    if (!context || context.state !== "running") return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }
  function playChord() {
    if (!settings.music || document.hidden) return;
    const chord = chords[chordIndex++ % chords.length];
    chord.forEach((note, i) => tone(note, i * 0.65, 2.7, 0.013));
  }
  function unlock() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!context) context = new AudioContext();
      context.resume().catch(() => {});
      if (!timer) timer = setInterval(playChord, 4200);
    } catch { /* Sound is optional. */ }
  }
  function play(action, count = 0) {
    if (!settings.effects || document.hidden) return;
    unlock();
    if (action === "select") tone(740, 0, 0.11, 0.04, "triangle");
    if (action === "miss") tone(196, 0, 0.13, 0.025, "triangle");
    if (action === "match") {
      const pitch = melody[count % melody.length];
      tone(pitch, 0, 0.72, 0.07, "triangle");
      tone(pitch * 2, 0.08, 0.42, 0.018);
    }
    if (action === "complete") [392, 493.88, 523.25, 659.25].forEach((note, i) => tone(note, i * 0.18, 1.1, 0.05));
    if (action === "hint") tone(587.33, 0, 0.35, 0.035);
  }
  function speak(text) {
    if (!settings.spoken || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en";
    utterance.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) context?.suspend().catch(() => {});
    else if (context) context.resume().catch(() => {});
  });
  return { unlock, play, speak };
}
