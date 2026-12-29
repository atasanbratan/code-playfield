import { TILE, open, tile, center, path } from "./maze.js";

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function canStand(grid, x, y, radius) {
  return [-radius, radius].every(dx => [-radius, radius].every(dy =>
    open(grid, Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))));
}

export function move(grid, actor, dx, dy, radius) {
  if (canStand(grid, actor.x + dx, actor.y, radius)) actor.x += dx;
  if (canStand(grid, actor.x, actor.y + dy, radius)) actor.y += dy;
}

export function makeSpider(cell, index) {
  return { ...center(cell), index, angle: 0, target: null, phase: 0, travel: 0, frozen: 0 };
}

export function chase(grid, spider, player, speed, dt) {
  if (spider.frozen > 0) {
    spider.frozen = Math.max(0, spider.frozen - dt);
    return;
  }
  if (!spider.target || distance(spider, spider.target) < .4) {
    const route = path(grid, tile(spider), tile(player));
    spider.target = route.length > 1 ? center(route[1]) : { x: player.x, y: player.y };
  }
  const dx = spider.target.x - spider.x, dy = spider.target.y - spider.y;
  const length = Math.hypot(dx, dy);
  if (length < .001) return;
  const step = Math.min(length, speed * dt);
  const previous = { x: spider.x, y: spider.y };
  move(grid, spider, dx / length * step, dy / length * step, 3);
  const travelled = distance(previous, spider);
  spider.travel += travelled;
  if (travelled < .001) spider.target = null;
  const angle = Math.atan2(dy, dx);
  const delta = Math.atan2(Math.sin(angle - spider.angle), Math.cos(angle - spider.angle));
  spider.angle += delta * Math.min(1, dt * 14);
}
