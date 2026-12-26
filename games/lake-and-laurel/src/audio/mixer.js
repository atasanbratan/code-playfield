import { noise } from "./instruments.js";

// Music, effects and nature have their own faders and share one soft room.
export function createMixer(context) {
  // Quiet sounds pass untouched; loud moments round off softly and can never distort.
  const master = context.createGain(), curve = context.createWaveShaper();
  master.gain.value = 0.5;
  curve.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.95 * Math.tanh((i / 512 - 1) * 2.4));
  master.connect(curve).connect(context.destination);
  const room = context.createConvolver();
  room.buffer = noise(context, 2.1, t => (1 - t) ** 3.2, 2);
  const wet = context.createGain();
  wet.gain.value = 0.2;
  room.connect(wet).connect(master);

  function bus(send) {
    const fader = context.createGain(), toRoom = context.createGain();
    fader.gain.value = 0;
    toRoom.gain.value = send;
    fader.connect(master);
    fader.connect(toRoom).connect(room);
    return fader;
  }
  const buses = { music: bus(0.9), effects: bus(0.7), nature: bus(0.3) };
  return {
    buses,
    // Glide to a level so turning sound on or off never clicks.
    fade(name, level, seconds = 0.5) {
      buses[name].gain.cancelScheduledValues(context.currentTime);
      buses[name].gain.setTargetAtTime(level, context.currentTime, seconds / 3);
    },
    duck() {
      const { gain } = buses.music, now = context.currentTime;
      if (gain.value < 0.05) return;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(0.45, now, 0.08);
      gain.setTargetAtTime(1, now + 1.4, 0.7);
    },
  };
}
