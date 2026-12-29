// Procedural retro voices, deliberately kept below the gameplay cues.
export function createVoices(context, output) {
  const real = new Float32Array(13);
  const imag = new Float32Array(13);
  for (let harmonic = 1; harmonic < real.length; harmonic++) {
    real[harmonic] = Math.sin(Math.PI * harmonic * 0.25) / harmonic;
  }
  const pulse = context.createPeriodicWave(real, imag);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 123456789;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }

  function envelope(source, time, duration, volume, destination, pan = 0) {
    const gain = context.createGain();
    source.connect(gain);
    const panner = typeof context.createStereoPanner === "function" && pan !== 0
      ? context.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = pan;
      gain.connect(panner);
      panner.connect(destination);
    } else gain.connect(destination);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.45),
      time + Math.max(0.015, duration * 0.55));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    source.start(time);
    source.stop(time + duration + 0.01);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      panner?.disconnect();
    };
  }

  function tone(note, time, duration, volume, type = "pulse", endNote = note, pan = 0) {
    const oscillator = context.createOscillator();
    if (type === "pulse") oscillator.setPeriodicWave(pulse);
    else oscillator.type = type;
    const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
    oscillator.frequency.setValueAtTime(pitch(note), time);
    oscillator.frequency.exponentialRampToValueAtTime(pitch(endNote), time + duration);
    envelope(oscillator, time, duration, volume, output, pan);
  }

  function hiss(time, duration, volume, frequency = 2200, pan = 0) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 1.4;
    filter.connect(output);
    envelope(source, time, duration, volume, filter, pan);
    source.addEventListener("ended", () => filter.disconnect(), { once: true });
  }
  return { tone, hiss };
}
