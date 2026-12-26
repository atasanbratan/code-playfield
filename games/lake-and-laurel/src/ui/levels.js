import { LEVELS, MODES } from "../model/catalog.js";
import { REWARDS } from "../model/garden.js";
import { nextLevel } from "../model/progress.js";
import { el, button, title } from "./dom.js";

const PAGE_SIZE = 10;
export const levelPageCount = Math.ceil(LEVELS / PAGE_SIZE);
export function levelPageFor(level) {
  return Math.min(levelPageCount - 1, Math.max(0, Math.floor((level - 1) / PAGE_SIZE)));
}

export function levelsView(state, actions, mode = "classic", requestedPage) {
  const screen = el("section", "settings-view paged-view");
  const next = nextLevel(state, mode);
  const page = requestedPage ?? levelPageFor(next);
  const first = page * PAGE_SIZE + 1;
  const last = Math.min(LEVELS, first + PAGE_SIZE - 1);
  screen.append(title("Choose a level", button("Home", actions.home)));
  const panel = el("div", "cream levels-panel paged-panel");
  const tabs = el("div", "button-row mode-tabs");
  for (const key of ["classic", "memory"]) tabs.append(button(MODES[key], () => actions.levels(key),
    key === mode ? "gold" : ""));
  const grid = el("div", "level-grid");
  for (let level = first; level <= last; level++) {
    const done = state[mode].completed.includes(level);
    const gift = REWARDS.find(reward => reward.level === level && !state.rewards.includes(reward.id));
    const tile = button(String(level) + (done ? " ★" : gift ? " ✿" : ""), () => actions.play(mode, level, done));
    tile.disabled = !done && level > next;
    tile.classList.toggle("gold", !done && !tile.disabled);
    tile.setAttribute("aria-label", "Level " + level
      + (done ? ", completed, replay" : gift ? ", grows " + gift.title : ""));
    grid.append(tile);
  }
  const nav = el("div", "button-row page-nav");
  const previous = button("Previous", () => actions.levels(mode, page - 1));
  const forward = button("Next", () => actions.levels(mode, page + 1), "gold");
  previous.disabled = page === 0;
  forward.disabled = page === levelPageCount - 1;
  nav.append(previous, forward);
  const heading = el("p", "page-heading", "Levels " + first + "–" + last + " · " + (page + 1) + "/" + levelPageCount);
  panel.append(tabs, heading,
    grid, nav);
  screen.append(panel);
  return screen;
}
