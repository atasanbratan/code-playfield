import { createEndlessGenerator } from "./endless-generator.js";
import { speedAtTime, LOOKAHEAD, KEEP_BEHIND, SPEED_LIMIT } from "./endless-rules.js";

export const ENDLESS_CARD = {
  id: 5,
  name: "Infinity Mode",
  description: "An endless, certified random course. Speed rises to a fixed cap.",
  mechanic: "PROCEDURAL / SPEED RAMP",
  accent: "#a0f4bb",
  palette: ["#11332c", "#1b423a", "#12232a"],
  mode: "endless",
  crystals: [],
};

function newSeed() {
  if (globalThis.crypto?.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0];
  return Math.floor(Math.random() * 4294967296);
}

export function createEndlessLevel(seed = newSeed()) {
  return {
    ...ENDLESS_CARD,
    seed: seed >>> 0,
    obstacles: [],
    crystals: [],
    certificates: [],
    platforms: [],
    cutters: [],
    exitX: Infinity,
    generator: createEndlessGenerator(seed),
  };
}

export function updateEndlessCourse(game) {
  const level = game.level;
  if (level.mode !== "endless") return;
  game.speed = speedAtTime(game.time);
  const stage = game.speed >= SPEED_LIMIT ? 3 : game.speed >= 720 ? 2 : game.speed >= 600 ? 1 : 0;
  if (stage > game.speedStage) {
    game.emit(stage === 3 ? "speed_cap" : "speed_up", { speed: Math.floor(game.speed) });
    game.burst(game.x, game.y, "#a0f4bb", 35);
  }
  game.speedStage = stage;
  const horizon = game.x + LOOKAHEAD;

  while (!level.obstacles.length || level.obstacles.at(-1).x + level.obstacles.at(-1).width < horizon) {
    const entry = level.generator.next();
    level.obstacles.push(entry.obstacle);
    level.crystals.push(entry.crystal);
    level.certificates.push(entry.certificate);
  }

  // Only retain the nearby course and pickups. Score stays accumulated.
  const cutoff = game.x - KEEP_BEHIND;
  while (level.obstacles.length && level.obstacles[0].x + level.obstacles[0].width < cutoff) {
    const retired = level.obstacles.shift();
    level.crystals.shift();
    level.certificates.shift();
    game.collected.delete(retired.id);
    game.passed.delete("piston-" + retired.id);
  }
}
