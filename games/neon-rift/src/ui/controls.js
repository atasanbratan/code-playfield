import { clamp } from '../sim/rules.js';
import { byId } from './dom.js';

const KEYS = {
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'boost', w: 'boost', shift: 'boost',
  arrowdown: 'brake', s: 'brake', ' ': 'leap'
};
// E uses the first held power; the numbers pick one.
const SLOT_KEYS = { e: 0, 1: 0, 2: 1, 3: 2 };
const REACH = 52;

// Collects keyboard, touch and tilt into one plain input object for the simulation.
export class Controls {
  constructor({ playing, pause, camera, sound, tilt }) {
    this.tilt = tilt;
    this.held = new Set();
    this.pad = 0;
    this.leap = false;
    this.use = -1;
    window.addEventListener('keydown', event => {
      const key = event.key.toLowerCase(), action = KEYS[key];
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!event.repeat && (key === 'escape' || key === 'p')) pause();
      if (!event.repeat && key === 'c') camera();
      if (!event.repeat && key === 'm') sound();
      if (!event.repeat && playing() && key in SLOT_KEYS) this.use = SLOT_KEYS[key];
      if (!action || !playing()) return;
      event.preventDefault();
      if (action === 'leap' && !event.repeat) this.leap = true;
      this.held.add(action);
    });
    window.addEventListener('keyup', event => this.held.delete(KEYS[event.key.toLowerCase()]));
    window.addEventListener('blur', () => this.release());
    this.bindPad(byId('steer'), byId('knob'));
    for (const action of ['boost', 'brake', 'leap']) this.bindButton(byId(action), action);
  }

  bindPad(zone, knob) {
    let finger = null, origin = 0;
    zone.addEventListener('pointerdown', event => {
      event.preventDefault();
      finger = event.pointerId;
      origin = event.clientX;
      zone.setPointerCapture(finger);
      knob.style.left = event.clientX - zone.getBoundingClientRect().left + 'px';
      knob.classList.add('active');
    });
    zone.addEventListener('pointermove', event => {
      if (event.pointerId !== finger) return;
      this.pad = clamp((event.clientX - origin) / REACH, -1, 1);
      knob.style.setProperty('--steer', this.pad * 34 + 'px');
    });
    const end = event => {
      if (event.pointerId !== finger) return;
      finger = null;
      this.pad = 0;
      knob.style.setProperty('--steer', '0px');
      knob.classList.remove('active');
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(type, end);
  }

  bindButton(button, action) {
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      if (action === 'leap') this.leap = true;
      this.held.add(action);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, () => this.held.delete(action));
    }
  }

  // A quick leap or power tap is remembered until one simulation step has used it.
  read() {
    const { held } = this, keys = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    const input = { steer: keys || this.pad || this.tilt.steer, boost: held.has('boost'), brake: held.has('brake'),
      leap: this.leap, use: this.use };
    this.leap = false;
    this.use = -1;
    return input;
  }

  release() {
    this.held.clear();
    this.pad = 0;
    this.leap = false;
    this.use = -1;
  }
}
