import assert from "node:assert/strict";
import { STEP_SECONDS, PLAYER_RADIUS } from "../games/gravity-shift/src/config.js";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { proofStart, advanceProof } from "../games/gravity-shift/src/level/endless-proof.js";
import { difficultyAtDistance } from "../games/gravity-shift/src/level/endless-difficulty.js";
import { tapFrame } from "../games/gravity-shift/src/replay/endless-witness.js";
import { flipGravity } from "../games/gravity-shift/src/physics/flip.js";
import { requiredDirection, measureWindow } from "./infinity-windows.js";

function course(seed) {
  const generator = createEndlessGenerator(seed);
  const gates = [];
  const sections = [];
  while (gates.length < 190) {
    const { segment } = generator.next();
    sections.push(segment);
    for (const gate of segment.gates) {
      gates.push({ ...gate, tap: gates.length ? tapFrame(gate) : 0 });
    }
  }
  return { sections, gates };
}

function group() {
  return { intervals: [], windows: [], frames: 0, forced: 0, direction: null };
}

function sample(seed, rows) {
  const { sections, gates } = course(seed);
  const player = proofStart();
  for (const row of rows) row.direction = null;
  for (let i = 1; i < gates.length - 1; i++) {
    const previous = gates[i - 1];
    const gate = gates[i];
    const nearby = sections.filter(s => s.end >= player.x - PLAYER_RADIUS && s.start <= gates[i + 1].x + PLAYER_RADIUS);
    player.level = {};
    for (const key of ["obstacles", "needles", "cutters", "platforms"]) {
      player.level[key] = nearby.flatMap(section => section[key]);
    }
    assert.ok(advanceProof(player, previous.tap) && flipGravity(player));
    const width = measureWindow(player, gate, gates[i + 1]);
    const probe = { ...player };
    assert.ok(advanceProof(probe, previous.frame));
    const direction = requiredDirection(probe, gate);
    const tier = difficultyAtDistance(gate.x).stage;
    const groups = [rows[tier - 1]];
    if (gate.tap < 60 * 120) groups.push(rows[5]);
    if (previous.tap >= 121 * 120) groups.push(rows[6]);
    for (const row of groups) {
      row.frames += gate.frame - previous.frame;
      row.windows.push(width);
      row.intervals.push((gate.tap - previous.tap) * STEP_SECONDS);
      if (direction && row.direction && row.direction !== direction) row.forced++;
      if (direction) row.direction = direction;
    }
  }
}

function percentile(values, fraction) {
  return Math.round(values[Math.floor(fraction * values.length)] * 1000);
}

export function measurePace(count) {
  const rows = Array.from({ length: 7 }, group);
  for (let i = 0; i < count; i++) sample(i, rows);
  return rows.map(({ intervals, windows, frames, forced }) => {
    intervals.sort((a, b) => a - b);
    windows.sort((a, b) => a - b);
    const minutes = intervals.reduce((a, b) => a + b) / 60;
    return {
      taps: intervals.length, minRate: Math.floor(forced * 60 / (frames * STEP_SECONDS)),
      routeRate: Math.round(intervals.length / minutes),
      p10: percentile(intervals, 0.1), median: percentile(intervals, 0.5), p90: percentile(intervals, 0.9),
      minWidth: percentile(windows, 0), window: percentile(windows, 0.5), wide: percentile(windows, 0.9),
    };
  });
}

if (process.argv[1]?.endsWith("infinity-pace.js")) console.table(measurePace(Number(process.argv[2] || 20)));
