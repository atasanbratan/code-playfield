// Original quiet glass tones, synthesized on the device.
let context, musicTimer, musicGain;
let step = 0;
const notes = [261.63, 329.63, 392, 523.25, 293.66, 349.23, 440, 392];

function tone(frequency, start, duration, volume, target = context.destination) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.045);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(target);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

export function audioStart(settings) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context) {
    context = new Audio();
    musicGain = context.createGain();
    musicGain.connect(context.destination);
  }
  context.resume().catch(() => {});
  audioSettings(settings);
}

export function audioSettings(settings) {
  if (!context) return;
  const enabled = settings.music && !document.hidden;
  musicGain.gain.setTargetAtTime(enabled ? 1 : 0, context.currentTime, 0.08);
  clearInterval(musicTimer);
  if (!enabled) return;
  const play = () => {
    const now = context.currentTime;
    tone(notes[step++ % notes.length], now, 2.9, 0.018, musicGain);
  };
  play();
  musicTimer = setInterval(play, 3400);
}

export function glassChord(settings) {
  if (!context || !settings.glass) return;
  const now = context.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((hz, index) => {
    tone(hz, now + index * 0.08, 1.45, 0.045);
    tone(hz * 2, now + index * 0.08, 0.48, 0.009);
  });
}
