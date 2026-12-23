import { MISSION_SECONDS, NEAR_DISTANCE, SHIELD_MAX } from "../config.js";
import { makeAsteroid, moveAsteroids } from "./asteroids.js";
import { aimedAt, cameraPoint } from "./projection.js";

export class Mission {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.reset();
  }

  reset() {
    this.time = 0;
    this.shield = SHIELD_MAX;
    this.score = 0;
    this.hits = 0;
    this.shots = 0;
    this.streak = 0;
    this.wave = 1;
    this.nextId = 0;
    this.nextSpawn = 0.1;
    this.asteroids = [];
    this.impacts = [];
    this.pulseAt = -100;
    this.damageAt = -100;
    this.status = "ready";
  }

  start() {
    this.reset();
    this.status = "running";
  }

  pulse(aim) {
    if (this.status !== "running") return;
    this.shots++;
    this.pulseAt = this.time;
    this.onEvent("pulse");
    const candidates = this.asteroids.filter(asteroid => aimedAt(asteroid, aim));
    candidates.sort((a, b) => cameraPoint(a, aim).z - cameraPoint(b, aim).z);
    const target = candidates[0];
    if (!target) {
      this.streak = 0;
      return;
    }

    this.hits++;
    this.streak++;
    this.score += 100 + Math.min(this.streak - 1, 5) * 20;
    this.impacts.push({ ...target, created: this.time });
    this.asteroids = this.asteroids.filter(asteroid => asteroid !== target);
    this.onEvent("impact");
  }

  step(seconds) {
    if (this.status !== "running") return;
    this.time += seconds;
    this.wave = 1 + Math.min(2, Math.floor(this.time / 12));

    if (this.time >= this.nextSpawn && this.time < MISSION_SECONDS - 1) {
      this.asteroids.push(makeAsteroid(this.nextId++, this.wave));
      this.nextSpawn += 2.35 - this.wave * 0.27;
    }

    moveAsteroids(this.asteroids, seconds);
    const escaped = this.asteroids.filter(asteroid => asteroid.z <= NEAR_DISTANCE);
    if (escaped.length) {
      this.shield = Math.max(0, this.shield - escaped.length);
      this.streak = 0;
      this.damageAt = this.time;
      this.onEvent("damage");
    }
    this.asteroids = this.asteroids.filter(asteroid => asteroid.z > NEAR_DISTANCE);
    this.impacts = this.impacts.filter(impact => this.time - impact.created < 0.7);

    if (this.shield === 0 || this.time >= MISSION_SECONDS) {
      this.status = this.shield > 0 ? "won" : "lost";
      this.onEvent(this.status);
    }
  }
}
