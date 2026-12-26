import { noise } from "./instruments.js";
import { pentatonic, puzzleTune } from "./songs.js";

// Every effect is in the key of the music, so nothing clashes.
export function createSounds(context, mixer, strike) {
  const out = mixer.buses.effects;
  const hiss = noise(context, 1.5);
  let nextNote = 0;
  const now = () => context.currentTime + 0.005;

  function breath(when, length, frequency, volume, type = "bandpass") {
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = hiss;
    filter.type = type;
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(when, Math.random() * 0.5, length + 0.02);
    return gain;
  }

  function chimes(when, count = 7) {
    for (let i = 0; i < count; i++) {
      const note = pentatonic(15 + Math.floor(Math.random() * 8));
      strike("bell", note, when + i * 0.09 + Math.random() * 0.07, 0.035, out);
    }
  }

  return {
    // Porcelain: a tiny tick and a clear, short ring.
    select() {
      strike("bell", 96 + Math.floor(Math.random() * 3), now(), 0.09, out);
      breath(now(), 0.03, 5200, 0.05);
    },
    flip() { breath(now(), 0.12, 1500, 0.35); },
    miss() {
      strike("wood", 58, now(), 0.24, out);
      strike("wood", 53, now() + 0.12, 0.17, out);
    },
    hint() { [67, 72].forEach((note, i) => strike("harp", note, now() + i * 0.13, 0.16, out)); },
    // The next note of this puzzle's phrase. Fast pairs queue lightly instead of piling up.
    match({ index, pairs, level, streak = 1 }) {
      const note = puzzleTune(level, pairs)[index];
      const when = Math.max(now(), Math.min(nextNote, now() + 0.3));
      nextNote = when + 0.11;
      mixer.duck();
      strike("piano", note, when, 0.3, out);
      if (when > now() + 0.2) return;
      strike("harp", note - 12, when + 0.02, 0.12, out);
      if (streak > 1) strike("bell", note + 12, when + 0.09, Math.min(0.08, 0.03 + streak * 0.01), out);
    },
    // Play back the whole phrase the player just built, then let it rest.
    complete({ pairs, level }) {
      const tune = puzzleTune(level, pairs), start = now() + 0.42, pace = Math.min(0.17, 1.4 / tune.length);
      mixer.duck();
      tune.forEach((note, i) => strike("harp", note, start + i * pace, 0.16, out));
      const end = start + tune.length * pace;
      [48, 55, 60, 64, 67, 72].forEach((note, i) => strike("piano", note, end + i * 0.045, 0.15, out));
      chimes(end + 0.25);
    },
    unlock() {
      mixer.duck();
      for (let i = 0; i < 15; i++) strike("harp", pentatonic(i), now() + i * 0.055, 0.09 + i * 0.004, out);
      chimes(now() + 0.85, 10);
    },
    gift() {
      [72, 76, 79, 84].forEach((note, i) => strike("harp", note, now() + i * 0.1, 0.16, out));
      chimes(now() + 0.4, 5);
    },
    pluck(index = 0) { strike("harp", pentatonic(5 + index % 8), now(), 0.16, out); },
    purr() {
      const gain = breath(now(), 1.5, 170, 0.5, "lowpass");
      gain.gain.cancelScheduledValues(0);
      for (let i = 0; i < 34; i++) {
        const swell = i % 2 ? 0.05 : 0.55 * Math.sin((i + 1) / 35 * Math.PI);
        gain.gain.setValueAtTime(swell, now() + i * 0.042);
      }
    },
  };
}
