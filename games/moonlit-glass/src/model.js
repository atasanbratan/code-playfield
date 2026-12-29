import { levels, byId } from "./levels.js";
import { createMosaic, randomFor, tryPane } from "./mosaic.js";

export const KEY = "code-playfield-moonlit-glass-v1";
export const defaults = { larger: false, reduced: false, music: true, glass: true };

export function round(id, shuffle = false, random = Math.random) {
  return createMosaic(id, shuffle ? random : randomFor(id));
}

export function fresh() {
  return { restored: [], campaign: round(levels[0].id), replay: null, started: false,
    replayAll: false, settings: { ...defaults } };
}

const counter = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

function validRound(value) {
  const level = byId(value?.id);
  if (!level) return null;
  const result = round(level.id);
  // Old three-shape saves keep completed paintings; the active unfinished
  // window starts the new mosaic, without losing campaign or gallery progress.
  if (Array.isArray(value.order) && value.order.length === result.order.length
    && result.order.every(cell => value.order.includes(cell))) {
    result.order = [...value.order];
    for (const cell of result.order) {
      const angle = value.rotation?.[cell];
      if (Number.isInteger(angle) && angle >= 0 && angle <= 3) result.rotation[cell] = angle;
    }
    if (Array.isArray(value.placed)) {
      result.placed = [...new Set(value.placed)].filter(cell => result.order.includes(cell));
    }
    result.mistakes = counter(value.mistakes);
    result.hints = counter(value.hints);
  }
  if (value.solved === true) result.placed = [...result.order];
  for (const cell of result.placed) result.rotation[cell] = 0;
  result.solved = result.placed.length === result.order.length;
  return result;
}

export function restore(raw) {
  const state = fresh();
  if (!raw || typeof raw !== "object") return state;
  if (Array.isArray(raw.restored)) {
    state.restored = levels.filter(level => raw.restored.includes(level.id)).map(level => level.id);
  }
  state.campaign = validRound(raw.campaign) ?? state.campaign;
  state.replay = validRound(raw.replay);
  state.replayAll = Boolean(state.replay && raw.replayAll);
  state.started = raw.started === true;
  for (const key of Object.keys(defaults)) {
    if (typeof raw.settings?.[key] === "boolean") state.settings[key] = raw.settings[key];
  }
  return state;
}

export function load(storage) {
  try { return restore(JSON.parse((storage ?? globalThis.localStorage).getItem(KEY))); }
  catch { return fresh(); }
}

export function save(state, storage) {
  try { (storage ?? globalThis.localStorage).setItem(KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

export function choose(state, current, pane, cell) {
  const result = tryPane(current, pane, cell);
  if (result === "complete" && !state.restored.includes(current.id)) state.restored.push(current.id);
  return result;
}

export function nextRound(current) {
  const index = levels.findIndex(level => level.id === current.id) + 1;
  return index < levels.length ? round(levels[index].id) : null;
}
