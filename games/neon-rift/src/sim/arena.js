import * as R from './rules.js';
import { SECTORS, SHARED_CELLS, boxWalls } from './sectors.js';
import { edgeDistance, sideNormal } from './cast.js';
import { createRider, idle, moveRider } from './rider.js';
import { thinkRival } from './rival.js';
import { absorb, moveShots, randomKind, takeCell, usePower } from './powers.js';

export class Arena {
  constructor({ sector = 0, mode = 'pro', demo = false, random = Math.random } = {}) {
    this.sectorIndex = sector;
    this.sector = SECTORS[sector];
    this.mode = R.MODE[mode] || R.MODE.pro;
    this.demo = demo;
    this.random = random;
    this.walls = boxWalls(this.sector.boxes);
    this.normals = Array.from({ length: this.sector.sides }, (_, i) => sideNormal(this.sector.sides, i));
    this.scores = [0, 0];
    this.round = 0;
    this.kills = 0;
    this.reset();
  }

  reset() {
    const { apothem, rivals, cells } = this.sector, line = apothem * .74;
    this.round++;
    this.elapsed = 0;
    this.result = null;
    this.events = [];
    this.apothem = apothem;
    this.collapsing = false;
    this.cells = [...cells, ...SHARED_CELLS].map(([x, z]) => ({ x, z, wait: 0, kind: randomKind(this) }));
    this.shots = [];
    this.riders = [createRider(0, 0, line, 0)];
    for (let i = 0; i < rivals; i++) {
      this.riders.push(createRider(i + 1, (i - (rivals - 1) / 2) * 20, -line, Math.PI));
    }
    for (const rider of this.riders) rider.powers.push(randomKind(this));
  }

  emit(type, rider, extra = {}) {
    this.events.push({ type, rider: rider.id, x: rider.x, y: rider.y, z: rider.z, ...extra });
  }

  // Cause is the power that did it, or null for a wall, a bike or the arena.
  crash(rider, owner, cause = null) {
    if (!rider.alive) return;
    rider.alive = false;
    const by = owner !== null && owner !== rider.id ? owner : -1;
    if (by >= 0) {
      const killer = this.riders[by];
      killer.kills++;
      killer.energy = Math.min(R.ENERGY.max, killer.energy + R.ENERGY.win);
      if (by === 0) this.kills++;
    }
    this.emit('crash', rider, { by, cause, heading: rider.heading, speed: rider.speed });
  }

  step(input = idle()) {
    if (this.result) return [];
    this.events = [];
    this.elapsed += R.STEP;
    this.closeIn();
    const limit = Math.min(R.RIBBON.max, R.RIBBON.start + this.elapsed * R.RIBBON.growth);
    for (const rider of this.riders) {
      if (!rider.alive) continue;
      const own = rider.id === 0 && !this.demo;
      const orders = own ? input : thinkRival(this, rider, this.mode, this.random);
      moveRider(this, rider, orders, rider.id === 0 ? 1 : this.mode.pace, limit);
      if (rider.alive) usePower(this, rider, orders.use);
    }
    moveShots(this);
    this.checkBodies();
    this.collect();
    this.finish();
    return this.events;
  }

  // Long rounds always end: the arena itself shrinks until nobody can hide.
  closeIn() {
    if (this.elapsed < R.COLLAPSE.after) return;
    if (!this.collapsing) this.emit('collapse', this.riders[0]);
    this.collapsing = true;
    this.apothem = Math.max(R.COLLAPSE.smallest, this.apothem - R.COLLAPSE.rate * R.STEP);
    for (const rider of this.riders) {
      if (rider.alive && edgeDistance(this.sector.sides, this.apothem, rider.x, rider.z) > 0) this.crash(rider, -1);
    }
  }

  checkBodies() {
    const alive = this.riders.filter(rider => rider.alive);
    for (const [index, a] of alive.entries()) {
      for (const b of alive.slice(index + 1)) {
        if (Math.hypot(a.x - b.x, a.z - b.z) > 1.7 || Math.abs(a.y - b.y) > 1.4) continue;
        if (a.ghost > 0 || b.ghost > 0) continue;
        if (!absorb(this, a)) this.crash(a, b.id);
        if (!absorb(this, b)) this.crash(b, a.id);
      }
    }
  }

  collect() {
    for (const cell of this.cells) {
      cell.wait = Math.max(0, cell.wait - R.STEP);
      if (cell.wait) continue;
      const rider = this.riders.find(r => r.alive && Math.hypot(r.x - cell.x, r.z - cell.z) < R.CELL.radius);
      if (!rider) continue;
      cell.wait = R.CELL.respawn;
      takeCell(this, rider, cell);
    }
  }

  // Losing the player ends the round at once, so nobody waits for rivals to finish.
  finish() {
    const won = this.riders[0].alive;
    if (won && this.riders.some(rider => rider.id && rider.alive)) return;
    this.scores[won ? 0 : 1]++;
    this.result = { won, match: this.scores[won ? 0 : 1] >= R.TARGET_WINS };
    this.events.push({ type: 'finish', ...this.result });
  }
}
