import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { POWERS } from '../sim/powers.js';
import { POWER_STYLE } from '../ui/icons.js';
import { theme } from './theme.js';

const SHOTS = 24;
const glow = kind => new T.Color(POWER_STYLE[kind].color).multiplyScalar(2.6);
export const POWER_GLOW = Object.fromEntries(Object.keys(POWERS).map(kind => [kind, glow(kind)]));

const vertexShader = `
varying vec3 vNormal, vView, vLocal;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.);
  vLocal = position;
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-view.xyz);
  gl_Position = projectionMatrix * view;
}`;

const fragmentShader = `
varying vec3 vNormal, vView, vLocal;
uniform float time, strength;
uniform vec3 tint;
void main() {
  float rim = pow(1. - abs(dot(normalize(vNormal), normalize(vView))), 2.4);
  float bands = smoothstep(.42, .5, abs(fract(vLocal.y * 5. - time * 1.2) - .5));
  gl_FragColor = vec4(tint * (rim * .4 + bands * .05) * strength, 1.);
}`;

const additive = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide };

function bubble() {
  const uniforms = { time: theme.time, strength: { value: 1 }, tint: { value: POWER_GLOW.shield } };
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...additive });
  const mesh = new T.Mesh(new T.SphereGeometry(1, 28, 18).scale(1.15, 1.45, 2.4).translate(0, 1, 0), material);
  mesh.visible = false;
  return mesh;
}

// Shields travel with their bikes; shots, mines and pulse rings are pooled.
export class PowerModels {
  constructor(bikes, shards) {
    this.group = new T.Group();
    this.shards = shards;
    this.shields = bikes.map(bike => {
      const shield = bubble();
      bike.add(shield);
      return shield;
    });
    const ball = new T.IcosahedronGeometry(.6, 2);
    this.shapes = { fire: ball, seeker: new T.ConeGeometry(.55, 2, 4).rotateX(-Math.PI / 2),
      mine: new T.OctahedronGeometry(1.1) };
    this.shots = Array.from({ length: SHOTS }, () => new T.Mesh(ball, new T.MeshBasicMaterial()));
    this.rings = Array.from({ length: 4 }, () => {
      const ring = new T.Mesh(new T.RingGeometry(.9, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial(additive));
      ring.position.y = .6;
      ring.userData.age = 1;
      return ring;
    });
    this.group.add(...this.shots, ...this.rings);
  }

  ring(x, z) {
    const oldest = this.rings.reduce((a, b) => a.userData.age > b.userData.age ? a : b);
    oldest.position.set(x, .6, z);
    oldest.userData.age = 0;
  }

  update(arena, alpha, dt) {
    const time = theme.time.value;
    this.shields.forEach((shield, id) => {
      const left = arena.riders[id]?.shield || 0;
      shield.visible = left > 0;
      // The last moments blink as a warning.
      shield.material.uniforms.strength.value = left < 1.5 && Math.sin(left * 26) < 0 ? .25 : 1;
    });
    this.shots.forEach((mesh, i) => {
      const shot = arena.shots[i];
      mesh.visible = Boolean(shot);
      if (!shot) return;
      const mine = shot.kind === 'mine';
      mesh.geometry = this.shapes[shot.kind];
      mesh.material.color.copy(POWER_GLOW[shot.kind]).multiplyScalar(mine ? .65 + Math.sin(time * 9) * .35 : 1);
      mesh.position.set(shot.prevX + (shot.x - shot.prevX) * alpha, mine ? 1.2 : 1, shot.prevZ
        + (shot.z - shot.prevZ) * alpha);
      mesh.rotation.y = mine ? time * 2 : -shot.heading;
      if (!mine && dt) this.shards.tail(mesh.position, POWER_GLOW[shot.kind]);
    });
    for (const ring of this.rings) {
      const age = ring.userData.age = Math.min(1, ring.userData.age + dt * 2);
      ring.visible = age < 1;
      ring.scale.setScalar(1 + POWERS.pulse.reach * Math.sqrt(age));
      ring.material.color.copy(POWER_GLOW.pulse).multiplyScalar(1 - age);
    }
  }
}
