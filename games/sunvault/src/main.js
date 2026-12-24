import { showResult } from "./ui/results.js";
import { load, save, start, tally } from "./model/progress.js";
import { homeMenu, mapMenu } from "./ui/menus.js";
import { bookMenu, settingsMenu } from "./ui/book-settings.js";
import { sanctuaryMenu, museumMenu } from "./ui/progression.js";
import { mountPlay } from "./ui/play.js";
import { audioStart, audioSettings, stopAudio } from "./ui/audio.js";
import { app, modal, button, el, notify } from "./ui/dom.js";

const profile = load();
let controller;
let dialogType;
const persist = () => { if (!save(profile)) notify("Progress could not be saved."); };
const actions = {
  changed() { tally(profile); persist(); audioSettings(profile.settings); },
  home() {
    close(); stopAudio();
    document.body.classList.remove("empowered-world");
    homeMenu(profile, actions);
  },
  levels: page => mapMenu(profile, actions, page),
  sanctuary: page => sanctuaryMenu(profile, page, actions),
  museum: page => museumMenu(profile, page, actions),
  book: page => bookMenu(profile, page, actions),
  settings: () => settingsMenu(profile, actions),
  continue() {
    if (profile.active?.status === "playing") begin();
    else actions.start(profile.unlocked);
  },
  start(level) {
    if (!start(profile, level)) return;
    stopAudio();
    persist();
    begin();
  },
  paused: () => modal.open,
  pause(finish) {
    if (modal.open) return;
    finish();
    if (modal.open) return;
    persist();
    const nodes = [button("Resume", close, "gold"), button("Restart chamber", retry),
      button("Home", actions.home)];
    if (document.fullscreenElement) nodes.push(button("Exit full screen", async () => {
      close();
      await document.exitFullscreen().catch(() => {});
      actions.pause(() => {});
    }));
    show("Paused", "Your chamber is saved.", "pause", ...nodes);
  },
  result() {
    if (profile.active?.presentationPending) {
      profile.active.presentationPending = false; persist();
    }
    showResult(profile, actions, show, retry);
  }
};

function show(heading, detail, type, ...nodes) {
  dialogType = type;
  const h = el("h2", "", heading);
  h.id = "dialog-title";
  modal.replaceChildren(h, el("p", "subtitle", detail), ...nodes);
  modal.showModal();
}
function close() { if (modal.open) modal.close(); dialogType = null; }
function begin() {
  close();
  audioStart(profile.settings);
  controller = mountPlay(profile, actions);
}
function retry() { actions.start(profile.active.level); }
modal.addEventListener("cancel", event => {
  event.preventDefault();
  if (dialogType === "pause") close();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && profile.active?.status === "playing" && app.classList.contains("game") && !modal.open)
    actions.pause(controller.finish);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && app.classList.contains("game") && !modal.open) controller?.finish();
  audioSettings(profile.settings);
  persist();
});
window.addEventListener("pagehide", persist);
document.addEventListener("pointerdown", () => audioStart(profile.settings), { once: true });
document.addEventListener("keydown", () => audioStart(profile.settings), { once: true });
if (profile.active?.presentationPending && profile.active.status === "won") begin(); else actions.home();
