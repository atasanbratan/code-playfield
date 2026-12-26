import { FACE_IDS } from "./catalog.js";
import { createRound, complete, faceOf } from "./round.js";

export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

export function dailySeed(date) {
  let hash = 2166136261;
  for (const char of date) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function openDaily(state, date, replay = false) {
  const existing = state.daily[date];
  if (existing && !replay && !complete(existing.round)) return existing.round;
  const seed = dailySeed(date);
  const round = createRound("daily", 4 + seed % 17, "relaxed", seed);
  state.daily[date] = { round, completed: existing?.completed ?? false };
  return round;
}

export function shiftDate(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return localDate(new Date(year, month - 1, day + days));
}

// The illustration that fronts a day's puzzle; always one of its own pictures.
export function dailyFace(date) {
  const seed = dailySeed(date);
  return faceOf(createRound("daily", 4 + seed % 17, "relaxed", seed).order[0]);
}

// One small gift waits on the path each day. Missing a day costs nothing.
export const dailyGift = date => FACE_IDS[dailySeed("gift " + date) % FACE_IDS.length];

export function openGift(state, date) {
  if (state.visits.includes(date)) return null;
  state.visits.push(date);
  const face = dailyGift(date);
  if (!state.discoveries.includes(face)) state.discoveries.push(face);
  return face;
}
