import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { SPEED, angleBetween, clamp, forward } from '../sim/rules.js';

const ease = t => t * t * (3 - 2 * t);
export const CAMERAS = ['chase', 'high', 'tactical'];
const RIGS = { chase: { back: 7.6, up: 3.4, ahead: 13 }, high: { back: 17, up: 10, ahead: 16 } };

// Lens angles are vertical. Very wide screens get a flatter lens, because a wide view bends round
// shapes near its sides; upright windows get a taller one, so the sides stay in view.
export function fitLens(lens, aspect) {
  if (aspect < 1) return lens + Math.min(24, (1 / aspect - 1) * 24);
  return Math.min(lens, Math.atan(1.2 / aspect) * 360 / Math.PI);
}

// Chooses where to look: riding, the pre-round sweep, the finish shot or the menu flyby.
export class CameraRig {
  constructor(calm) {
    this.camera = new T.PerspectiveCamera(60, 1, .2, 2000);
    this.mode = 'chase';
    this.calm = calm;
    this.heading = 0;
    this.roll = 0;
    this.shake = 0;
    this.orbit = 0;
    this.drift = 0;
    this.slide = 0;
    this.swing = 0;
    this.place = new T.Vector3(0, 20, 60);
    this.look = new T.Vector3();
  }

  resize(aspect) {
    this.camera.aspect = aspect;
  }

  jolt(amount) {
    if (!this.calm) this.shake = Math.max(this.shake, amount);
  }

  ride(pose, rider, dt, intro) {
    const rig = RIGS[this.mode] || RIGS.chase;
    const turned = angleBetween(this.heading, pose.heading) * (1 - Math.exp(-dt * 7.5));
    this.heading += turned;
    // Radians per second, for motion blur; the opening sweep stays sharp.
    if (dt) this.swing = intro === null ? turned / dt : 0;
    const sweep = intro === null ? 0 : ease(clamp(intro / 2.4, 0, 1));
    const [dx, dz] = forward(this.heading + sweep * 2.7);
    const back = rig.back - sweep * 2.5, up = rig.up - sweep * 2.2;
    this.place.set(pose.x - dx * back, pose.y * .6 + up, pose.z - dz * back);
    const [fx, fz] = forward(this.heading), reach = rig.ahead * (1 - sweep);
    this.look.set(pose.x + fx * reach, 1.2 + pose.y * .5, pose.z + fz * reach);
    this.roll += ((this.calm ? 0 : rider.steer * -.075) - this.roll) * (1 - Math.exp(-dt * 6));
    const rush = clamp((rider.speed - SPEED.cruise) / 26, -.4, 1.2);
    return 54 + (this.calm ? 0 : rush * 10);
  }

  circle(pose, dt, distance, height, rate, pull = 3) {
    this.orbit += dt * rate;
    const x = pose.x + Math.sin(this.orbit) * distance, z = pose.z + Math.cos(this.orbit) * distance;
    const goal = new T.Vector3(x, height, z);
    const follow = 1 - Math.exp(-dt * pull);
    this.place.lerp(goal, follow);
    this.look.lerp(new T.Vector3(pose.x, 1.2, pose.z), follow * 1.4 > 1 ? 1 : follow * 1.4);
    this.roll *= 1 - follow;
    return 56;
  }

  // The menu shot drifts around behind the lead bike.
  trail(pose, dt) {
    this.drift += dt;
    this.heading += angleBetween(this.heading, pose.heading) * (1 - Math.exp(-dt * 2.5));
    this.orbit = Math.sin(this.drift * .35) * 1.3 - this.heading;
    return this.circle(pose, dt, 9.5, 3.4, 0, 14);
  }

  overhead(apothem) {
    const spread = this.camera.aspect < 1 ? 1 / this.camera.aspect : 1;
    this.place.set(0, apothem * 1.95 * spread, apothem * .45);
    this.look.set(0, 0, apothem * .06);
    this.roll = 0;
    return 60;
  }

  update({ shot, pose, rider, apothem, intro }, dt) {
    let lens;
    if (shot === 'attract') lens = this.trail(pose, dt);
    else if (shot === 'finale' || shot === 'result') lens = this.circle(pose, dt, 9, 2.6, .7);
    else if (this.mode === 'tactical' && !intro) lens = this.overhead(apothem);
    else lens = this.ride(pose, rider, dt, intro);
    this.orbit = shot === 'ride' ? -this.heading : this.orbit;
    const { camera } = this;
    this.shake *= Math.exp(-dt * 5);
    const shiver = () => (Math.random() - .5) * this.shake;
    camera.position.copy(this.place).add(new T.Vector3(shiver(), shiver(), shiver()));
    camera.up.set(0, 1, 0);
    camera.lookAt(this.look);
    camera.rotateZ(this.roll);
    const wholeArena = this.mode === 'tactical' && shot === 'ride';
    camera.fov += ((wholeArena ? lens : fitLens(lens, camera.aspect)) - camera.fov) * (1 - Math.exp(-dt * 5));
    // On wide screens the menu covers the left side, so the action moves right.
    const covered = (shot === 'attract' || shot === 'result') && camera.aspect > 1.2;
    this.slide += ((covered ? -.17 : 0) - this.slide) * (shot === 'ride' ? 1 : 1 - Math.exp(-dt * 4));
    // setViewOffset replaces the aspect with width / height, so it must be given the real shape.
    const { aspect } = camera;
    camera.setViewOffset(aspect, 1, this.slide * aspect, 0, aspect, 1);
  }
}
