import { CLIPS, HAPTIC_GAP, MATCH_GAP, hapticDuration } from "./audio-policy.js";
import { createVoicePool } from "./audio-voices.js";

let context;
let pool;
let lastPulse = -Infinity;
let lastMatch = -Infinity;
let decoding;
const buffers = new Map();
const names = Object.keys(CLIPS);

async function readClip(kind) {
  const url = new URL("../../assets/audio/" + kind + ".bin", import.meta.url);
  try {
    const response = await fetch(url);
    if (!response.ok || response.status === 204) return null;
    const bytes = await response.arrayBuffer();
    return bytes.byteLength ? bytes : null;
  } catch { return null; }
}

// The .bin files hold the supplied compressed recordings; decode verified byte buffers on gesture.
const recordings = typeof window === "undefined" ? new Map()
  : new Map(names.map(kind => [kind, readClip(kind)]));

function decode() {
  if (decoding) return;
  decoding = Promise.all(names.map(async kind => {
    if (buffers.has(kind)) return;
    const bytes = await recordings.get(kind) || await readClip(kind);
    if (!bytes) return;
    try { buffers.set(kind, await context.decodeAudioData(bytes.slice(0))); }
    catch {}
  })).finally(() => { decoding = null; });
}

export function audioStart(settings) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context) {
    try {
      context = new Audio();
      pool = createVoicePool(context);
    } catch { return; }
  }
  context.resume().catch(() => {});
  decode();
  audioSettings(settings);
}

export function stopAudio() {
  pool?.stop();
  navigator.vibrate?.(0);
  lastMatch = -Infinity;
}

export function audioSettings(settings) {
  if (!settings.sound || document.hidden) pool?.stop();
  if (!settings.haptics || document.hidden) navigator.vibrate?.(0);
}

function pulse(settings, kind, spell) {
  const duration = hapticDuration(kind, spell);
  const time = performance.now();
  if (!settings.haptics || document.hidden || !duration || time - lastPulse < HAPTIC_GAP) return;
  lastPulse = time;
  navigator.vibrate?.(duration);
}

export function cue(settings, kind = "match", depth = 1, options = {}) {
  if (document.hidden || !(kind in CLIPS)) return;
  const time = performance.now();
  pulse(settings, kind, options.spell);
  if (!settings.sound || !pool) return;
  // Coalesce invisible instant-mode impacts; spaced visual waves play independently.
  if (kind === "match" && time - lastMatch < MATCH_GAP) return;
  if (pool.play(kind, buffers.get(kind), depth, options) && kind === "match") lastMatch = time;
}

export function touchCue(settings) {
  // No supplied selection recording. Use this gesture only to ensure audio is unlocked.
  if (settings.sound && context?.state !== "running") audioStart(settings);
}
