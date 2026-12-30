export const LEVELS = [
  { ratio: 1.75, mirror: .5, samples: 4 },
  { ratio: 1.25, mirror: .5, samples: 2 },
  { ratio: 1, mirror: .4, samples: 0 },
  { ratio: .8, mirror: .3, samples: 0 },
  { ratio: .65, mirror: 0, samples: 0 }
];
const WINDOW = 70;
const GOAL = 1 / 54;

// Lowers quality while the average frame is slow. If two steps bring no gain the limit is elsewhere,
// such as a phone's 30 fps power saver, so they are undone and quality is left alone.
export class Quality {
  constructor(changed, step = 0) {
    this.changed = changed;
    this.step = this.base = step;
    this.before = Infinity;
    this.settled = false;
    this.restart();
  }

  get level() {
    return LEVELS[this.step];
  }

  restart() {
    this.total = 0;
    this.frames = -12;
  }

  // Long gaps are tab switches or loading. The first frames after a change are not counted.
  measure(seconds) {
    if (this.settled || seconds > .2 || ++this.frames <= 0) return;
    this.total += seconds;
    if (this.frames < WINDOW) return;
    const average = this.total / this.frames;
    this.restart();
    if (average <= this.before * .94) {
      this.before = average;
      this.base = this.step;
    }
    if (average < GOAL) return;
    if (this.step - this.base === 2) {
      this.settled = true;
      this.move(this.base);
    } else if (this.step < LEVELS.length - 1) this.move(this.step + 1);
  }

  move(step) {
    this.step = step;
    this.changed();
  }
}
