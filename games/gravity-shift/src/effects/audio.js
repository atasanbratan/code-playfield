const tones = {
  flip: [[140, 0.19, 0.15, "triangle", 520]],
  land: [[78, 0.09, 0.12, "triangle", 42]],
  gem: [[720, 0.17, 0.12, "sine", 1250]],
  hit: [[120, 0.3, 0.17, "sawtooth", 35]],
  piston_clear: [[190, 0.16, 0.12, "sawtooth", 78], [720, 0.13, 0.08, "triangle", 320, 0.05]],
  platform_land: [[390, 0.15, 0.12, "sine", 620], [720, 0.22, 0.09, "triangle", 920, 0.04]],
  needle_clear: [[620, 0.08, 0.09, "triangle", 1090], [890, 0.14, 0.08, "sine", 450, 0.07]],
  needle_hit: [[230, 0.22, 0.14, "square", 58], [1700, 0.09, 0.07, "triangle", 170]],
  cutter_clear: [[270, 0.18, 0.12, "triangle", 690], [1080, 0.10, 0.07, "sine", 540, 0.12]],
  cutter_hit: [[290, 0.30, 0.14, "sawtooth", 70], [1400, 0.10, 0.08, "square", 140, 0.05]],
  difficulty_up: [[310, 0.13, 0.09, "triangle", 620], [620, 0.19, 0.09, "sine", 1240, 0.12]],
  speed_up: [[360, 0.21, 0.08, "triangle", 720], [540, 0.21, 0.07, "sine", 960, 0.12]],
  speed_cap: [[440, 0.20, 0.10, "triangle", 880], [660, 0.25, 0.08, "sine", 1320, 0.15]],
  level_start: [[220, 0.13, 0.10, "triangle", 440], [440, 0.2, 0.10, "sine", 660, 0.08]],
  win: [[392, 0.21, 0.09, "triangle", 392], [523, 0.25, 0.09, "sine", 523, 0.12],
    [659, 0.38, 0.10, "triangle", 784, 0.22]],
};

// All sounds are original synthesized game cues. Sound cannot affect simulation.
export function createGameAudio(silent = false) {
  let muted = silent;
  let audioContext;

  function playTone([frequency, duration, volume, shape, endFrequency, delay = 0]) {
    const start = audioContext.currentTime + delay;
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
  }

  function play({ type }) {
    if (muted || !tones[type]) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContext ??= new AudioContext();
      if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
      for (const sound of tones[type]) playTone(sound);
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
