import { createMaze, center, START, EXIT, objectives } from "./maze.js";
import { distance, move, makeSpider, chase } from "./movement.js";

const seeds = [3883, 4605, 5325];
const spiders = [{ x: 17, y: 11 }, { x: 13, y: 5 }, { x: 3, y: 11 }];

export const LEVELS = ["The Cellar", "The Nest", "Last Light"];

export function newGame(level = 0, lives = 3) {
  const grid = createMaze(seeds[level]);
  return {
    level, lives, grid, player: { ...center(START), angle: 0, travel: 0 },
    exit: center(EXIT), fuses: objectives(grid).map(point => ({ ...point, taken: false })),
    spiders: spiders.slice(0, level + 1).map(makeSpider),
    cooldown: 0, flash: 0, grace: 2.5, time: 0, status: "playing", events: []
  };
}

export function step(game, input, dt) {
  if (game.status !== "playing") return;
  game.events = [];
  game.time += dt;
  game.grace = Math.max(0, game.grace - dt);
  game.cooldown = Math.max(0, game.cooldown - dt);
  game.flash = Math.max(0, game.flash - dt);
  const p = game.player;
  const magnitude = Math.hypot(input.x, input.y);
  if (magnitude > .01) {
    const before = { x: p.x, y: p.y };
    p.angle = Math.atan2(input.y, input.x);
    const scale = 55 * dt / Math.max(1, magnitude);
    move(game.grid, p, input.x * scale, input.y * scale, 3.5);
    p.travel += distance(before, p);
    if (Math.floor(before.x / 5) !== Math.floor(p.x / 5) ||
        Math.floor(before.y / 5) !== Math.floor(p.y / 5)) game.events.push("step");
  }
  if (input.flash && game.cooldown <= 0) {
    game.flash = .6;
    game.cooldown = 7;
    for (const spider of game.spiders) {
      if (distance(p, spider) < 64) spider.frozen = 2;
    }
    game.events.push("near");
  }
  for (const fuse of game.fuses) {
    if (!fuse.taken && distance(fuse, p) < 6) {
      fuse.taken = true;
      fuse.collectedAt = game.time;
      game.events.push("collect");
    }
  }
  if (game.fuses.every(fuse => fuse.taken) && distance(p, game.exit) < 6) {
    game.status = game.level === LEVELS.length - 1 ? "won" : "complete";
    game.events.push("win");
    return;
  }
  if (game.time < 2.5) return;
  for (const spider of game.spiders) {
    chase(game.grid, spider, p, 31 + game.level * 5, dt);
    if (game.grace > 0 || distance(p, spider) > 7 || spider.frozen > 0) continue;
    game.lives--;
    game.hurtAt = game.time;
    game.events.push("hurt");
    if (!game.lives) {
      game.status = "dead";
      return;
    }
    Object.assign(p, center(START));
    game.spiders = spiders.slice(0, game.level + 1).map(makeSpider);
    game.grace = 3;
    return;
  }
}

export function threat(game) {
  return Math.max(0, Math.min(1, 1 - Math.min(...game.spiders.map(s => distance(game.player, s))) / 90));
}
