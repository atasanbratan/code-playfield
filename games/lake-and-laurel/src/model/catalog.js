export const FACE_IDS = [
  "poppy", "butterfly", "lemon", "sailboat", "cherries", "iris", "goldfish", "teapot",
  "bicycle", "grapes", "honey", "ladybug", "lighthouse", "oak-leaf", "robin", "shell",
  "strawberry", "sunflower", "violin", "watering-can",
];

export const MODES = { classic: "Classic Match", memory: "Memory Garden", daily: "Daily Puzzle" };
export const LEVELS = 30;
export const REWARDS = [
  { level: 1, id: "roses", title: "First roses", message: "You grew your first roses." },
  { level: 3, id: "bench", title: "Garden bench", message: "A peaceful place to sit by the lake." },
  { level: 4, id: "cat", title: "Garden companion", message: "A new little friend has come to stay." },
  { level: 5, id: "fountain", title: "Marble fountain", message: "Water is flowing in your garden again." },
];

export const DIFFICULTIES = { auto: 0, easy: 3, relaxed: 4, moderate: 6, challenge: 8 };
export const nameOf = id => id.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
export const artUrl = id => "./art/" + id + ".webp";
export const faceUrl = id => "./matching-pairs/" + id + ".webp";

export function pairCount(level, difficulty = "auto") {
  return DIFFICULTIES[difficulty] || (level <= 3 ? 3 : level <= 10 ? 4 : level <= 20 ? 6 : 8);
}

export function faceSet(level, count) {
  const start = level <= 4 ? level <= 1 || level === 4 ? 0 : level - 1 : (level * 3) % FACE_IDS.length;
  return Array.from({ length: count }, (_, index) => FACE_IDS[(start + index) % FACE_IDS.length]);
}
