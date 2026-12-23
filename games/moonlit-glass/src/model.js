import { levels, byId } from "./levels.js";

export const KEY = "code-playfield-moonlit-glass-v1";
export const defaults = { larger: false, reduced: false, music: true, glass: true };

export function round(id, shuffle = false, random = Math.random) {
  const order = [...byId(id).shapes];
  if (shuffle) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  return { id, order, hinted: false, solved: false };
}

export function fresh() {
  return { restored: [], campaign: round(levels[0].id), replay: null, started: false,
    replayAll: false, settings: { ...defaults } };
}

function validRound(value) {
  const level = byId(value?.id);
  if (!level) return null;
  const result = round(level.id);
  if (Array.isArray(value.order) && value.order.length === 3
    && level.shapes.every(shape => value.order.includes(shape))) result.order = [...value.order];
  result.hinted = value.hinted === true;
  result.solved = value.solved === true;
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

export function choose(state, current, shape) {
  if (current.solved || !current.order.includes(shape)) return "ignored";
  if (shape !== byId(current.id).answer) return "wrong";
  current.solved = true;
  if (!state.restored.includes(current.id)) state.restored.push(current.id);
  return "correct";
}

export function nextRound(current) {
  const index = levels.findIndex(level => level.id === current.id) + 1;
  return index < levels.length ? round(levels[index].id) : null;
}
