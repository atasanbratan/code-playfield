import { test } from "node:test";
import assert from "node:assert/strict";
import { dangerCue, closestPan } from "../games/silk-below/src/horror-audio.js";
import { missionText } from "../games/silk-below/src/mission.js";
import { newGame, step } from "../games/silk-below/src/game.js";

test("closest spider controls stereo warning, with bounded pan", () => {
  const game = newGame(1);
  Object.assign(game.player, { x: 50, y: 50 });
  Object.assign(game.spiders[0], { x: 10, y: 50 });
  Object.assign(game.spiders[1], { x: 80, y: 50 });
  assert.ok(closestPan(game) > 0);
  Object.assign(game.spiders[0], { x: 48, y: 50 });
  assert.ok(closestPan(game) < 0);
  assert.ok(Math.abs(closestPan(game)) <= .85);
});

test("nearby creature produces a directional scratch and quicker heartbeat", () => {
  function render(threat) {
    const notes = [], scratches = [];
    const voices = { tone: (...args) => notes.push(args), hiss: (...args) => scratches.push(args) };
    for (let i = 0; i < 32; i++) dangerCue(voices, i, i * .15625, threat, -.5);
    return { notes, scratches };
  }
  const quiet = render(.1), near = render(.5), danger = render(.9);
  assert.ok(danger.notes.length > near.notes.length);
  assert.ok(near.notes.length > quiet.notes.length);
  assert.ok(danger.scratches.every(args => args[4] === -.5));
});

test("fuse effects are tied to real collection time, not repeated while standing", () => {
  const game = newGame(0);
  Object.assign(game.player, game.fuses[0]);
  step(game, { x: 0, y: 0 }, 1 / 120);
  const timestamp = game.fuses[0].collectedAt;
  assert.ok(Number.isFinite(timestamp));
  assert.ok(game.events.includes("collect"));
  step(game, { x: 0, y: 0 }, 1 / 120);
  assert.equal(game.fuses[0].collectedAt, timestamp);
  assert.ok(!game.events.includes("collect"));
});

test("chapter and pickup messages represent real progression", () => {
  const game = newGame(2);
  assert.match(missionText(game)[0], /LAST LIGHT/);
  game.time = 5;
  assert.equal(missionText(game), null);
  game.fuses.forEach(fuse => { fuse.taken = true; fuse.collectedAt = 5; });
  assert.match(missionText(game)[0], /POWER RESTORED/);
  game.status = "complete";
  assert.equal(missionText(game), null);
});