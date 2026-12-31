import { clamp } from '../sim/rules.js';

const RAD = Math.PI / 180;
const STILL = 2.5;
const PATIENCE = 1000;

// Turns the phone's pose into steering from -1 to 1. It measures how far the right edge of the picture dips below
// level, so it works upright, leaning back or flat on a table. Angle is how the picture is turned: 90 or 270.
export function tiltSteer({ beta, gamma }, angle, strength) {
  const b = beta * RAD, g = gamma * RAD, a = angle * RAD;
  const right = Math.cos(b) * Math.sin(g) * Math.cos(a) + Math.sin(b) * Math.sin(a);
  const dip = Math.asin(clamp(right, -1, 1)) / RAD, full = 36 - strength * .24;
  return Math.sign(dip) * clamp((Math.abs(dip) - STILL) / (full - STILL), 0, 1);
}

// Reads the phone's movement sensor while tilt steering is chosen.
export class Tilt {
  constructor() {
    this.steer = 0;
    this.strength = 50;
    this.on = false;
    this.listen = event => {
      if (event.beta === null || event.gamma === null) return;
      this.on = true;
      this.steer = tiltSteer(event, window.orientation ?? window.screen?.orientation?.angle ?? 0, this.strength);
      this.ready?.(true);
    };
  }

  // Resolves to false when the phone has no sensor or the player says no. iPhones only ask after a tap.
  start() {
    this.starting ||= this.open().finally(() => { this.starting = null; });
    return this.starting;
  }

  async open() {
    if (this.on) return true;
    try {
      const answer = await window.DeviceOrientationEvent.requestPermission?.();
      if (answer && answer !== 'granted') return false;
    } catch {
      return false;
    }
    return new Promise(resolve => {
      const timer = setTimeout(() => this.ready(false), PATIENCE);
      this.ready = works => {
        clearTimeout(timer);
        this.ready = null;
        resolve(works);
      };
      window.addEventListener('deviceorientation', this.listen);
    });
  }

  stop() {
    window.removeEventListener('deviceorientation', this.listen);
    this.ready?.(false);
    this.on = false;
    this.steer = 0;
  }
}
