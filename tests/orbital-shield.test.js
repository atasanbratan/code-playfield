import { test } from "node:test";
import assert from "node:assert/strict";
import { AimController, deviceBasis, relativeAim } from "../games/orbital-shield/src/input/orientation.js";
import { PulseGesture } from "../games/orbital-shield/src/input/pulse-gesture.js";
import { Mission } from "../games/orbital-shield/src/world/mission.js";
import { cameraPoint, project } from "../games/orbital-shield/src/world/projection.js";
import { SHIELD_MAX, STEP_SECONDS } from "../games/orbital-shield/src/config.js";

test("calibration centers aim and handles north wrap", () => {
  const neutral = deviceBasis(359, 70, 0);
  const zero = relativeAim(neutral, neutral);
  assert.ok(Math.abs(zero.yaw) < 1e-10 && Math.abs(zero.pitch) < 1e-10);
  const rotated = relativeAim(neutral, deviceBasis(1, 70, 0));
  assert.ok(Math.abs(rotated.yaw) < 0.1);
});

test("turning a calibrated phone changes camera aim", () => {
  const aim = new AimController();
  assert.equal(aim.sample({ alpha: null, beta: 75, gamma: 0 }), false);
  aim.sample({ alpha: 0, beta: 75, gamma: 0 });
  assert.equal(aim.calibrate(), true);
  aim.sample({ alpha: 25, beta: 65, gamma: 0 });
  const direction = aim.update(0.5);
  assert.ok(Math.abs(direction.yaw) > 0.1);
  assert.ok(Math.abs(direction.pitch) > 0.05);
});

test("a forward-back motion triggers one pulse, with cooldown", () => {
  const detector = new PulseGesture();
  assert.equal(detector.push({ x: 0, y: 0, z: 3 }, 0), false);
  assert.equal(detector.push({ x: 0, y: 0, z: -3 }, 140), true);
  assert.equal(detector.push({ x: 0, y: 0, z: 8 }, 200), false);
  assert.equal(detector.push({ x: 0, y: 0, z: -8 }, 330), false);
});

test("static tilt, sideways movement and one-way motion do not pulse", () => {
  const detector = new PulseGesture();
  for (let time = 0; time < 1000; time += 20) {
    assert.equal(detector.push({ x: 4, y: 0, z: 0.6 }, time), false);
    assert.equal(detector.push({ x: 0, y: 0, z: 3 }, time), false);
  }
});

test("game objects project into the camera and a centered object can be intercepted", () => {
  const aim = { yaw: 0, pitch: 0 };
  const point = project({ x: 0, y: 0, z: 10 }, aim, 390, 844);
  assert.equal(point.x, 195);
  assert.ok(Math.abs(point.y - 844 * 0.43) < 1e-10);
  assert.ok(cameraPoint({ x: 0, y: 0, z: 10 }, { yaw: 0.2, pitch: 0 }).x < 0);
  const mission = new Mission();
  mission.start();
  for (let step = 0; step < 20; step++) mission.step(STEP_SECONDS);
  mission.pulse(aim);
  assert.equal(mission.hits, 1);
  assert.equal(mission.score, 0);
  assert.equal(mission.asteroids[0].durability, 1);
  mission.pulse(aim);
  assert.equal(mission.hits, 2);
  assert.equal(mission.score, 100);
  assert.equal(mission.asteroids.length, 0);
});

test("missing incoming objects drains shield, and restart resets it", () => {
  const mission = new Mission();
  mission.start();
  for (let step = 0; step < 2400; step++) mission.step(STEP_SECONDS);
  assert.equal(mission.status, "lost");
  assert.equal(mission.shield, 0);
  mission.start();
  assert.equal(mission.shield, SHIELD_MAX);
  assert.equal(mission.score, 0);
});

test("the complete three-wave mission can be won by intercepting the objects", () => {
  const mission = new Mission();
  mission.start();
  for (let step = 0; step < 2400 && mission.status === "running"; step++) {
    mission.step(STEP_SECONDS);
    const target = mission.asteroids[0];
    if (!target || step % 24 !== 0) continue;
    mission.pulse({
      yaw: Math.atan2(target.x, target.z),
      pitch: Math.atan2(target.y, Math.hypot(target.x, target.z)),
    });
  }
  assert.equal(mission.status, "won");
  assert.equal(mission.wave, 3);
  assert.equal(mission.shield, SHIELD_MAX);
  assert.ok(mission.score > 1000);
  assert.equal(mission.hits, mission.shots);
});
