import { LEVEL_ONE } from "./level-one.js";
import { LEVEL_TWO } from "./level-two.js";
import { LEVEL_THREE } from "./level-three.js";
import { LEVEL_FOUR } from "./level-four.js";

export const levels = [LEVEL_ONE, LEVEL_TWO, LEVEL_THREE, LEVEL_FOUR];

export function levelById(id) {
  return levels.find(level => level.id === Number(id)) ?? LEVEL_ONE;
}
