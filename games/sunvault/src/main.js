import { load, save, start, tally } from "./model/progress.js";
import { homeMenu, mapMenu, bookMenu, settingsMenu } from "./ui/menus.js";
import { mountPlay } from "./ui/play.js";
import { audioStart, audioSettings, cue } from "./ui/audio.js";
import { app, modal, button, el, notify, image } from "./ui/dom.js";

const profile = load();
let controller;
let dialogType;
const persist = () => { if (!save(profile)) notify("Progress could not be saved."); };
const actions = {
  changed() { tally(profile); persist(); audioSettings(profile.settings); },
  home() {
    close();
    document.body.classList.remove("empowered-world");
    homeMenu(profile, actions);
  },
  levels: () => mapMenu(profile, actions),
  book: page => bookMenu(profile, page, actions),
  settings: () => settingsMenu(profile, actions),
  continue() {
    if (profile.active?.status === "playing") begin();
    else actions.start(profile.unlocked);
  },
  start(level) {
    if (!start(profile, level)) return;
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
    if (modal.open) return;
    const game = profile.active;
    const won = game.status === "won";
    if (won) {
      const final = game.level === 10;
      show(final ? "The Owl's Oath" : "Chamber restored", game.score.toLocaleString() + " points",
        "result", image("icons/" + (final ? "chest" : "star"), "", "reward-icon"),
        el("p", "story", final ? "All ten chambers restored. The first fountain flows." : "An ancient seal awakens."),
        button(final ? "Return to sanctuary" : "Next chamber",
          final ? actions.home : () => actions.start(game.level + 1), "gold"),
        button("Replay", retry), button("Home", actions.home));
      cue(profile.settings, "eclipse");
    } else show("The light fades", "No moves left. Try a new route.", "result",
      button("Try again", retry, "gold"), button("Home", actions.home));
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
  if (event.key === "Escape" && app.classList.contains("game") && !modal.open) actions.pause(controller.finish);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && app.classList.contains("game") && !modal.open) controller?.finish();
  audioSettings(profile.settings);
  persist();
});
window.addEventListener("pagehide", persist);
document.addEventListener("pointerdown", () => audioStart(profile.settings), { once: true });
document.addEventListener("keydown", () => audioStart(profile.settings), { once: true });
actions.home();
