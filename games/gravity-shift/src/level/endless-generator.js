import { platformY } from "./geometry.js";
import { difficultyAtDistance, patternDeck } from "./endless-difficulty.js";
import { proofStart, certifySection } from "./endless-proof.js";
import { planSection } from "./endless-plan.js";

function seededRange(seed) {
  let state = seed >>> 0;
  return (minimum, maximum) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return minimum + Math.floor(state / 4294967296 * (maximum - minimum + 1));
  };
}

function placeCrystals(section) {
  return section.gates.map((gate, index) => {
    const crystal = { id: section.id * 10 + index, x: gate.x, y: gate.y };
    const lift = section.platforms.find(platform => platform.id === gate.platformContact);
    if (lift) {
      crystal.lift = lift;
      crystal.offset = gate.y - platformY(lift, gate.time);
    }
    return crystal;
  });
}

// At starting speed 31 steps cover 123 px, more than the maximum
// 72 px front overhang plus the player's 43 px radius.
export const recoveryTier = { wait: [60, 60], height: [495, 495], settle: 31 };

export function createEndlessGenerator(seed, startTime = 0) {
  const random = seededRange(seed);
  const drawPattern = patternDeck(random);
  let previous = null;
  let start = proofStart(startTime);
  let id = 0;

  function next() {
    const tier = difficultyAtDistance(start.x);
    const pattern = id === 0 ? "block" : drawPattern(tier);
    for (let attempt = 1; attempt <= 10; attempt++) {
      // If the previous blade sweep is awkward, wait on the proven rail.
      // Even the spacious recovery block must pass exactly the same checks.
      const recovery = attempt === 10;
      const settings = recovery ? { ...tier, ...recoveryTier } : tier;
      const kind = recovery ? "block" : pattern;
      const segment = planSection(id, kind, settings, start, random, previous?.end);
      const exit = certifySection(start, previous, segment);
      if (!exit) continue;
      const certificate = { id, attempts: attempt, gates: segment.gates };
      const crystals = placeCrystals(segment);
      start = exit;
      previous = segment;
      id++;
      return { segment, crystals, certificate };
    }
    throw new Error("Unable to certify the Infinity recovery gate");
  }

  return { next };
}
