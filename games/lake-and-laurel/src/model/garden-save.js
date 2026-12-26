import { DIFFICULTIES } from "./catalog.js";
import { STYLES } from "./garden.js";

export const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value);
export const cleanName = name => [...name.replace(/\s+/g, " ").trim()].slice(0, 14).join("");

export function restoreSettings(state, raw) {
  for (const [key, value] of Object.entries(state.settings)) {
    if (typeof value === "boolean" && typeof raw.settings?.[key] === "boolean") state.settings[key] = raw.settings[key];
  }
  if (Object.hasOwn(DIFFICULTIES, raw.settings?.difficulty)) state.settings.difficulty = raw.settings.difficulty;
}

// Read the garden part of a save; anything unknown falls back to a default.
export function restoreGarden(state, raw) {
  // Older saves did not count puzzles; every star was one.
  state.puzzles = Number.isInteger(raw.puzzles) && raw.puzzles >= state.stars ? raw.puzzles : state.stars;
  if (Array.isArray(raw.visits)) state.visits = [...new Set(raw.visits.filter(isDate))];
  for (const [id, style] of Object.entries(STYLES)) {
    if (Object.hasOwn(style.options, raw.choices?.[id])) state.choices[id] = raw.choices[id];
  }
  if (typeof raw.catName === "string") state.catName = cleanName(raw.catName);
}
