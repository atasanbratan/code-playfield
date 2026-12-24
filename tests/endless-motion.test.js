import { test } from "node:test";
import assert from "node:assert/strict";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { advanceProof, certifySection, proofStart } from "../games/gravity-shift/src/level/endless-proof.js";
import { flipGravity } from "../games/gravity-shift/src/physics/flip.js";
import { crystalY, platformY } from "../games/gravity-shift/src/level/geometry.js";
import { DOWN, UP, PLAYER_RADIUS } from "../games/gravity-shift/src/config.js";

function findSection(kind) {
  const generator = createEndlessGenerator(42);
  let start = proofStart();
  let previous;
  for (let i = 0; i < 100; i++) {
    const { segment, crystals } = generator.next();
    if (segment.kind === kind) return { start, previous, segment, crystals };
    start = certifySection(start, previous, segment);
    previous = segment;
  }
  assert.fail("Missing pattern " + kind);
}

test("losing a lift, moving a blade into the route or blocking an untapped exit fails proof", () => {
  const rotor = findSection("rotor");
  const cutter = rotor.segment.cutters[0];
  cutter.y = rotor.segment.gates[0].y;
  assert.equal(certifySection(rotor.start, rotor.previous, rotor.segment), null);

  const bounce = findSection("bounce");
  bounce.segment.platforms = [];
  assert.equal(certifySection(bounce.start, bounce.previous, bounce.segment), null);

  const drop = findSection("drop");
  drop.segment.obstacles.at(-1).height = 900;
  assert.equal(certifySection(drop.start, drop.previous, drop.segment), null);
});

test("moving lifts carry both faces through a reversal of motion and release on a flip", () => {
  for (const gravity of [DOWN, UP]) {
    const lift = { id: 0, x: 0, width: 900, y: 910, height: 36, motion: { speed: 5, amplitude: 36, phase: 0 } };
    const player = proofStart();
    player.gravity = gravity;
    player.level = { platforms: [lift], obstacles: [], cutters: [] };
    const offset = gravity === DOWN ? -PLAYER_RADIUS : PLAYER_RADIUS + lift.height;
    player.y = lift.y + offset - gravity * 60;
    let landings = 0;
    player.emit = type => {
      if (type === "platform_land") landings++;
    };
    for (let frame = 1; frame <= 140; frame++) {
      assert.ok(advanceProof(player, frame));
      if (frame > 30) assert.equal(player.y, platformY(lift, player.time) + offset);
    }
    assert.equal(landings, 1);
    assert.ok(flipGravity(player));
    assert.ok(advanceProof(player, 141));
    assert.equal(player.platformContact, null);
  }
});

test("the moving pickup stays on the certified face at approach and contact", () => {
  const { crystals, segment } = findSection("bounce");
  const gate = segment.gates[0];
  const lift = segment.platforms[0];
  const offset = gate.gravity === DOWN ? -PLAYER_RADIUS : lift.height + PLAYER_RADIUS;
  for (const time of [gate.time - 1, gate.time - 0.3, gate.time]) {
    assert.equal(crystalY(crystals[0], time), platformY(lift, time) + offset);
  }
});
