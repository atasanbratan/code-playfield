import { test } from "node:test";
import assert from "node:assert/strict";
import { deviceBasis, relativeAim } from "../games/orbital-shield/src/input/orientation.js";
import { screenBasis } from "../games/orbital-shield/src/input/screen-orientation.js";
import { PulseGesture } from "../games/orbital-shield/src/input/pulse-gesture.js";
import { createHaptics } from "../games/orbital-shield/src/haptics.js";
import { Mission } from "../games/orbital-shield/src/world/mission.js";
import { makeAsteroid } from "../games/orbital-shield/src/world/asteroids.js";

test("landscape calibration remaps horizontal and vertical display axes", () => {
  const neutral = deviceBasis(0, 75, 0);
  const turned = deviceBasis(12, 75, 0);
  const portrait = relativeAim(screenBasis(neutral, 0), turned);
  const landscape = relativeAim(screenBasis(neutral, 90), turned);
  assert.ok(Math.abs(landscape.pitch - portrait.yaw) < 0.04);
  assert.ok(Math.abs(landscape.yaw + portrait.pitch) < 0.04);
  assert.deepEqual(screenBasis(neutral, 90).forward, neutral.forward);
});

test("default threshold rejects gentle movement; sensitivity can be adjusted", () => {
  const detector = new PulseGesture();
  assert.equal(detector.push({ x: 0, y: 0, z: 1.9 }, 0), false);
  assert.equal(detector.push({ x: 0, y: 0, z: -1.9 }, 140), false);
  detector.setSensitivity(1);
  assert.equal(detector.push({ x: 0, y: 0, z: 1.9 }, 300), false);
  assert.equal(detector.push({ x: 0, y: 0, z: -1.9 }, 440), true);
});

test("heavy asteroids need three accurate pulses, not stronger movement", () => {
  const mission = new Mission();
  mission.start();
  const heavy = { ...makeAsteroid(2, 1), x: 0, y: 0 };
  mission.asteroids = [heavy];
  const aim = { yaw: 0, pitch: 0 };
  mission.pulse(aim);
  assert.equal(heavy.durability, 2);
  mission.pulse(aim);
  assert.equal(heavy.durability, 1);
  assert.equal(mission.asteroids.length, 1);
  mission.pulse(aim);
  assert.equal(mission.asteroids.length, 0);
  assert.equal(mission.hits, 3);
});

test("haptics sends distinct short patterns and supports disabling or absent hardware", () => {
  const effects = [];
  const haptics = createHaptics({ vibrate: pattern => { effects.push(pattern); return true; } });
  haptics.play("pulse");
  haptics.play("impact");
  assert.deepEqual(effects, [24, [28, 25, 32]]);
  haptics.enabled = false;
  assert.equal(haptics.play("pulse"), false);
  assert.equal(createHaptics({}).play("pulse"), false);
});
