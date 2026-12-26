// Instruments are computed once as short samples, then replayed at any pitch. No audio files.
const BASES = [48, 60, 72, 84];
const frequency = note => 440 * 2 ** ((note - 69) / 12);

const RECIPES = {
  // [frequency ratio, loudness, seconds to fade]
  piano: { length: 2.8, attack: 0.004, partials: [[1, 1, 1.5], [2.001, 0.42, 1], [3.004, 0.2, 0.7],
    [4.01, 0.12, 0.45], [5.02, 0.06, 0.3], [6.03, 0.03, 0.2]] },
  harp: { length: 2.2, attack: 0.001, partials: [[1, 1, 0.9], [2, 0.55, 0.5], [3, 0.3, 0.3], [4, 0.2, 0.18],
    [5, 0.12, 0.12], [7, 0.06, 0.07]] },
  bell: { length: 1.8, attack: 0.001, partials: [[1, 1, 0.9], [2.76, 0.5, 0.45], [5.4, 0.28, 0.2],
    [8.93, 0.14, 0.09]] },
  wood: { length: 0.3, attack: 0.001, partials: [[1, 1, 0.05], [1.58, 0.7, 0.035], [2.9, 0.35, 0.02]] },
};

function renderNote(context, recipe, base) {
  const rate = context.sampleRate, size = Math.floor(rate * recipe.length);
  const buffer = context.createBuffer(1, size, rate), data = buffer.getChannelData(0);
  // Each partial is a ringing resonator, much cheaper than calling Math.sin per sample.
  for (const [ratio, level, fade] of recipe.partials) {
    const turn = 2 * Math.PI * frequency(base) * ratio / rate;
    if (turn > Math.PI * 0.9) continue;
    const decay = Math.exp(-1 / (fade * rate)), first = 2 * decay * Math.cos(turn), second = decay * decay;
    let previous = 0, current = Math.sin(turn) * level;
    for (let i = 0; i < size; i++) {
      data[i] += current;
      [previous, current] = [current, first * current - second * previous];
    }
  }
  const attack = Math.floor(rate * recipe.attack), release = Math.floor(rate * 0.05);
  for (let i = 0; i < attack; i++) data[i] *= i / attack;
  for (let i = 0; i < release; i++) data[size - 1 - i] *= i / release;
  return buffer;
}

export function noise(context, seconds, shape = () => 1, channels = 1) {
  const size = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(channels, size, context.sampleRate);
  for (let channel = 0; channel < channels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * shape(i / size);
  }
  return buffer;
}

export function createInstruments(context) {
  const samples = new Map();
  return function strike(name, note, when, volume, output) {
    const base = BASES.reduce((best, item) => Math.abs(item - note) < Math.abs(best - note) ? item : best);
    const key = name + base;
    if (!samples.has(key)) samples.set(key, renderNote(context, RECIPES[name], base));
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = samples.get(key);
    source.playbackRate.value = 2 ** ((note - base) / 12);
    gain.gain.value = volume;
    source.connect(gain).connect(output);
    source.start(when);
  };
}
