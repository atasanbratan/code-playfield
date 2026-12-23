import { CEILING, FLOOR, EXIT_X } from "../config.js";

const obstacleWidths = [166, 212, 142, 205, 146, 224];
const obstacleHeights = [176, 246, 138, 210, 160, 252];

// Obstacles alternate between the floor and ceiling along the corridor.
export const obstacles = Array.from({ length: 12 }, (_, id) => ({
  id,
  x: 245 + id * 562,
  width: obstacleWidths[id % obstacleWidths.length],
  height: obstacleHeights[id % obstacleHeights.length],
  side: id % 2 ? "top" : "bottom",
}));

// Each crystal sits across from its matching obstacle.
export const crystals = obstacles.map((obstacle) => ({
  id: obstacle.id,
  x: obstacle.x + obstacle.width * 0.5,
  y: obstacle.side === "bottom" ? CEILING + 85 : FLOOR - 85,
}));

export const LEVEL_ONE = {
  id: 1,
  name: "Gravity Shift",
  description: "The original challenge: flip between the floor and ceiling.",
  mechanic: "GRAVITY REVERSAL",
  accent: "#74f0dc",
  palette: null,
  obstacles,
  crystals,
  platforms: [],
  cutters: [],
  exitX: EXIT_X,
};
