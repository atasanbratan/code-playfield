// Original eight-bar SILK BELOW score. 96 BPM, quarter-note beat.
export const STEP = 60 / 96 / 4;
export const STEPS = 128;

const roots = [38, 34, 36, 33, 38, 34, 35, 33];
const figures = [
  [62, null, null, 65, null, null, 61, null, 57, null, null, null, 60, null, null, null],
  [58, null, null, 65, null, null, 60, null, 57, null, null, null, 55, null, null, null],
  [60, null, 63, null, null, null, 67, null, 65, null, null, null, 58, null, null, null],
  [61, null, null, 64, null, null, 61, null, 58, null, null, null, 57, null, null, null],
  [62, null, null, 65, null, null, 61, null, 57, null, null, null, 60, null, 61, null],
  [58, null, null, 65, null, null, 60, null, 69, null, null, null, 67, null, null, null],
  [59, null, 62, null, null, null, 65, null, 68, null, null, null, 62, null, null, null],
  [61, null, null, 64, null, null, 58, null, 57, null, null, null, 56, null, null, null]
];

export function playStep(voices, step, time, threat) {
  const bar = Math.floor(step / 16);
  const beat = step % 16;
  const root = roots[bar];
  const melody = figures[bar][beat];
  // Legato triangle undercurrent provides continuous vibration.
  if (beat % 4 === 0) {
    const bass = root + (beat === 8 ? 7 : beat === 12 ? 12 : 0);
    voices.tone(bass, time, STEP * 4.15, 0.12, "triangle");
  }
  if (melody !== null) {
    voices.tone(melody, time, STEP * 1.85, 0.055);
    voices.tone(melody - 12, time + STEP * 0.75, STEP * 1.3, 0.014);
  }
  if (beat === 0 || beat === 10) {
    voices.tone(root - 12, time, STEP * 1.4, 0.045, "triangle", root - 19);
  }
  if (beat === 6 || beat === 14) voices.hiss(time, STEP * 0.35, 0.018, 3800);
  // Proximity drives a second interlocking line and faster heartbeat.
  if (threat > 0.15 && beat % 2 === 1) {
    const intervals = [12, 19, 13, 18];
    voices.tone(root + intervals[Math.floor(beat / 2) % 4], time,
      STEP * 0.85, 0.042 * threat);
  }
  if (threat > 0.55 && beat % 4 === 2) {
    voices.tone(41, time, STEP * 0.9, 0.04 * threat, "triangle", 24);
    voices.hiss(time, STEP * 0.5, 0.035 * threat, 900);
    // Tiny paired scratch impacts suggest eight feet approaching on stone.
    voices.hiss(time + .035, .055, .008 * threat, 1100);
    voices.hiss(time + .105, .04, .007 * threat, 1450);
  }
}

export function playCue(voices, name, time) {
  const { tone, hiss } = voices;
  if (name === "step") {
    tone(42, time, 0.055, 0.045, "triangle", 32);
    hiss(time, 0.045, 0.025, 1250);
  } else if (name === "collect") {
    [69, 74, 81].forEach((note, i) => tone(note, time + i * 0.07, 0.17, 0.12));
  } else if (name === "near") {
    tone(48, time, 0.24, 0.13, "triangle", 37);
    hiss(time + 0.04, 0.19, 0.05, 1300);
  } else if (name === "hurt") {
    tone(65, time, 0.35, 0.17, "pulse", 31);
    hiss(time, 0.28, 0.11, 700);
  } else if (name === "win") {
    [62, 65, 69, 74].forEach((note, i) => {
      tone(note, time + i * 0.13, 0.55, 0.095);
      tone(note - 12, time + i * 0.13, 0.55, 0.07, "triangle");
    });
  } else if (name === "start") {
    [50, 57, 61].forEach((note, i) => tone(note, time + i * 0.11, 0.22, 0.085));
  }
}
