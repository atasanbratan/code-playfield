import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { POINT_GAP, RIBBON, RIBBON_HEIGHT, TAIL, forward } from '../sim/rules.js';
import { NOISE } from './glsl.js';
import { theme } from './theme.js';

const LIMIT = Math.ceil(RIBBON.max / POINT_GAP) + 3;
const HALF = .07;

const vertexShader = `
attribute vec2 place;
varying vec2 vPlace;
varying float vFar;
void main() {
  vPlace = place;
  vec4 view = modelViewMatrix * vec4(position, 1.);
  vFar = -view.z;
  gl_Position = projectionMatrix * view;
}`;

const fragmentShader = `
varying vec2 vPlace;
varying float vFar;
uniform float time, extent, shatter;
uniform vec3 tint;
${NOISE}
void main() {
  float along = vPlace.x, v = vPlace.y;
  if (hash(floor(vec2(along * 1.4, v * 5.)) + 2.) < shatter * 1.05) discard;
  float edge = smoothstep(.92, .97, v), base = exp(-v * 11.);
  float streak = noise(vec2(along * .16 + time * 2.2, v * 7.)) * noise(vec2(along * .9, v * 2.));
  float layer = smoothstep(.42, .5, abs(fract(v * 4.) - .5));
  float hot = exp(-along * .09);
  vec3 color = tint * (.2 + streak * .55 + base * 1.1 + layer * .1 + hot * .7);
  color += mix(tint, vec3(1.), .45) * edge * 1.7;
  color += tint * shatter * 2.5;
  // The wall is solid to its very end, so the end is lit rather than faded.
  color += mix(tint, vec3(1.), .45) * (1. - smoothstep(.2, .6, extent - along)) * 1.7;
  // Right in front of the lens the wall thins a little, so it never hides the rider's own bike.
  float near = mix(.6, 1., smoothstep(3., 11., vFar));
  gl_FragColor = vec4(color * near, mix(.74, 1., edge) * near);
}`;

// A solid light wall with a bright top edge, rebuilt each frame from the simulated points.
export class Ribbon {
  constructor() {
    this.geometry = new T.BufferGeometry();
    this.position = new T.BufferAttribute(new Float32Array(LIMIT * 12), 3).setUsage(T.DynamicDrawUsage);
    this.place = new T.BufferAttribute(new Float32Array(LIMIT * 8), 2).setUsage(T.DynamicDrawUsage);
    this.index = new T.BufferAttribute(new Uint16Array(LIMIT * 18), 1).setUsage(T.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('place', this.place);
    this.geometry.setIndex(this.index);
    this.uniforms = { time: theme.time, tint: { value: new T.Color() }, extent: { value: 1 }, shatter: { value: 0 } };
    this.mesh = new T.Mesh(this.geometry, new T.ShaderMaterial({ vertexShader, fragmentShader,
      uniforms: this.uniforms, transparent: true, side: T.DoubleSide }));
    this.mesh.frustumCulled = false;
  }

  update(rider, pose, dt) {
    const { shatter } = this.uniforms;
    shatter.value = rider.alive ? 0 : Math.min(1, shatter.value + dt * 1.1);
    this.mesh.visible = shatter.value < 1;
    if (!this.mesh.visible) return;
    const [dx, dz] = forward(pose.heading);
    const start = { x: pose.x - dx * TAIL, z: pose.z - dz * TAIL, gap: pose.y > .2 };
    const points = rider.trail.slice(), last = points.at(-1);
    let first = 0;
    if (rider.alive) {
      // The picture runs a moment behind the simulation, so the newest point can still be ahead of the wheel.
      if (last && (last.x - start.x) * dx + (last.z - start.z) * dz > -.05) points.pop();
      const next = points.at(-1) || start;
      first = Math.hypot(next.x - start.x, next.z - start.z);
      points.push(start);
    }
    const count = Math.min(points.length, LIMIT), lean = rider.alive ? pose.lean : 0;
    const along = i => rider.alive ? (i === count - 1 ? 0 : first + (count - 2 - i) * POINT_GAP)
      : (count - 1 - i) * POINT_GAP;
    let used = 0;
    for (let i = 0; i < count; i++) {
      this.write(points, i, along(i), lean, dx, dz);
      if (!i || points[i].gap) continue;
      const a = (i - 1) * 4, b = i * 4;
      for (const side of [0, 1, 2]) {
        this.index.array.set([a + side, b + side, a + side + 1, b + side, b + side + 1, a + side + 1], used);
        used += 6;
      }
    }
    this.uniforms.extent.value = along(0);
    this.geometry.setDrawRange(0, used);
    for (const attribute of [this.position, this.place, this.index]) attribute.needsUpdate = true;
  }

  write(points, i, along, lean, dx, dz) {
    const p = points[i], a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = -(b.z - a.z) / length * HALF, nz = (b.x - a.x) / length * HALF;
    // The wall leaves the rear tyre leaning with the bike, then straightens and grows to its full height.
    const tilt = lean * Math.max(0, 1 - along / 6), rise = Math.min(1, along / 7);
    const top = (.95 + (RIBBON_HEIGHT - .95) * rise) * Math.cos(tilt), foot = Math.max(.02, .16 - along * .14);
    const tx = -dz * Math.sin(tilt) * top, tz = dx * Math.sin(tilt) * top;
    this.position.array.set([p.x + nx, foot, p.z + nz, p.x + nx + tx, top, p.z + nz + tz,
      p.x - nx + tx, top, p.z - nz + tz, p.x - nx, foot, p.z - nz], i * 12);
    this.place.array.set([along, 0, along, 1, along, 1, along, 0], i * 8);
  }
}
