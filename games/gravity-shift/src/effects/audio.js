const tones = {
  flip: [140, 0.19, 0.15, "triangle", 520],
  land: [78, 0.09, 0.12, "triangle", 42],
  gem: [720, 0.17, 0.12, "sine", 1250],
  hit: [120, 0.3, 0.17, "sawtooth", 35],
};

// Audio is optional. A blocked audio context must never stop the simulation.
export function createGameAudio(silent = false) {
  let muted = silent;
  let audioContext;

  function play({ type }) {
    if (muted || !tones[type]) return;

    const [frequency, duration, volume, shape, endFrequency] = tones[type];
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContext ??= new AudioContext();
      const start = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = shape;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    } catch {
      // Some browsers require a user gesture before sound is available.
    }
  }

  return {
    play,
    toggleMute() {
      muted = !muted;
    },
  };
}
