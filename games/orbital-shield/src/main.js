import { STEP_SECONDS } from "./config.js";
import { createPhoneSensors } from "./input/sensors.js";
import { bindPause } from "./input/pause.js";
import { createAudio } from "./audio.js";
import { Mission } from "./world/mission.js";
import { createView } from "./render/view.js";
import { createOverlay } from "./ui.js";

const canvas = document.getElementById("view");
const view = createView(canvas);
const overlay = createOverlay();
const audio = createAudio();
const mission = new Mission(audio.play);
const sensors = createPhoneSensors(() => mission.pulse(currentAim));
let currentAim = { yaw: 0, pitch: 0 };
let mode = "menu";
let calibrationAt = 0;
let previous = performance.now();
let accumulated = 0;

function pause(message) {
  if (mode !== "playing") return;
  mode = "paused";
  sensors.stop();
  overlay.show("PAUSED", message, "Calibrate & resume");
}

async function begin() {
  if (window.innerWidth > window.innerHeight) {
    overlay.show("PORTRAIT MODE", "Turn the phone upright, then calibrate.", "Calibrate");
    return;
  }
  if (!navigator.maxTouchPoints) {
    overlay.show("PHONE REQUIRED", "Open the game on a smartphone with motion sensors.", "Try again");
    return;
  }
  calibrationAt = 0;
  const wasPaused = mode === "paused";
  mode = wasPaused ? "resume-calibration" : "calibration";
  overlay.show("CALIBRATING", "Hold your phone upright and still.", "Waiting...", { disabled: true });
  try {
    const permission = sensors.request();
    audio.unlock();
    await permission;
    calibrationAt = performance.now();
  } catch (error) {
    mode = "menu";
    overlay.show("MOTION ACCESS", error.message, "Try again", { help: true });
  }
}

function updateCalibration(now) {
  if (calibrationAt === 0) return;
  if (now - calibrationAt > 8000) {
    mode = "menu";
    overlay.show("SENSORS UNAVAILABLE", "Open on a supported phone and allow motion access.",
      "Try again", { help: true });
    return;
  }
  if (now - calibrationAt < 950 || !sensors.ready() || !sensors.calibrate()) return;

  if (mode !== "resume-calibration") mission.start();
  currentAim = sensors.update(0);
  mode = "playing";
  overlay.hide();
  calibrationAt = 0;
}

function tick(now) {
  const seconds = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  if (mode.endsWith("calibration")) updateCalibration(now);
  if (mode === "playing") {
    if (window.innerWidth > window.innerHeight) pause("Turn the phone upright to resume.");
    else if (!sensors.ready()) pause("Motion data stopped. Hold still and resume.");
    else {
      currentAim = sensors.update(seconds);
      accumulated += seconds;
      while (accumulated >= STEP_SECONDS) {
        mission.step(STEP_SECONDS);
        accumulated -= STEP_SECONDS;
      }
      if (mission.status !== "running") {
        mode = "menu";
        sensors.stop();
        overlay.finish(mission);
      }
    }
  }
  view.frame(mission, currentAim);
  requestAnimationFrame(tick);
}

overlay.start.addEventListener("click", begin);
bindPause(canvas, pause);

requestAnimationFrame(tick);
