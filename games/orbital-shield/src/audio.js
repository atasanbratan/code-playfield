const sounds = {
  pulse: [440, 160, 0.19, 0.11, "triangle"],
  chip: [270, 105, 0.13, 0.08, "triangle"],
  impact: [170, 45, 0.37, 0.13, "sawtooth"],
  damage: [110, 65, 0.45, 0.11, "triangle"],
  won: [380, 760, 0.55, 0.12, "sine"],
  lost: [180, 80, 0.65, 0.11, "sine"],
};

export function createAudio() {
  let context;

  async function unlock() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context ??= new AudioContext();
      await context.resume();
    } catch {
      // Sound is optional; play remains available without it.
    }
  }

  function play(event) {
    if (!context || context.state !== "running" || !sounds[event]) return;
    const [startFrequency, endFrequency, duration, volume, type] = sounds[event];
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  return { unlock, play };
}
