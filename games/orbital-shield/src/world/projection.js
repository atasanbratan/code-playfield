import { RETICLE_Y } from "../config.js";

// Rotate the 3D scene into the phone camera's view.
export function cameraPoint(point, aim) {
  const yawCos = Math.cos(aim.yaw), yawSin = Math.sin(aim.yaw);
  const pitchCos = Math.cos(aim.pitch), pitchSin = Math.sin(aim.pitch);
  const x = point.x * yawCos - point.z * yawSin;
  const depth = point.x * yawSin + point.z * yawCos;
  return {
    x,
    y: point.y * pitchCos - depth * pitchSin,
    z: point.y * pitchSin + depth * pitchCos,
  };
}

export function project(point, aim, width, height) {
  const camera = cameraPoint(point, aim);
  if (camera.z <= 0.2) return null;
  const focal = Math.min(width, height) * 0.82;
  return {
    x: width / 2 + camera.x * focal / camera.z,
    y: height * RETICLE_Y - camera.y * focal / camera.z,
    scale: focal / camera.z,
    depth: camera.z,
  };
}

// Virtual game-object intersection with the center of the camera view.
export function aimedAt(asteroid, aim) {
  const point = cameraPoint(asteroid, aim);
  return point.z > 0 && Math.hypot(point.x, point.y) <= asteroid.radius;
}

export function lockedTarget(asteroids, aim) {
  return asteroids.filter(asteroid => aimedAt(asteroid, aim))
    .sort((a, b) => cameraPoint(a, aim).z - cameraPoint(b, aim).z)[0];
}
