import { createEndlessGenerator } from "./endless-generator.js";
import { difficultyAtDistance } from "./endless-difficulty.js";
import { speedAtTime, LOOKAHEAD, KEEP_BEHIND, SPEED_LIMIT } from "./endless-rules.js";

export const ENDLESS_CARD = {
  id: 5,
  name: "Infinity Mode",
  description: "Alternating traps, tighter timing and five rising challenge tiers.",
  mechanic: "PROCEDURAL / 5 DIFFICULTIES",
  accent: "#a0f4bb",
  palette: ["#11332c", "#1b423a", "#12232a"],
  mode: "endless",
  crystals: [],
};

const shapeLists = ["obstacles", "needles", "platforms", "cutters"];

function newSeed() {
  if (globalThis.crypto?.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0];
  return Math.floor(Math.random() * 4294967296);
}

export function createEndlessLevel(seed = newSeed()) {
  return {
    ...ENDLESS_CARD,
    seed: seed >>> 0,
    segments: [],
    obstacles: [],
    needles: [],
    crystals: [],
    certificates: [],
    platforms: [],
    cutters: [],
    exitX: Infinity,
    generator: createEndlessGenerator(seed),
  };
}

function updateSpeed(game) {
  game.speed = speedAtTime(game.time);
  const stage = game.speed >= SPEED_LIMIT ? 3 : game.speed >= 640 ? 2 : game.speed >= 560 ? 1 : 0;
  if (stage > game.speedStage) {
    game.emit(stage === 3 ? "speed_cap" : "speed_up", { speed: Math.floor(game.speed) });
    game.burst(game.x, game.y, "#a0f4bb", 35);
  }
  game.speedStage = stage;
  const difficulty = difficultyAtDistance(game.x);
  if (difficulty.stage > game.difficultyStage) {
    game.difficultyStage = difficulty.stage;
    game.emit("difficulty_up", { stage: difficulty.stage, name: difficulty.name });
    game.burst(game.x, game.y, "#ffdc87", 32);
  }
}

export function updateEndlessCourse(game) {
  const level = game.level;
  if (level.mode !== "endless") return;
  updateSpeed(game);

  const horizon = game.x + LOOKAHEAD;
  while (!level.segments.length || level.segments.at(-1).end < horizon) {
    const entry = level.generator.next();
    level.segments.push(entry.segment);
    level.crystals.push(entry.crystal);
    level.certificates.push(entry.certificate);
    for (const list of shapeLists) level[list].push(...entry.segment[list]);
  }

  const cutoff = game.x - KEEP_BEHIND;
  while (level.segments.length && level.segments[0].end < cutoff) {
    const retired = level.segments.shift();
    level.crystals.shift();
    level.certificates.shift();
    for (const list of shapeLists) level[list] = level[list].filter(shape => shape.segmentId !== retired.id);
    game.collected.delete(retired.id);
    for (const kind of ["piston", "cutter", "needle"]) game.passed.delete(kind + "-" + retired.id);
  }
}
