import { noise } from "./instruments.js";

// Lake water, a few birds by day, crickets in the evening.
export function createNature(context, output) {
  let next = 0, water = null;

  function startWater() {
    water = context.createBufferSource();
    water.buffer = noise(context, 4);
    water.loop = true;
    const filter = context.createBiquadFilter(), swell = context.createGain();
    const wave = context.createOscillator(), depth = context.createGain();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    swell.gain.value = 0.035;
    wave.frequency.value = 0.13;
    depth.gain.value = 0.02;
    wave.connect(depth).connect(swell.gain);
    water.connect(filter).connect(swell).connect(output);
    water.start();
    wave.start();
  }

  function whistle(from, to, when, length, volume) {
    const voice = context.createOscillator(), gain = context.createGain();
    voice.frequency.setValueAtTime(from, when);
    voice.frequency.exponentialRampToValueAtTime(to, when + length);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + length * 0.3);
    gain.gain.linearRampToValueAtTime(0, when + length);
    voice.connect(gain).connect(output);
    voice.start(when);
    voice.stop(when + length + 0.02);
  }

  function tick(evening) {
    if (!water) startWater();
    const now = context.currentTime;
    if (now < next) return;
    if (evening) {
      for (let i = 0; i < 3; i++) whistle(4300, 4350, now + 0.1 + i * 0.075, 0.05, 0.008);
      next = now + 1.4 + Math.random() * 2.2;
      return;
    }
    const base = 2300 + Math.random() * 1500, count = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const start = base * (1 + (Math.random() - 0.5) * 0.24);
      const end = start * (Math.random() < 0.5 ? 1.32 : 0.78);
      whistle(start, end, now + 0.1 + i * (0.1 + Math.random() * 0.07), 0.09, 0.022);
    }
    next = now + 3.5 + Math.random() * 6.5;
  }
  return { tick };
}
