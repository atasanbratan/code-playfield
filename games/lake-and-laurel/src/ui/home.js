import { MODES } from "../model/catalog.js";
import { REWARDS } from "../model/garden.js";
import { nextLevel } from "../model/progress.js";
import { localDate } from "../model/daily.js";
import { complete } from "../model/round.js";
import { el, button, title, divider } from "./dom.js";
import { fullscreenButton } from "./fullscreen.js";
import { projectLine } from "./project-line.js";

export function levelLabel(state, mode) {
  const saved = state[mode].active;
  return saved && !complete(saved) ? "Resume level " + saved.level : "Level " + nextLevel(state, mode);
}

function greeting(hour) {
  if (hour < 5 || hour >= 18) return "Good evening";
  return hour < 12 ? "Good morning" : "Good afternoon";
}

function footer(state, actions, isNew) {
  const foot = el("div", "home-foot");
  const hub = el("a", "", "‹ All games");
  hub.href = "../../";
  foot.append(hub);
  if (!isNew) foot.append(button("Levels", actions.levels, "link-button"));
  foot.append(fullscreenButton());
  return foot;
}

export function homeView(state, actions) {
  // A first visit offers one thing to do. The rest appears after the first win.
  const isNew = state.puzzles === 0;
  const screen = el("section", "home-view");
  screen.append(title("Lake & Laurel", button("Settings", actions.settings),
    isNew ? null : button("Album", actions.album)));
  const intro = el("div", "home-intro");
  intro.append(divider(), el("p", "", isNew ? "Match. Relax. Bloom." : greeting(new Date().getHours())));
  screen.append(intro);
  const menu = el("div", "home-menu" + (isNew ? " first-visit" : ""));
  for (const mode of isNew ? ["classic"] : ["classic", "memory"]) {
    const control = button(isNew ? "Play" : MODES[mode], () => actions.play(mode), mode === "classic" ? "gold" : "");
    control.append(el("small", "", isNew ? "Grow your first roses" : levelLabel(state, mode)));
    menu.append(control);
  }
  if (!isNew) {
    const daily = button("Daily puzzle", actions.daily, "light");
    const done = state.daily[localDate()]?.completed;
    daily.append(el("small", "", done ? "Done today ★" : "New today"));
    const garden = button("My garden", () => actions.garden());
    garden.append(el("small", "", state.rewards.length + " of " + REWARDS.length));
    menu.append(garden, daily);
  }
  menu.append(footer(state, actions, isNew));
  screen.append(menu);
  return screen;
}

export function gardenView(state, actions) {
  const screen = el("section", "home-view garden-view");
  screen.append(title("My Garden", button("Home", actions.home), button("Album", actions.album)));
  const intro = el("div", "home-intro");
  intro.append(divider(), el("p", "", "Lake Como · " + state.rewards.length + " of " + REWARDS.length + " restored"));
  screen.append(intro);
  const panel = el("div", "garden-progress cream");
  const next = REWARDS.find(reward => !state.rewards.includes(reward.id));
  panel.append(el("h2", "", next ? "Level " + next.level + ": " + next.title : "Your garden is in full bloom"));
  panel.append(projectLine(state));
  const row = el("div", "button-row");
  const nameless = state.rewards.includes("cat") && !state.catName;
  row.append(button("Play", () => actions.play("classic"), "gold"));
  if (state.rewards.length) {
    row.append(button(nameless ? "Name your cat" : "Decorate", () => actions.decorate(nameless ? "cat" : undefined)));
  }
  panel.append(row);
  screen.append(panel);
  return screen;
}
