import { PLAYER_RADIUS } from "../config.js";

// A floating shelf supports either face, depending on gravity direction.
const platforms = Array.from({ length: 9 }, (_, id) => ({
  id,
  x: 170 + id * 730,
  y: id % 2 ? 1005 - (id % 3) * 21 : 780 + (id % 3) * 25,
  width: 380 + id % 3 * 35,
  height: 36,
  approach: id % 2 ? "top" : "bottom",
}));

const crystals = platforms.map(platform => ({
  id: platform.id,
  x: platform.x + platform.width * 0.68,
  y: platform.approach === "top"
    ? platform.y - PLAYER_RADIUS
    : platform.y + platform.height + PLAYER_RADIUS,
}));

// The rail opposite each transfer shelf is occupied by a block.
const obstacles = platforms.map(platform => ({
  id: platform.id,
  x: platform.x + 192,
  width: 168,
  height: 178 + (platform.id % 3) * 32,
  side: platform.approach === "bottom" ? "bottom" : "top",
}));

export const LEVEL_THREE = {
  id: 3,
  name: "Skybridge",
  description: "Land on floating transfer platforms, even upside down.",
  mechanic: "TWO-SIDED PLATFORMS",
  accent: "#8c9dff",
  palette: ["#17253e", "#1b304c", "#11172c"],
  obstacles,
  crystals,
  platforms,
  cutters: [],
  exitX: platforms.at(-1).x + platforms.at(-1).width + 365,
};
