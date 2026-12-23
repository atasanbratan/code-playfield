import { createRound, complete } from "./round.js";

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
