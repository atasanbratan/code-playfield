import { course, familySize, home, stride, trails } from "./trails.js";

export const step = 1 / 120;
export const windowSize = 38;

export function createGame(index = 0) {
  const trail = trails[index];
  return {
    index, trail, ...course(trail), mode: "ready", distance: 0, age: 0, time: 0,
    cursor: 0, hearts: 3, perfect: 0, saved: 0, streak: 0, events: [], move: null
  };
}

export function approach(game) {
  return game.waves[game.cursor]?.distance - game.distance;
}

export function lit(game) {
  const wave = game.waves[game.cursor];
  if (!wave || game.mode === "stumble") return false;
  if (game.move && game.distance - game.move.start < 112) return false;
  return Math.abs(approach(game)) <= windowSize;
}

export function signal(game, call) {
  if (call !== "jump" && call !== "duck") return;
  if (game.mode === "ready") game.mode = "run";
  if (game.mode !== "run" || !game.waves[game.cursor]) return;
  if (game.move && game.distance - game.move.start < 112) return;
  game.move = { call, start: game.distance };
  game.events.push(call);
}

export function lift(game) {
  if (!game.move) return 0;
  const t = (game.distance - game.move.start) / 160;
  return Math.max(0, 4 * t * (1 - t));
}

function resolve(game, wave) {
  // The group reaches the hazard 80 units beyond the center of the cue.
  const error = game.move ? Math.abs(wave.distance - game.move.start) : Infinity;
  const cleared = game.move?.call === wave.call && error <= windowSize;
  game.cursor++;
  if (cleared) {
    game.streak++;
    if (error <= 17) game.perfect++;
    game.events.push(error <= 17 ? "perfect" : "safe");
  } else {
    game.hearts--;
    game.streak = 0;
    game.mode = "stumble";
    game.age = 0;
    game.events.push("miss");
  }
}

function advance(game) {
  const travel = step * stride / game.trail.seconds;
  game.distance += travel;
  for (const puff of game.babies) {
    const previous = puff.x;
    puff.x += travel;
    if (previous < home && puff.x >= home) {
      game.saved++;
      game.events.push("home");
    }
  }
  const wave = game.waves[game.cursor];
  if (wave && game.distance >= wave.distance + 80) resolve(game, wave);
  if (game.saved === familySize) {
    game.mode = "cheer";
    game.age = 0;
    game.events.push("cheer");
  }
}

export function tick(game) {
  if (game.mode === "won" || game.mode === "lost") return;
  game.time += step;
  game.age += step;
  if (game.mode === "run") advance(game);
  else if (game.mode === "stumble" && game.age >= 0.72) {
    game.mode = game.hearts ? "run" : "lost";
    game.move = null;
  } else if (game.mode === "cheer" && game.age >= 1.4) game.mode = "won";
}

export function rating(game) {
  if (game.mode !== "won") return 0;
  if (game.hearts === 3 && game.perfect >= game.waves.length * 0.7) return 3;
  return game.hearts >= 2 ? 2 : 1;
}
