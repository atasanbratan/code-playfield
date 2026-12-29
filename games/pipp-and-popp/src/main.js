import { action, createGame, tick } from "./game.js";
import { step } from "./physics.js";
import { renderer } from "./render.js";
import { menu } from "./menu.js";
import { update } from "./hud.js";
import { load, save, nextLevel } from "./progress.js";
import { mute, play, unlock } from "./voices.js";

const canvas = document.getElementById("world");
const draw = await renderer(canvas);
const progress = load();
const sound = document.getElementById("sound");
let game = createGame(nextLevel(progress));
let previous = performance.now();
let accumulator = 0;
const panel = menu(progress, () => game, start);

function start(index) {
  game = createGame(index);
  update(game);
  play("hello");
}

function launch() {
  if (!panel.active()) action(game);
}

function setMuted(value) {
  progress.muted = value;
  sound.setAttribute("aria-pressed", String(!value));
  mute(value);
}

function toggleSound() {
  setMuted(!progress.muted);
  save(progress);
  if (!progress.muted) play("hello");
}

function frame(now) {
  const elapsed = Math.min(0.08, (now - previous) / 1000);
  previous = now;
  if (!panel.active()) {
    accumulator += elapsed * (game.mode === "swing" ? 0.68 : 1);
    const before = game.mode;
    while (accumulator >= step) {
      tick(game);
      accumulator -= step;
    }
    draw(game, elapsed);
    if (game.events.length || game.mode !== before) update(game);
    for (const event of game.events) {
      play(event, game.score);
      if (event === "hug") {
        progress.scores[game.index] = Math.max(progress.scores[game.index], game.score);
        save(progress);
      }
      if (event === "won" || event === "lost") panel.show(event);
    }
    game.events.length = 0;
  }
  requestAnimationFrame(frame);
}

document.addEventListener("pointerdown", unlock, true);
canvas.onpointerdown = event => {
  if (event.isPrimary && event.button === 0) launch();
};
document.getElementById("launch").onclick = launch;
sound.onclick = () => {
  toggleSound();
  canvas.focus({ preventScroll: true });
};
document.querySelector("dialog").onclose = () => canvas.focus({ preventScroll: true });
document.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  unlock();
  if (event.code === "KeyM" && !event.repeat) toggleSound();
  if (panel.active()) return;
  if (event.code === "Space" || event.code === "ArrowUp") {
    if (event.target.matches("header button:focus-visible") && event.code === "Space") return;
    event.preventDefault();
    if (!event.repeat) launch();
  } else if (!event.repeat && event.code === "KeyR") start(game.index);
  else if (!event.repeat && ["Escape", "KeyP"].includes(event.code)) {
    event.preventDefault();
    panel.show("pause");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !panel.active()) panel.show("pause");
});
setMuted(progress.muted);
update(game);
draw(game, 0);
requestAnimationFrame(frame);
