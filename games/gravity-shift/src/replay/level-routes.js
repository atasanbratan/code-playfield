import { Game } from "../game.js";

// Reference solutions are deterministic teaching/test replays, not a bot during play.
export function routeFlipPositions(level) {
  let direction = 1;
  const flips = [];
  const targets = level.id === 3 ? level.platforms : level.id === 4 ? level.cutters : level.obstacles;

  for (const target of targets) {
    const wanted = level.id === 3 ? (target.approach === "bottom" ? -1 : 1)
      : level.id === 4 ? (target.id % 2 ? 1 : -1) : (target.side === "bottom" ? -1 : 1);
    if (wanted === direction) continue;
    const approach = level.id === 3 ? 50 : level.id === 4 ? 420 : 320;
    flips.push(target.x - approach);
    direction = wanted;
  }
  return flips;
}

export function runLevelRoute(level, startWithTap = false) {
  const game = new Game(() => {}, level);
  const flips = routeFlipPositions(level);
  let index = 0;
  if (startWithTap) { game.input(); index++; }
  else game.start();

  while (game.status === "running" && game.time < 40) {
    if (index < flips.length && game.x >= flips[index]) {
      game.input();
      index++;
    }
    game.step();
  }
  return game;
}
