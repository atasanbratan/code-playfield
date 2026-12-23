let voice;
let ambient;
let interval;
const scale = [196, 246.94, 293.66, 329.63, 392, 293.66];
let step = 0;

function tone(hz, volume, duration, delay = 0, type = "sine", endHz = hz) {
  if (!voice || voice.state !== "running") return;
  const oscillator = voice.createOscillator();
  const gain = voice.createGain();
  oscillator.type = type;
  const t = voice.currentTime + delay;
  oscillator.frequency.setValueAtTime(hz, t);
  oscillator.frequency.exponentialRampToValueAtTime(endHz, t + duration);
  gain.gain.setValueAtTime(.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + Math.min(.025, duration / 3));
  gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
  oscillator.connect(gain).connect(ambient);
  oscillator.start(t);
  oscillator.stop(t + duration + .03);
}

export function audioStart(settings) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!voice) {
    voice = new Context();
    ambient = voice.createGain();
    ambient.connect(voice.destination);
  }
  voice.resume().catch(() => {});
  audioSettings(settings);
}

export function audioSettings(settings) {
  if (!voice) return;
  clearInterval(interval);
  const enabled = settings.sound && !document.hidden;
  ambient.gain.setTargetAtTime(enabled ? 1 : 0, voice.currentTime, .08);
  if (enabled) {
    interval = setInterval(() => {
      const note = scale[step++ % scale.length];
      tone(note, .015, 2.8);
      tone(note * 1.5, .007, 2.1, .12);
    }, 3100);
  }
}

function match(depth) {
  const pitch = Math.min(1.6, 1 + (depth - 1) * .08);
  [523.25, 659.25, 783.99].forEach((hz, index) => {
    tone(hz * pitch, .055, .22, index * .035);
    tone(hz * pitch * 2, .012, .13, index * .035, "triangle");
  });
}

function portal() {
  tone(175, .07, .34, 0, "triangle", 680);
  tone(1046, .025, .26, .08, "sine", 440);
  tone(784, .03, .45, .22);
}

function eclipse() {
  tone(65.41, .08, .85, 0, "triangle", 43.6);
  [261.63, 329.63, 392, 523.25, 659.25].forEach((hz, index) => {
    tone(hz, .035, .7, index * .08);
    tone(hz * 2, .009, .4, index * .08, "triangle");
  });
}

export function cue(settings, kind = "match", depth = 1) {
  if (settings.sound && !document.hidden) {
    if (kind === "portal") portal();
    else if (kind === "eclipse") eclipse();
    else match(depth);
  }
  if (settings.haptics) navigator.vibrate?.(kind === "eclipse" ? [22, 45, 36] : Math.min(22, 8 + depth * 2));
}

export function touchCue(settings) {
  if (settings.sound) tone(680, .012, .12);
  if (settings.haptics) navigator.vibrate?.(6);
}
