import { STATUS, CEILING, FLOOR } from "../config.js";

export function checkSpecialPasses(game) {
  if (game.status !== STATUS.RUNNING) return;

  for (const obstacle of game.level.obstacles) {
    if (!obstacle.motion || game.x < obstacle.x + obstacle.width) continue;
    const key = "piston-" + obstacle.id;
    if (game.passed.has(key)) continue;
    game.passed.add(key);
    game.emit("piston_clear", { obstacle: obstacle.id });
    const y = obstacle.side === "top" ? CEILING : FLOOR;
    game.burst(obstacle.x + obstacle.width, y, "#ff9c76", 20);
  }

  for (const section of game.level.segments ?? []) {
    const last = section.needles.at(-1);
    if (!last || game.x < last.x + last.width) continue;
    const key = "needle-" + section.id;
    if (game.passed.has(key)) continue;
    game.passed.add(key);
    game.emit("needle_clear", { segment: section.id });
    const y = last.side === "top" ? CEILING : FLOOR;
    game.burst(last.x + last.width, y, "#e2a4fc", 20);
  }

  for (const cutter of game.level.cutters) {
    if (game.x < cutter.x + cutter.radius) continue;
    const key = "cutter-" + cutter.id;
    if (game.passed.has(key)) continue;
    game.passed.add(key);
    game.emit("cutter_clear", { cutter: cutter.id });
    game.burst(cutter.x, cutter.y, "#ffce74", 26);
  }
}
