import { createGame, tick, signal, step, rating } from "./game.js";
import { renderer } from "./render.js";
import { update } from "./hud.js";
import { menu } from "./menu.js";
import { load, save, nextLevel } from "./progress.js";
import { mute, unlock, play } from "./sound.js";

const id = name => document.getElementById(name);
const canvas = id("world");
const draw = await renderer(canvas);
const progress = load();
let game = createGame(nextLevel(progress));
let previous = performance.now();
let lag = 0;
const panel = menu(progress, () => game, start);

function start(index) {
  game = createGame(index);
  update(game);
  play("home", 1);
}

function command(call) {
  if (!panel.active()) signal(game, call);
}

function setMuted(value) {
  progress.muted = value;
  id("sound").setAttribute("aria-pressed", String(!value));
  mute(value);
}

function toggleSound() {
  setMuted(!progress.muted);
  save(progress);
  if (!progress.muted) play("home", 2);
  canvas.focus({ preventScroll: true });
}

function frame(now) {
  const elapsed = Math.max(0, Math.min(0.09, (now - previous) / 1000));
  previous = now;
  if (!panel.active()) {
    lag += elapsed;
    while (lag >= step) {
      tick(game);
      lag -= step;
    }
    draw(game);
    update(game);
    for (const event of game.events) play(event, game.cursor);
    game.events.length = 0;
    if (game.mode === "won") {
      progress.scores[game.index] = Math.max(rating(game), progress.scores[game.index]);
      save(progress);
      panel.show("won");
    } else if (game.mode === "lost") panel.show("lost");
  }
  requestAnimationFrame(frame);
}

document.addEventListener("pointerdown", unlock, true);
canvas.onpointerdown = event => {
  if (event.isPrimary && event.button === 0) command(game.mode === "ready" ? game.waves[0].call : "jump");
};
for (const call of ["jump", "duck"]) {
  id(call).onpointerdown = event => {
    if (event.isPrimary && event.button === 0) command(call);
  };
  id(call).onclick = event => {
    if (event.detail === 0) command(call);
  };
}
id("sound").onclick = toggleSound;
document.querySelector("dialog").onclose = () => canvas.focus({ preventScroll: true });
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  unlock();
  if (event.code === "KeyM") toggleSound();
  if (panel.active()) return;
  if (event.code === "Space" && event.target.matches("header button:focus-visible")) return;
  if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) {
    event.preventDefault();
    command(event.code === "ArrowDown" ? "duck" : "jump");
  } else if (event.code === "KeyR") start(game.index);
  else if (event.code === "Escape" || event.code === "KeyP") {
    event.preventDefault();
    panel.show("pause");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !panel.active()) panel.show("pause");
});
setMuted(progress.muted);
update(game);
draw(game);
requestAnimationFrame(frame);
