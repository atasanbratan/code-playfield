import { CEILING, FLOOR } from "../config.js";
import { MIN_GAP, certifyObstacle } from "./endless-rules.js";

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

  function next() {
    const side = id === 0 ? "bottom" : random() < 0.5 ? "bottom" : "top";
    const obstacle = {
      id,
      side,
      x: previous ? previous.x + previous.width + MIN_GAP + between(0, 180) : MIN_GAP,
      width: between(150, 270),
      height: between(145, 280),
    };

    // Pulsing gates are allowed only within the certified maximum envelope.
    if (id > 1 && random() < 0.38) {
      obstacle.motion = {
        amplitude: between(55, 125),
        speed: 1.5 + random() * 1.6,
        phase: random() * Math.PI * 2,
      };
    }

    const certificate = certifyObstacle(previous, obstacle);
    if (!certificate.passable) throw new Error("Endless obstacle failed its safety certificate");

    const crystal = {
      id,
      x: obstacle.x + obstacle.width / 2,
      y: obstacle.side === "bottom" ? CEILING + 85 : FLOOR - 85,
    };
    previous = obstacle;
    id++;
    return { obstacle, crystal, certificate };
  }

  return { next };
}
