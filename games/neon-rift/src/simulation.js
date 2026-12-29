import { SIZE, DIR, MODE, inside, index, turn } from './constants.js';
import { chooseDirection } from './ai.js';

export class Arena {
  constructor(mode = 'pro', random = Math.random) {
    this.mode = MODE[mode] || MODE.pro;
    this.random = random;
    this.scores = [0, 0, 0, 0];
    this.round = 0;
    this.reset();
  }

  reset() {
    this.round++;
    this.tick = 0;
    this.elapsed = 0;
    this.result = null;
    this.queue = [];
    this.board = new Uint8Array(SIZE * SIZE);
    this.riders = [[8, 26, 0], [26, 8, 2], [8, 8, 1], [26, 26, 3]].map(([x, z, dir], id) => ({
      id, x, z, prevX: x, prevZ: z, dir, previousDir: dir, alive: true, trail: [], crashed: null
    }));
    for (const rider of this.riders) this.board[index(rider.x, rider.z)] = rider.id + 1;
  }

  input(delta) {
    if (!this.result && this.queue.length < 2 && Math.abs(delta) === 1) this.queue.push(delta);
  }

  get interval() {
    return Math.max(this.mode.interval * .78, this.mode.interval - this.tick * .00007);
  }

  step() {
    if (this.result) return [];
    const events = [], plans = [];
    this.elapsed += this.interval;
    this.tick++;
    for (const r of this.riders) {
      if (!r.alive) continue;
      const direction = r.id === 0 ? turn(r.dir, this.queue.shift() || 0)
        : chooseDirection(r, this.board, this.riders, this.mode, this.random);
      const [dx, dz] = DIR[direction], x = r.x + dx, z = r.z + dz;
      plans.push({ r, direction, x, z, crash: !inside(x, z) || Boolean(this.board[index(x, z)]) });
    }
    // Simultaneous head-on impacts kill both, regardless of rider order.
    for (const p of plans) {
      if (plans.some(q => q !== p && q.x === p.x && q.z === p.z)) p.crash = true;
    }
    for (const p of plans) {
      const { r, direction, x, z, crash } = p;
      r.prevX = r.x;
      r.prevZ = r.z;
      r.previousDir = r.dir;
      r.dir = direction;
      if (crash) {
        r.alive = false;
        r.crashed = { x: r.x, z: r.z };
        events.push({ type: 'crash', rider: r.id, x: r.x, z: r.z });
        continue;
      }
      r.trail.push({ x: r.x, z: r.z, toX: x, toZ: z });
      r.x = x;
      r.z = z;
      this.board[index(x, z)] = r.id + 1;
      if (direction !== r.previousDir) events.push({ type: 'turn', rider: r.id });
    }
    const remaining = this.riders.filter(r => r.alive);
    if (remaining.length <= 1) {
      const winner = remaining[0]?.id ?? null;
      if (winner !== null) this.scores[winner]++;
      this.result = { winner, match: winner !== null && this.scores[winner] >= 3 };
      events.push({ type: 'finish', ...this.result });
    }
    return events;
  }
}
