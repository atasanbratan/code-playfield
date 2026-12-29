import { trails as levels } from "./trails.js";

const key = "puff-parade-v1";

export function load() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(key));
  } catch {
    // Progress is optional when storage is blocked.
  }
  const scores = levels.map((_, i) => {
    const score = data?.scores?.[i];
    return Number.isInteger(score) && score >= 0 && score <= 3 ? score : -1;
  });
  return { scores, muted: data?.muted === true };
}

export function save(progress) {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // The current session keeps its own scores.
  }
}

export function nextLevel(progress) {
  const first = progress.scores.indexOf(-1);
  return first === -1 ? levels.length - 1 : first;
}
