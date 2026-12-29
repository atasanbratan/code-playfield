import { createVoices } from "./audio-voices.js";
import { STEP, STEPS, playStep, playCue } from "./audio-score.js";
import { dangerCue } from "./horror-audio.js";

export function createAudio() {
  let context, output, voices, timer, next, step = 0;
  let enabled = true;
  let running = false;
  let threat = 0, pan = 0;
  const cueTimes = new Map();

  function schedule() {
    if (!running || !enabled || context.state !== "running") return;
    const now = context.currentTime;
    if (next < now) next = now + 0.035;
    while (next < now + 0.13) {
      playStep(voices, step, next, threat);
      dangerCue(voices, step, next, threat, pan);
      step = (step + 1) % STEPS;
      next += STEP;
    }
  }

  async function start() {
    running = true;
    if (!enabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0;
      output.connect(context.destination);
      voices = createVoices(context, output);
    }
    try {
      await context.resume();
    } catch {
      return;
    }
    if (!running || !enabled) return;
    output.gain.setTargetAtTime(0.78, context.currentTime, 0.025);
    if (timer === undefined) {
      next = context.currentTime + 0.035;
      timer = window.setInterval(schedule, 40);
    }
    schedule();
  }

  function silence() {
    if (timer !== undefined) window.clearInterval(timer);
    timer = undefined;
    if (!context) return;
    output.gain.cancelScheduledValues(context.currentTime);
    output.gain.setValueAtTime(0, context.currentTime);
    // Leave scheduled voices time to expire while inaudible.
    const paused = context;
    window.setTimeout(() => {
      if (!running || !enabled) paused.suspend().catch(() => {});
    }, 350);
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (!enabled) silence();
    else if (running) start();
  }

  function update(nextThreat, nextPan = 0) {
    threat = Math.max(0, Math.min(1, Number(nextThreat) || 0));
    pan = Math.max(-.85, Math.min(.85, Number(nextPan) || 0));
  }

  function cue(name) {
    if (!running || !enabled || !voices || context.state !== "running") return;
    const now = context.currentTime;
    const interval = name === "step" ? 0.22 : name === "near" ? 1.25 : 0.12;
    if (cueTimes.has(name) && now - cueTimes.get(name) < interval) return;
    cueTimes.set(name, now);
    playCue(voices, name, now + 0.015);
  }

  function stop() {
    running = false;
    silence();
    cueTimes.clear();
  }

  return { start, setEnabled, update, cue, stop };
}
