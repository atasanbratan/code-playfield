import { loadState, saveState, openRound, nextLevel, finishRound } from "./model/progress.js";
import { openDaily } from "./model/daily.js";
import { complete } from "./model/round.js";
import { createAudio } from "./audio.js";
import { homeView, gardenView, showDecorations } from "./ui/home.js";
import { settingsView, applySettings } from "./ui/settings.js";
import { levelsView } from "./ui/levels.js";
import { setupFullscreen, refreshFullscreen } from "./ui/fullscreen.js";
import { albumView } from "./ui/album.js";
import { rewardView, dailyView } from "./ui/reward.js";
import { createBoardController } from "./ui/board-controller.js";
import { announce } from "./ui/dom.js";

const app = document.getElementById("app");
const state = loadState();
const audio = createAudio(state.settings);
let board = null, dailyDate = null;
applySettings(state.settings);

function save() {
  if (!saveState(state)) announce("Progress could not be saved on this device.");
}

// Let the phone's Back button return to the garden instead of leaving the game.
function enterView(inside = true) {
  if (inside && !history.state?.inside) history.pushState({ inside: true }, "");
}

function show(view, decorations = false, inside = true) {
  enterView(inside);
  board?.dispose();
  board = null;
  app.classList.remove("game-layout");
  app.replaceChildren(view);
  refreshFullscreen();
  showDecorations(state, decorations);
  window.scrollTo(0, 0);
}

function playRound(round) {
  enterView();
  save();
  board?.dispose();
  const controller = createBoardController(round, state, { save, finish }, audio);
  board = controller;
  app.classList.add("game-layout");
  app.replaceChildren(controller.screen);
  showDecorations(state, false);
  window.scrollTo(0, 0);
  audio.speak(round.mode === "memory" ? "Turn over two cards to find a matching pair." : "Find the matching pairs.");
}

function finish(round) {
  const earned = finishRound(state, round, dailyDate);
  save();
  // Save completion now, while the final pair finishes its visual celebration.
  const reward = rewardView(round, earned, state, actions, dailyDate);
  const finished = board;
  setTimeout(() => { if (board === finished) show(reward, false); }, state.settings.reducedMotion ? 0 : 350);
}

const actions = {
  home: () => show(homeView(state, actions), true, false),
  garden: () => show(gardenView(state, actions), true),
  album: (page = 0) => show(albumView(state, actions, typeof page === "number" ? page : 0)),
  settings: (page = 0) => show(settingsView(state, actions, typeof page === "number" ? page : 0)),
  levels: (mode = "classic", page) => show(levelsView(state, actions,
    typeof mode === "string" ? mode : "classic", page)),
  daily: () => show(dailyView(state, actions)),
  settingsChanged() { applySettings(state.settings); save(); },
  play(mode, level, replay = false) {
    const current = state[mode].active;
    const target = level ?? (current && !complete(current) ? current.level : nextLevel(state, mode));
    playRound(openRound(state, mode, target, replay));
  },
  playDaily(date, replay = false) {
    dailyDate = date;
    playRound(openDaily(state, date, replay));
  },
};

const dialog = document.getElementById("pause-dialog");
document.getElementById("resume").addEventListener("click", () => dialog.close());
document.getElementById("visit-garden").addEventListener("click", () => {
  board?.saveStable();
  actions.home();
});
window.addEventListener("popstate", () => {
  board?.saveStable();
  actions.home();
});
window.addEventListener("pagehide", () => { board?.saveStable(); save(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) board?.saveStable(); });
document.addEventListener("pointerdown", () => audio.unlock(), { once: true });
document.addEventListener("keydown", () => audio.unlock(), { once: true });
actions.home();
setupFullscreen();
