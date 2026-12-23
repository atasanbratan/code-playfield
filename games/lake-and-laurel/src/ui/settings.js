import { DIFFICULTIES, LEVELS, MODES } from "../model/catalog.js";
import { nextLevel } from "../model/progress.js";
import { el, button, title } from "./dom.js";

const toggles = [
  ["largeText", "Larger text"], ["largeTiles", "Larger tiles"], ["reducedMotion", "Reduce motion"],
  ["music", "Music"], ["effects", "Sound effects"], ["spoken", "Spoken instructions"],
];
const choices = { auto: "Automatic by level", easy: "Very easy · 3 pairs", relaxed: "Relaxed · 4 pairs",
  moderate: "Moderate · 6 pairs", challenge: "Challenging · 8 pairs" };

export function applySettings(settings) {
  document.body.classList.toggle("large-text", settings.largeText);
  document.body.classList.toggle("large-tiles", settings.largeTiles);
  document.body.classList.toggle("reduced-motion", settings.reducedMotion);
}

export function settingsView(state, actions) {
  const screen = el("section", "settings-view");
  screen.append(title("Settings", button("Home", actions.home)));
  const panel = el("div", "cream settings-panel");
  for (const [key, label] of toggles) {
    const row = el("div", "setting-row");
    const control = button(state.settings[key] ? "On" : "Off", () => {
      state.settings[key] = !state.settings[key];
      control.textContent = state.settings[key] ? "On" : "Off";
      control.setAttribute("aria-pressed", String(state.settings[key]));
      control.classList.toggle("gold", state.settings[key]);
      actions.settingsChanged();
    }, state.settings[key] ? "gold" : "");
    control.setAttribute("aria-label", label);
    control.setAttribute("aria-pressed", String(state.settings[key]));
    row.append(el("span", "", label), control);
    panel.append(row);
  }
  const row = el("label", "setting-row difficulty-row");
  row.append(el("span", "", "New puzzle difficulty"));
  const select = el("select");
  for (const key of Object.keys(DIFFICULTIES)) {
    const option = el("option", "", choices[key]);
    option.value = key;
    select.append(option);
  }
  select.value = state.settings.difficulty;
  select.addEventListener("change", () => {
    state.settings.difficulty = select.value;
    actions.settingsChanged();
  });
  row.append(select);
  panel.append(row, el("p", "small-note", "Changing difficulty affects new puzzles, not your saved board."),
    button("Done", actions.home, "gold"));
  screen.append(panel);
  return screen;
}

export function levelsView(state, actions, mode = "classic") {
  const screen = el("section", "settings-view");
  screen.append(title("Choose a level", button("Home", actions.home)));
  const panel = el("div", "cream levels-panel");
  const tabs = el("div", "button-row");
  for (const key of ["classic", "memory"]) {
    tabs.append(button(MODES[key], () => actions.levels(key), key === mode ? "gold" : ""));
  }
  const grid = el("div", "level-grid");
  for (let level = 1; level <= LEVELS; level++) {
    const done = state[mode].completed.includes(level);
    const tile = button(String(level) + (done ? " ★" : ""), () => actions.play(mode, level, done));
    tile.disabled = !done && level > nextLevel(state, mode);
    tile.classList.toggle("gold", !done && !tile.disabled);
    tile.setAttribute("aria-label", "Level " + level + (done ? ", completed, replay" : ""));
    grid.append(tile);
  }
  panel.append(tabs, el("p", "", "Choose an unlocked level or replay a favourite."), grid);
  screen.append(panel);
  return screen;
}
