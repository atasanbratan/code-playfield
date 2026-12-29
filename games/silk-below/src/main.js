import { newGame, step, threat } from "./game.js";
import { createAudio } from "./audio.js";
import { closestPan } from "./horror-audio.js";
import { updateMission } from "./mission.js";
import { setupInput } from "./input.js";
import { createRenderer } from "./render.js";
import { hideOverlay, overlay, updateHud, showOutcome } from "./ui.js";
import { recordRecent } from "../../../pwa/recent-history.js";

const byId = id => document.getElementById(id);
const audio = createAudio();
const controls = setupInput();
const renderer = createRenderer(byId("world"));
let game = newGame();
let scene = "title";
let enabled = true;
let previous = performance.now();
let accumulator = 0;
const dt = 1 / 120;

function begin(level, lives = 3) {
  game = newGame(level, lives);
  scene = "playing";
  controls.reset();
  hideOverlay();
  recordRecent("silk-below");
  void audio.start().then(() => audio.cue("start"));
}

function pause() {
  if (scene !== "playing") return;
  scene = "pause";
  audio.stop();
  controls.reset();
  overlay("PAUSED", "HOLD YOUR BREATH", "The darkness can wait.",
    "Resume when you are ready.", "Resume");
}

byId("action").onclick = () => {
  if (scene === "pause") {
    scene = "playing";
    hideOverlay();
    void audio.start();
  } else if (game.status === "complete") begin(game.level + 1, game.lives);
  else if (game.status === "dead") begin(game.level);
  else begin(0);
};
byId("pause").onclick = pause;
byId("sound").onclick = () => {
  enabled = !enabled;
  byId("sound").setAttribute("aria-pressed", String(enabled));
  byId("sound").textContent = enabled ? "♪" : "×";
  audio.setEnabled(enabled);
};
byId("fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { /* Some phones restrict fullscreen. */ }
};
window.addEventListener("keydown", event => { if (event.key === "Escape") pause(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

function tick(now) {
  accumulator += Math.min(.06, (now - previous) / 1000);
  previous = now;
  while (accumulator >= dt) {
    if (scene === "playing") {
      step(game, controls.input, dt);
      controls.input.flash = false;
      for (const event of game.events) {
        audio.cue(event);
        if (event === "hurt") navigator.vibrate?.(90);
      }
      audio.update(threat(game), closestPan(game));
      if (game.status !== "playing") {
        scene = "outcome";
        const finished = game;
        showOutcome(game);
        setTimeout(() => { if (game === finished && scene === "outcome") audio.stop(); }, 1100);
      }
    }
    accumulator -= dt;
  }
  renderer.draw(game);
  updateHud(game);
  updateMission(game, scene === "playing");
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
