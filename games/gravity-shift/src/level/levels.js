import { LEVEL_ONE } from "./level-one.js";
import { LEVEL_TWO } from "./level-two.js";
import { LEVEL_THREE } from "./level-three.js";
import { LEVEL_FOUR } from "./level-four.js";
import { ENDLESS_CARD, createEndlessLevel } from "./endless.js";

export const campaignLevels = [LEVEL_ONE, LEVEL_TWO, LEVEL_THREE, LEVEL_FOUR];
export const levels = [...campaignLevels, ENDLESS_CARD];

export function levelById(id) {
  if (Number(id) === ENDLESS_CARD.id) return createEndlessLevel();
  return campaignLevels.find(level => level.id === Number(id)) ?? LEVEL_ONE;
}
