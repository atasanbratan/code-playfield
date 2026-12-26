import { FACE_IDS, LEVELS } from "./catalog.js";
import { REWARDS, defaultChoices } from "./garden.js";
import { isDate, restoreGarden, restoreSettings } from "./garden-save.js";
import { createRound, complete, validRound } from "./round.js";

const KEY = "code-playfield-lake-and-laurel-v1";
export const DEFAULT_SETTINGS = {
  largeText: false, largeTiles: false, reducedMotion: false, music: true, effects: true, spoken: false,
  difficulty: "auto",
};
const emptyMode = () => ({ completed: [], active: null, boards: {} });

export function newState() {
  return { settings: { ...DEFAULT_SETTINGS }, classic: emptyMode(), memory: emptyMode(),
    daily: {}, discoveries: [], rewards: [], stars: 0,
    puzzles: 0, visits: [], choices: defaultChoices(), catName: "" };
}

export function restore(raw) {
  const state = newState();
  if (!raw || typeof raw !== "object") return state;
  restoreSettings(state, raw);
  for (const mode of ["classic", "memory"]) {
    if (Array.isArray(raw[mode]?.completed)) {
      const completed = raw[mode].completed.filter(n => Number.isInteger(n) && n >= 1 && n <= LEVELS);
      state[mode].completed = [...new Set(completed)];
    }
    for (const [level, round] of Object.entries(raw[mode]?.boards || {})) {
      if (validRound(round, mode) && Number(level) === round.level) state[mode].boards[level] = round;
    }
    if (validRound(raw[mode]?.active, mode)) {
      const active = raw[mode].active;
      state[mode].boards[active.level] = active;
      state[mode].active = active;
    }
  }
  for (const [date, entry] of Object.entries(raw.daily || {})) {
    if (isDate(date) && validRound(entry?.round, "daily")) {
      state.daily[date] = { round: entry.round, completed: entry.completed === true };
    }
  }
  if (Array.isArray(raw.discoveries)) {
    state.discoveries = [...new Set(raw.discoveries.filter(id => FACE_IDS.includes(id)))];
  }
  // Levels finished before an upgrade existed still earn it.
  state.rewards = REWARDS.filter(({ id, level }) => raw.rewards?.includes?.(id)
    || state.classic.completed.includes(level) || state.memory.completed.includes(level)).map(r => r.id);
  state.stars = state.classic.completed.length + state.memory.completed.length
    + Object.values(state.daily).filter(entry => entry.completed).length;
  restoreGarden(state, raw);
  return state;
}

export function loadState(storage) {
  try { return restore(JSON.parse((storage ?? globalThis.localStorage).getItem(KEY) || "null")); }
  catch { return newState(); }
}

export function saveState(state, storage) {
  try { (storage ?? globalThis.localStorage).setItem(KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

export function nextLevel(state, mode) {
  for (let level = 1; level <= LEVELS; level++) if (!state[mode].completed.includes(level)) return level;
  // The chapter is finished: keep strolling through its levels.
  return state.puzzles % LEVELS + 1;
}

export function openRound(state, mode, level = nextLevel(state, mode), replay = false) {
  const progress = state[mode];
  const saved = progress.boards[level];
  if (!replay && saved && !complete(saved)) {
    progress.active = saved;
    return saved;
  }
  progress.active = createRound(mode, level, state.settings.difficulty);
  progress.boards[level] = progress.active;
  return progress.active;
}

export function recordDiscovery(state, face) {
  if (FACE_IDS.includes(face) && !state.discoveries.includes(face)) state.discoveries.push(face);
}

export function finishRound(state, round, dailyDate) {
  if (!complete(round)) return null;
  state.puzzles++;
  const previous = round.mode === "daily" ? state.daily[dailyDate].completed
    : state[round.mode].completed.includes(round.level);
  if (previous) return null;
  if (round.mode === "daily") state.daily[dailyDate].completed = true;
  else state[round.mode].completed.push(round.level);
  state.stars++;
  const reward = round.mode !== "daily" && REWARDS.find(r => r.level === round.level && !state.rewards.includes(r.id));
  if (reward) state.rewards.push(reward.id);
  return { reward: reward || null };
}
