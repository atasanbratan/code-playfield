import { CEILING, FLOOR } from "../config.js";
import { MIN_GAP, certifySegment } from "./endless-rules.js";
import { buildSection } from "./endless-shapes.js";
import { difficultyAtDistance, extraGap, oppositeSide } from "./endless-difficulty.js";

const kinds = ["block", "piston", "needles", "rotor", "platform", "combo"];

function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createEndlessGenerator(seed) {
  const random = seededRandom(seed);
  const between = (min, max) => min + Math.floor(random() * (max - min + 1));
  let previous = null;
  let id = 0;
  let bag = [];

  function nextKind() {
    if (!bag.length) {
      bag = [...kinds];
      for (let index = bag.length - 1; index > 0; index--) {
        const swap = between(0, index);
        [bag[index], bag[swap]] = [bag[swap], bag[index]];
      }
      // A shuffled bag guarantees variety without consecutive identical sections.
      if (bag[0] === previous?.kind) [bag[0], bag[1]] = [bag[1], bag[0]];
    }
    return bag.shift();
  }

  function next() {
    const kind = id === 0 ? "block" : nextKind();
    const side = previous ? oppositeSide(previous.side) : "bottom";
    const distance = previous?.end ?? 0;
    const difficulty = difficultyAtDistance(distance);
    const start = previous ? distance + MIN_GAP + extraGap(distance, between) : MIN_GAP;
    const segment = buildSection(id, kind, start, side, between, difficulty.stage);
    const certificate = certifySegment(previous, segment);
    if (!certificate.passable) throw new Error("Endless section failed its safety certificate");

    const crystal = {
      id,
      x: (segment.start + segment.end) / 2,
      y: side === "bottom" ? CEILING + 85 : FLOOR - 85,
    };
    previous = segment;
    id++;
    return { segment, crystal, certificate };
  }

  return { next };
}
