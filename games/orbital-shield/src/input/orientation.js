import { AIM_YAW_LIMIT, AIM_PITCH_LIMIT, clamp } from "../config.js";
import { screenBasis } from "./screen-orientation.js";

const radians = degrees => degrees * Math.PI / 180;
const dot = (first, second) => first.reduce((sum, value, index) => sum + value * second[index], 0);

// Device orientation is an intrinsic Z-X-Y rotation. The screen's -Z axis
// points into the virtual scene; right and up come from its X/Y axes.
export function deviceBasis(alpha, beta, gamma) {
  const a = radians(alpha);
  const b = radians(beta);
  const g = radians(gamma);
  const ca = Math.cos(a), sa = Math.sin(a);
  const cb = Math.cos(b), sb = Math.sin(b);
  const cg = Math.cos(g), sg = Math.sin(g);
  return {
    right: [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg],
    up: [-sa * cb, ca * cb, sb],
    forward: [-ca * sg - sa * sb * cg, -sa * sg + ca * sb * cg, -cb * cg],
  };
}

// Aim relative to the pose at calibration rather than magnetic north.
export function relativeAim(neutral, current) {
  const x = dot(current.forward, neutral.right);
  const y = dot(current.forward, neutral.up);
  const z = dot(current.forward, neutral.forward);
  return {
    yaw: clamp(Math.atan2(x, z), -AIM_YAW_LIMIT, AIM_YAW_LIMIT),
    pitch: clamp(Math.atan2(y, Math.hypot(x, z)), -AIM_PITCH_LIMIT, AIM_PITCH_LIMIT),
  };
}

export class AimController {
  neutral = null;
  latest = null;
  current = { yaw: 0, pitch: 0 };
  target = { yaw: 0, pitch: 0 };

  sample({ alpha, beta, gamma }) {
    if (![alpha, beta, gamma].every(Number.isFinite)) return false;
    this.latest = deviceBasis(alpha, beta, gamma);
    if (this.neutral) this.target = relativeAim(this.neutral, this.latest);
    return true;
  }

  calibrate(screenAngle = 0) {
    if (!this.latest) return false;
    this.neutral = screenBasis(this.latest, screenAngle);
    this.current = { yaw: 0, pitch: 0 };
    this.target = { yaw: 0, pitch: 0 };
    return true;
  }

  update(seconds) {
    const smoothing = 1 - Math.exp(-seconds * 14);
    this.current.yaw += (this.target.yaw - this.current.yaw) * smoothing;
    this.current.pitch += (this.target.pitch - this.current.pitch) * smoothing;
    return this.current;
  }
}
