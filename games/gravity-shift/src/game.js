import { STEP_SECONDS, RUN_SPEED, STATUS, RESTART_RUN_UP } from "./config.js";
import { LEVEL_ONE } from "./level/level-one.js";
import { createEndlessLevel, updateEndlessCourse } from "./level/endless.js";
import { initialGameState } from "./state.js";
import { flipGravity } from "./physics/flip.js";
import { movePlayer } from "./physics/movement.js";
import { checkObstacles, collectCrystals, checkExit } from "./physics/level-events.js";
import { checkSpecialPasses } from "./physics/special-events.js";
import { addTrail, createBurst, updateParticles } from "./effects/particles.js";

// Game owns simulation state. Rendering and audio observe it; neither controls physics.
export class Game {
  constructor(onEvent = () => {}, level = LEVEL_ONE) {
    this.onEvent = onEvent;
    this.level = level;
    this.reset();
  }

  reset() {
    Object.assign(this, initialGameState());
    if (this.level.mode === "endless") {
      this.time = this.level.startTime;
      this.level = createEndlessLevel(this.level.seed, this.time);
    }
    updateEndlessCourse(this);
  }

  loadLevel(level) {
    this.level = level;
    this.reset();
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
    if (this.level.mode === "endless" && this.events.length > 500) this.events.shift();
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
    if (this.level.mode === "endless") {
      // Count the retry approach backwards so the same seed has the same
      // speed and moving geometry when we reach the original start line.
      this.frame = -Math.ceil(RESTART_RUN_UP / (RUN_SPEED * STEP_SECONDS));
      this.time = this.level.startTime + this.frame * STEP_SECONDS;
    }
  }

  input() {
    if (this.status === STATUS.HIT || this.status === STATUS.WON) {
      this.restart();
      return;
    }
    if (this.status === STATUS.READY) {
      this.status = STATUS.RUNNING;
    }
    if (!flipGravity(this)) return;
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
    if (this.frame === 0) this.time = this.level.startTime;
    updateEndlessCourse(this);
    movePlayer(this);
    if (this.frame === 0) this.x = 0;
    checkObstacles(this);
    collectCrystals(this);
    checkSpecialPasses(this);
    addTrail(this);
    updateParticles(this);
    checkExit(this);
  }
}
