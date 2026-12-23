import { AimController } from "./orientation.js";
import { PulseGesture } from "./pulse-gesture.js";
import { getScreenAngle } from "./screen-orientation.js";

export function createPhoneSensors(onPulse) {
  const aim = new AimController();
  const gesture = new PulseGesture();
  let latestOrientation = -Infinity;
  let latestMotion = -Infinity;
  let listening = false;
  let active = false;

  function onOrientation(event) {
    if (aim.sample(event)) latestOrientation = performance.now();
  }

  function onMotion(event) {
    const acceleration = gesture.readAcceleration(event);
    if (!acceleration) return;
    latestMotion = performance.now();
    if (active && gesture.push(acceleration, latestMotion)) onPulse();
  }

  async function request() {
    if (!window.isSecureContext) throw Error("Open this game over HTTPS.");
    if (!window.DeviceOrientationEvent || !window.DeviceMotionEvent) {
      throw Error("This browser does not expose the motion sensors.");
    }

    // Both calls must occur directly in the user's start-button gesture.
    const requests = [window.DeviceOrientationEvent, window.DeviceMotionEvent]
      .filter(type => typeof type.requestPermission === "function")
      .map(type => type.requestPermission());
    const permissions = await Promise.all(requests);
    if (permissions.some(result => result !== "granted")) throw Error("Motion access was declined.");

    if (!listening) {
      window.addEventListener("deviceorientation", onOrientation);
      window.addEventListener("devicemotion", onMotion);
      listening = true;
    }
  }

  function ready() {
    const now = performance.now();
    return now - latestOrientation < 1500 && now - latestMotion < 1500;
  }

  function calibrate() {
    if (!ready() || !aim.calibrate(getScreenAngle())) return false;
    gesture.reset();
    active = true;
    return true;
  }

  return {
    request,
    ready,
    calibrate,
    stop() { active = false; },
    setSensitivity(setting) { gesture.setSensitivity(setting); },
    update(seconds) { return aim.update(seconds); },
  };
}
