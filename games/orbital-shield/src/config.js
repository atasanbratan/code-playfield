export const MISSION_SECONDS = 35;
export const STEP_SECONDS = 1 / 60;
export const SHIELD_MAX = 5;
export const NEAR_DISTANCE = 3.4;
export const AIM_YAW_LIMIT = 0.68;
export const AIM_PITCH_LIMIT = 0.48;
export const PULSE_COOLDOWN_MS = 380;
export const RETICLE_Y = 0.43;

export function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}
