import { test } from "node:test";
import assert from "node:assert/strict";
import { familySize, trails } from "../games/puff-parade/src/trails.js";
import { createGame, lit, signal, tick, rating, windowSize } from "../games/puff-parade/src/game.js";

function march(game, until) {
  for (let i = 0; i < 10000; i++) {
    if (until()) return;
    tick(game);
  }
  assert.fail("Parade did not reach the expected state");
}

test("all 20 babies can clear every gate with a perfect score on every trail", () => {
  for (const index of trails.keys()) {
    const game = createGame(index);
    let checks = 0;
    for (const wave of game.waves) {
      march(game, () => game.distance >= wave.distance);
      for (const id of wave.ids) {
        const x = game.babies[id].x;
        const gate = game.gates.find(obstacle => Math.abs(obstacle.x - x - 80) < 3);
        assert.equal(gate.call, wave.call, "simultaneous obstacles must have compatible calls");
        checks++;
      }
      assert.equal(lit(game), true);
      signal(game, wave.call);
      assert.equal(lit(game), false);
    }
    march(game, () => game.mode === "won");
    assert.equal(checks, familySize * game.gates.length);
    assert.equal(game.perfect, game.waves.length);
    assert.equal(game.saved, familySize);
    assert.equal(game.events.filter(e => e === "home").length, familySize);
    assert.equal(rating(game), 3);
  }
});

test("the parade waits for a first call, ignores repeated taps, and stops at three misses", () => {
  const game = createGame();
  for (let i = 0; i < 200; i++) tick(game);
  assert.equal(game.distance, 0);
  signal(game, "duck");
  signal(game, "jump");
  assert.equal(game.move.call, "duck");
  march(game, () => game.mode === "stumble");
  const distance = game.distance;
  signal(game, "jump");
  tick(game);
  assert.equal(game.distance, distance);
  assert.equal(game.hearts, 2);
  march(game, () => game.mode === "lost");
  assert.equal(rating(game), 0);
  const snapshot = structuredClone(game);
  tick(game);
  signal(game, "jump");
  assert.deepEqual(game, snapshot);
});

test("a late call stumbles once, then the group can recover", () => {
  const game = createGame();
  signal(game, "jump");
  march(game, () => game.distance > game.waves[1].distance + windowSize);
  assert.equal(lit(game), false);
  signal(game, "jump");
  march(game, () => game.hearts === 2 && game.mode === "run");
  assert.equal(game.streak, 0);
  march(game, () => lit(game));
  signal(game, "jump");
  march(game, () => game.streak === 1);
  assert.equal(game.hearts, 2);
});

test("a missed simultaneous wave costs one heart regardless of how many puffs stumble", () => {
  const game = createGame(2);
  const group = game.waves.find(w => w.ids.length > 1);
  for (const wave of game.waves) {
    if (wave === group) break;
    march(game, () => game.distance >= wave.distance);
    signal(game, wave.call);
  }
  march(game, () => game.mode === "stumble");
  assert.equal(game.hearts, 2);
  assert.equal(game.waves[game.cursor - 1], group);
});
