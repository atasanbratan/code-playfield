import { CEILING, FLOOR } from "../config.js";

const sides = ["bottom", "top", "top", "bottom", "top", "bottom", "bottom", "top", "bottom", "top"];
const widths = [195, 225, 165, 250, 190, 240, 175, 210, 252, 175];

const obstacles = sides.map((side, id) => ({
  id,
  side,
  x: 420 + id * 680,
  width: widths[id],
  height: 128 + (id * 37 % 120),
  motion: { amplitude: 105 + id % 3 * 22, speed: 2.2 + id % 3 * 0.3, phase: id * 1.17 },
}));

const crystals = obstacles.map(obstacle => ({
  id: obstacle.id,
  x: obstacle.x + obstacle.width / 2,
  y: obstacle.side === "bottom" ? CEILING + 85 : FLOOR - 85,
}));

export const LEVEL_TWO = {
  id: 2,
  name: "Pulse Foundry",
  description: "Read the moving pistons and change rails.",
  mechanic: "PULSING OBSTACLES",
  accent: "#ff9470",
  palette: ["#301c30", "#492431", "#151625"],
  obstacles,
  crystals,
  platforms: [],
  cutters: [],
  exitX: obstacles.at(-1).x + 570,
};
