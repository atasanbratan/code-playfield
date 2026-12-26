import { DIFFICULTIES } from "../model/catalog.js";
import { el, button, title } from "./dom.js";

const pages = [
  { name: "Display", toggles: [["largeText", "Larger text"], ["largeTiles", "Larger tiles"],
    ["reducedMotion", "Reduce motion"]] },
  { name: "Sound", toggles: [["music", "Music"], ["effects", "Sound effects"], ["spoken", "Spoken instructions"]] },
  { name: "Difficulty", toggles: [] },
];
const choices = { auto: "Automatic by level", easy: "Very easy · 3 pairs", relaxed: "Relaxed · 4 pairs",
  moderate: "Moderate · 6 pairs", challenge: "Challenging · 8 pairs", expert: "Expert · 12 pairs" };

export function applySettings(settings) {
  document.body.classList.toggle("large-text", settings.largeText);
  document.body.classList.toggle("large-tiles", settings.largeTiles);
  document.body.classList.toggle("reduced-motion", settings.reducedMotion);
}

function toggleRow(state, actions, key, label) {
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
  return row;
}

function difficultyRow(state, actions) {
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
  return row;
}

export function settingsView(state, actions, page = 0) {
  const screen = el("section", "settings-view paged-view");
  const current = pages[page];
  screen.append(title("Settings", button("Done", actions.home)));
  const panel = el("div", "cream settings-panel paged-panel");
  const heading = el("h2", "page-heading", current.name + " · " + (page + 1) + " / " + pages.length);
  panel.append(heading);
  for (const [key, label] of current.toggles) panel.append(toggleRow(state, actions, key, label));
  if (page === 2) {
    panel.append(difficultyRow(state, actions),
      el("p", "small-note", "Applies to new puzzles. Saved boards stay the same."));
  }
  const nav = el("div", "button-row page-nav");
  const previous = button("Previous", () => actions.settings(page - 1));
  const next = button("Next", () => actions.settings(page + 1), "gold");
  previous.disabled = page === 0;
  next.disabled = page === pages.length - 1;
  nav.append(previous, next);
  panel.append(nav);
  screen.append(panel);
  return screen;
}
