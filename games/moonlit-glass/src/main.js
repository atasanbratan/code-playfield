import { load, save, round, nextRound } from "./model.js";
import { levels } from "./levels.js";
import { home, complete, gallery, admire } from "./screens.js";
import { puzzle } from "./puzzle.js";
import { settingsView } from "./settings.js";
import { audioStart, audioSettings } from "./audio.js";
import { toggleFullscreen, syncFullscreen } from "./fullscreen.js";
import { app, notice } from "./dom.js";

const state = load();
const dialog = document.getElementById("pause");
let reveal = null;
let restoreFocus = null;
const current = () => state.replay ?? state.campaign;
const persist = () => { if (!save(state)) notice("Progress could not be saved on this device."); };

function preferences() {
  document.documentElement.classList.toggle("larger", state.settings.larger);
  document.documentElement.classList.toggle("reduced", state.settings.reduced);
  audioSettings(state.settings);
}

const actions = {
  save: persist,
  home: () => home(state, actions),
  start() {
    state.started = true;
    persist();
    audioStart(state.settings);
    if (current().solved) actions.complete(false);
    else puzzle(state, current(), actions);
  },
  gallery: (page = 0) => gallery(state, page, actions),
  galleryAfterReplay() {
    state.replay = null;
    state.replayAll = false;
    persist();
    actions.gallery();
  },
  admire: (id, page) => admire(id, page, actions),
  settings: () => settingsView(state.settings, actions),
  settingsChanged() { persist(); preferences(); },
  complete: (animated) => complete(state, current(), animated, actions),
  next() {
    const next = nextRound(current());
    if (!next) return actions.galleryAfterReplay();
    if (state.replay) state.replay = next;
    else state.campaign = next;
    persist();
    actions.start();
  },
  replay(id) {
    state.replay = round(id, true);
    state.replayAll = false;
    persist();
    actions.start();
  },
  replayAll() {
    state.replay = round(levels[0].id, true);
    state.replayAll = true;
    persist();
    actions.start();
  },
  setReveal: finish => { reveal = finish; },
  clearReveal: () => { reveal = null; },
  paused: () => dialog.open,
  pause() {
    if (dialog.open) return;
    reveal?.();
    persist();
    restoreFocus = document.activeElement;
    syncFullscreen();
    dialog.showModal();
  }
};

function resume() {
  dialog.close();
  if (restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true });
}
document.getElementById("resume").onclick = resume;
document.getElementById("pause-home").onclick = () => { resume(); actions.home(); };
document.getElementById("pause-fullscreen").onclick = async () => {
  dialog.close();
  await toggleFullscreen();
  dialog.showModal();
};
dialog.addEventListener("cancel", event => { event.preventDefault(); resume(); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !dialog.open && app.classList.contains("puzzle")) actions.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { reveal?.(); persist(); }
  audioSettings(state.settings);
});
window.addEventListener("pagehide", persist);
document.addEventListener("pointerdown", () => audioStart(state.settings), { once: true });
document.addEventListener("keydown", () => audioStart(state.settings), { once: true });
preferences();
actions.home();
