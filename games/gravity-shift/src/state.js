import { FLOOR, PLAYER_RADIUS, DOWN, STATUS, RUN_SPEED } from "./config.js";

export function initialGameState() {
  return {
    x: 0,
    speed: RUN_SPEED,
    speedStage: 0,
    difficultyStage: 1,
    y: FLOOR - PLAYER_RADIUS,
    velocityY: 0,
    gravity: DOWN,
    time: 0,
    frame: 0,
    status: STATUS.READY,
    lastFlip: -100,
    lastLand: -100,
    score: 0,
    collected: new Set(),
    passed: new Set(),
    platformContact: null,
    particles: [],
    trails: [],
    events: [],
    endAt: null,
  };
}
