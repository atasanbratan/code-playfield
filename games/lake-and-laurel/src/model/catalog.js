export const FACE_IDS = [
  "poppy", "butterfly", "lemon", "sailboat", "cherries", "iris", "goldfish", "teapot",
  "bicycle", "grapes", "honey", "ladybug", "lighthouse", "oak-leaf", "robin", "shell",
  "strawberry", "sunflower", "violin", "watering-can",
];

export const MODES = { classic: "Classic Match", memory: "Memory Garden", daily: "Daily Puzzle" };
export const LEVELS = 50;
export const MIN_PAIRS = 3;
export const MAX_PAIRS = 12;

export const DIFFICULTIES = { auto: 0, easy: 3, relaxed: 4, moderate: 6, challenge: 8, expert: 12 };
export const nameOf = id => id.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
export const artUrl = id => "./art/" + id + ".webp";
export const faceUrl = id => "./matching-pairs/" + id + ".webp";

export function pairCount(level, difficulty = "auto") {
  return DIFFICULTIES[difficulty] || (level <= 3 ? 3 : level <= 10 ? 4 : level <= 20 ? 6 : level <= 40 ? 8 : 10);
}

export function faceSet(level, count) {
  const start = level <= 4 ? level <= 1 || level === 4 ? 0 : level - 1 : (level * 3) % FACE_IDS.length;
  return Array.from({ length: count }, (_, index) => FACE_IDS[(start + index) % FACE_IDS.length]);
}
