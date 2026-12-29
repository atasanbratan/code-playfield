import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame, action, tick } from "../games/pipp-and-popp/src/game.js";
import { radius } from "../games/pipp-and-popp/src/physics.js";
import { rockContact } from "../games/pipp-and-popp/src/rock.js";

for (const side of [-1, 1]) {
  test("island edge stops a sideways approach from " + (side < 0 ? "left" : "right"), () => {
    const game = createGame();
    const { x, y, width } = game.target;
    action(game);
    game.ball = { x: x + side * (width / 2 + radius + 1), y, vx: -side * 740, vy: -75 };
    tick(game);
    assert.equal(game.mode, "miss");
    assert.ok(game.bump);
    assert.ok(game.ball.vx * side > 0);
    assert.ok((game.ball.x - x) * side >= width / 2 + radius - 1);
    for (let i = 0; i < 60; i++) tick(game);
    assert.equal(game.hearts, 2);
  });
}

test("rising into the tapered underside rebounds down and a clear corner stays clear", () => {
  const game = createGame();
  const { x, y, width } = game.target;
  action(game);
  const bottom = y + 0.49 * width;
  game.ball = { x, y: bottom + radius + 1, vx: 0, vy: -600 };
  tick(game);
  assert.equal(game.mode, "miss");
  assert.ok(game.ball.vy > 0);
  assert.ok(game.ball.y >= bottom + radius);
  assert.equal(rockContact({ x: x - width / 2, y: bottom }, game.target), false);
});
