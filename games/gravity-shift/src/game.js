import { FLOOR, PLAYER_RADIUS, DOWN, STEP_SECONDS, FLIP_COOLDOWN, STATUS, RESTART_RUN_UP }
  from "./config.js";
import { movePlayer } from "./physics/movement.js";
import { checkObstacles, collectCrystals, checkExit } from "./physics/level-events.js";
import { addTrail, createBurst, updateParticles } from "./effects/particles.js";

// Game owns simulation state. Rendering and audio observe it; neither controls physics.
export class Game {
  constructor(onEvent = () => {}) {
    this.onEvent = onEvent;
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = FLOOR - PLAYER_RADIUS;
    this.velocityY = 0;
    this.gravity = DOWN;
    this.time = 0;
    this.frame = 0;
    this.status = STATUS.READY;
    this.lastFlip = -100;
    this.lastLand = -100;
    this.score = 0;
    this.collected = new Set();
    this.particles = [];
    this.trails = [];
    this.events = [];
    this.endAt = null;
  }

  emit(type, details = {}) {
    const event = {
      type,
      t: Number(this.time.toFixed(6)),
      x: Number(this.x.toFixed(3)),
      y: Number(this.y.toFixed(3)),
      ...details,
    };
    this.events.push(event);
    this.onEvent(event);
  }

  burst(x, y, color, count) {
    createBurst(this, x, y, color, count);
  }

  start() {
    this.reset();
    this.status = STATUS.RUNNING;
  }

  restart() {
    this.start();
    this.x = -RESTART_RUN_UP;
  }

  input() {
    if (this.status === STATUS.HIT || this.status === STATUS.WON) {
      this.restart();
      return;
    }
    if (this.status === STATUS.READY) {
      this.status = STATUS.RUNNING;
    }
    if (this.time - this.lastFlip < FLIP_COOLDOWN) return;

    this.gravity *= -1;
    this.velocityY = 0;
    this.lastFlip = this.time;
    this.emit("flip", { gravity: this.gravity });
    this.burst(this.x, this.y, "#73fef0", 18);
  }

  step() {
    if (this.status !== STATUS.RUNNING) {
      updateParticles(this);
      return;
    }

    this.time += STEP_SECONDS;
    this.frame++;
    movePlayer(this);
    checkObstacles(this);
    collectCrystals(this);
    addTrail(this);
    updateParticles(this);
    checkExit(this);
  }
}
