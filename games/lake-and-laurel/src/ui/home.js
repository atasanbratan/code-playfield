import { MODES, REWARDS } from "../model/catalog.js";
import { nextLevel } from "../model/progress.js";
import { complete } from "../model/round.js";
import { el, button, title, divider } from "./dom.js";
import { fullscreenButton } from "./fullscreen.js";

export function showDecorations(state, visible) {
  for (const reward of REWARDS) {
    document.querySelector(".decoration." + reward.id).hidden = !visible || !state.rewards.includes(reward.id);
  }
}

function levelLabel(state, mode) {
  const saved = state[mode].active;
  return saved && !complete(saved) ? "Resume level " + saved.level : "Level " + nextLevel(state, mode);
}

export function homeView(state, actions) {
  const screen = el("section", "home-view");
  screen.append(title("Lake & Laurel", button("Settings", actions.settings), button("Album", actions.album)));
  const intro = el("div", "home-intro");
  intro.append(divider(), el("p", "", "Match. Relax. Bloom."));
  screen.append(intro);
  const menu = el("div", "home-menu");
  for (const mode of ["classic", "memory"]) {
    const control = button(MODES[mode], () => actions.play(mode), mode === "classic" ? "gold" : "");
    control.append(el("small", "", levelLabel(state, mode)));
    menu.append(control);
  }
  menu.append(button("My garden", actions.garden), button("Daily puzzle", actions.daily, "light"));
  const foot = el("div", "home-foot");
  const hub = el("a", "", "‹ All games");
  hub.href = "../../";
  foot.append(hub, button("Levels", actions.levels, "link-button"), fullscreenButton());
  menu.append(foot);
  screen.append(menu);
  return screen;
}

export function gardenView(state, actions) {
  const screen = el("section", "home-view garden-view");
  screen.append(title("My Garden", button("Home", actions.home), button("Album", actions.album)));
  const intro = el("div", "home-intro");
  intro.append(divider(), el("p", "", "Lake Como · " + state.rewards.length + "/" + REWARDS.length + " restored"));
  screen.append(intro);
  const panel = el("div", "garden-progress cream");
  const next = REWARDS.find(reward => !state.rewards.includes(reward.id));
  panel.append(el("h2", "", next ? "Next: " + next.title : "Your garden is blooming!"));
  panel.append(el("p", "", next ? "Complete level " + next.level + " in either mode."
    : "All four garden treasures restored."));
  panel.append(el("p", "", "★ " + state.stars + " stars · " + state.discoveries.length + " illustrations"));
  panel.append(button("Play a puzzle", () => actions.play("classic"), "gold"));
  screen.append(panel);
  return screen;
}
