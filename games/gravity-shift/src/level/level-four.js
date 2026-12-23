import { CEILING, FLOOR } from "../config.js";

const cutters = Array.from({ length: 10 }, (_, id) => ({
  id,
  x: 510 + id * 760,
  y: id % 2 ? CEILING + 238 : FLOOR - 238,
  radius: 183 + id % 3 * 12,
  bladeWidth: 19,
  speed: (id % 2 ? -1 : 1) * (1.75 + id % 3 * 0.4),
  phase: id * 0.82,
  arms: 3,
}));

const crystals = cutters.map(cutter => ({
  id: cutter.id,
  x: cutter.x + 110,
  y: cutter.id % 2 ? FLOOR - 85 : CEILING + 85,
}));

export const LEVEL_FOUR = {
  id: 4,
  name: "Rotor Vault",
  description: "Time your flips around rotating industrial cutters.",
  mechanic: "ROTATING CUTTERS",
  accent: "#ffce74",
  palette: ["#291f1c", "#322d2b", "#0c1e25"],
  obstacles: [],
  crystals,
  platforms: [],
  cutters,
  exitX: cutters.at(-1).x + 570,
};
