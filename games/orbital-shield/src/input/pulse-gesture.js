import { PULSE_COOLDOWN_MS } from "../config.js";

const MIN_SWING = 1.15;
const MAX_GESTURE_MS = 580;
const MIN_GESTURE_MS = 55;

// Recognise a small forward/back movement; strength never changes game power.
// Two opposite signed motion samples are required, rejecting static tilt.
export class PulseGesture {
  firstSign = 0;
  firstTime = 0;
  lastPulse = -Infinity;
  gravityZ = null;

  reset() {
    this.firstSign = 0;
    this.firstTime = 0;
    this.lastPulse = -Infinity;
    this.gravityZ = null;
  }

  readAcceleration(event) {
    const acceleration = event.acceleration;
    if (Number.isFinite(acceleration?.z)) {
      return { x: acceleration.x ?? 0, y: acceleration.y ?? 0, z: acceleration.z };
    }

    // Some browsers only supply acceleration with gravity included.
    const total = event.accelerationIncludingGravity;
    if (!Number.isFinite(total?.z)) return null;
    this.gravityZ ??= total.z;
    const z = total.z - this.gravityZ;
    this.gravityZ += z * 0.08;
    return { x: 0, y: 0, z };
  }

  push(acceleration, now) {
    if (!acceleration || now - this.lastPulse < PULSE_COOLDOWN_MS) return false;
    const { x, y, z } = acceleration;
    if (Math.abs(z) < MIN_SWING || Math.abs(z) < Math.hypot(x, y) * 0.75) return false;
    const sign = Math.sign(z);

    if (!this.firstSign || now - this.firstTime > MAX_GESTURE_MS) {
      this.firstSign = sign;
      this.firstTime = now;
      return false;
    }

    if (sign === this.firstSign || now - this.firstTime < MIN_GESTURE_MS) return false;

    this.firstSign = 0;
    this.lastPulse = now;
    return true;
  }
}
