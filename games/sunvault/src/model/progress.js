import { levels } from "./levels.js";
import { newGame } from "./game.js";
import { fixed, isGem, COLORS } from "./board.js";
import { legalMoves, matches } from "./matches.js";

export const KEY = "code-playfield-sunvault-v1";
export const defaults = { sound: true, motion: true, haptics: true, fast: false };
export function fresh() {
  return { unlocked: 1, wins: {}, spells: [], styles: {}, settings: { ...defaults }, active: null };
}

function validGame(game) {
  if (!levels.some(level => level.id === game?.level)) return false;
  if (!Array.isArray(game.board) || game.board.length !== 64
    || !game.board.every(v => fixed(v) || isGem(v))) return false;
  if (!Array.isArray(game.damage) || game.damage.length !== 64 || !game.damage.every(Number.isInteger)) return false;
  if (!["moves", "target", "progress", "score", "streak", "energy", "empowered", "refunds", "seed"]
    .every(key => Number.isInteger(game[key]) && game[key] >= 0)) return false;
  if (!["any", "C", "V", ...COLORS].includes(game.goal) || !Array.isArray(game.spells)) return false;
  return ["playing", "lost", "won"].includes(game.status)
    && (game.status !== "playing" || (!matches(game.board).length && legalMoves(game.board).length > 0));
}

export function load(storage) {
  try {
    const raw = JSON.parse((storage ?? globalThis.localStorage).getItem(KEY));
    const profile = fresh();
    if (!raw) return profile;
    for (const level of levels) {
      const score = raw.wins?.[level.id];
      if (Number.isInteger(score) && score > 0) profile.wins[level.id] = score;
    }
    profile.unlocked = Math.min(levels.length, Math.max(1, ...Object.keys(profile.wins).map(n => +n + 1)));
    for (const key of Object.keys(defaults)) {
      if (typeof raw.settings?.[key] === "boolean") profile.settings[key] = raw.settings[key];
    }
    profile.spells = Array.isArray(raw.spells) ? raw.spells.filter(x => typeof x === "string") : [];
    for (const [id, style] of Object.entries(raw.styles ?? {})) {
      if (style === "gold" || style === "azure") profile.styles[id] = style;
    }
    if (validGame(raw.active)) profile.active = raw.active;
    return profile;
  } catch { return fresh(); }
}

export function save(profile, storage) {
  try { (storage ?? globalThis.localStorage).setItem(KEY, JSON.stringify(profile)); return true; }
  catch { return false; }
}

export function start(profile, levelId) {
  if (levelId > profile.unlocked || !levels.some(level => level.id === levelId)) return false;
  profile.active = newGame(levelId);
  return true;
}

export function tally(profile) {
  const game = profile.active;
  if (!game) return;
  for (const spell of game.spells) {
    if (!profile.spells.includes(spell)) profile.spells.push(spell);
  }
  if (game.status === "won") {
    game.firstClear ??= !profile.wins[game.level];
    profile.wins[game.level] = Math.max(profile.wins[game.level] ?? 0, game.score);
    profile.unlocked = Math.max(profile.unlocked, Math.min(levels.length, game.level + 1));
  }
}
