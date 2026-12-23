import { test } from "node:test";
import assert from "node:assert/strict";
import { campaignLevels as levels } from "../games/gravity-shift/src/level/levels.js";
import { obstacleAtTime, cutterArms } from "../games/gravity-shift/src/level/geometry.js";
import { hitsCutter } from "../games/gravity-shift/src/physics/cutters.js";
import { runLevelRoute } from "../games/gravity-shift/src/replay/level-routes.js";

test("all three new maps are winnable with every crystal using actual gameplay physics", () => {
  for (const level of levels.slice(1)) {
    const run = runLevelRoute(level);
    assert.equal(run.status, "won", level.name);
    assert.equal(run.score, level.crystals.length, level.name);
  }
});

test("the new piston gates move and generate individual clear events", () => {
  const level = levels[1];
  const gate = level.obstacles[0];
  assert.notEqual(obstacleAtTime(gate, 0).height, obstacleAtTime(gate, 0.8).height);
  const run = runLevelRoute(level);
  assert.equal(run.events.filter(event => event.type === "piston_clear").length, level.obstacles.length);
});

test("the transfer level actually lands on every two-sided platform", () => {
  const level = levels[2];
  const run = runLevelRoute(level);
  const landings = run.events.filter(event => event.type === "platform_land");
  assert.equal(landings.length, level.platforms.length);
  assert.ok(landings.some(event => event.face === "top"));
  assert.ok(landings.some(event => event.face === "bottom"));
});

test("rotating blades use changing geometry for collision", () => {
  const cutter = levels[3].cutters[0];
  const early = cutterArms(cutter, 0);
  const later = cutterArms(cutter, 0.6);
  assert.notDeepEqual(early, later);
  assert.equal(hitsCutter(early[0], cutter, 0), true);
  const timingSensitivePoint = early[0];
  assert.equal(hitsCutter(timingSensitivePoint, cutter, 0.6), false);
  assert.equal(hitsCutter({ x: cutter.x, y: cutter.y + 500 }, cutter, 0), false);
  const run = runLevelRoute(levels[3]);
  assert.equal(run.events.filter(event => event.type === "cutter_clear").length, levels[3].cutters.length);
});

test("new maps can be started with the normal first tap, not only a scripted start", () => {
  for (const level of levels.slice(1)) {
    const run = runLevelRoute(level, true);
    assert.equal(run.status, "won", level.name);
    assert.equal(run.score, level.crystals.length, level.name);
  }
});
