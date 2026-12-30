import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { theme } from './theme.js';
import { makeTowers } from './towers.js';
import { cellMarker } from './cell.js';
import { SHARED_CELLS } from '../sim/sectors.js';

const vertexShader = `
varying vec3 vWorld;
varying float vUp;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  vUp = position.y / 6.;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

// Nearly invisible from afar, the energy fence lights up as the player comes close.
const fragmentShader = `
varying vec3 vWorld;
varying float vUp;
uniform float time, danger;
uniform vec3 accent, hero;
void main() {
  float close = exp(-distance(vWorld.xz, hero.xz) * .045);
  vec3 tint = mix(accent, vec3(1., .05, .08), danger);
  float rail = smoothstep(.05, .0, vUp) + smoothstep(.95, 1., vUp) * .8;
  float bars = smoothstep(.4, .5, abs(fract((vWorld.x + vWorld.z) * .25) - .5));
  float rows = smoothstep(.38, .5, abs(fract(vUp * 6. - time * .35) - .5));
  float glow = rail * 1.5 + (bars + rows) * (.05 + close * .75) + .04 + close * .1 + danger * .12;
  gl_FragColor = vec4(tint * glow, 1.);
}`;

function fence(sides) {
  // The apothem is one unit, so scaling the mesh by the live apothem always matches the simulation.
  const radius = 1 / Math.cos(Math.PI / sides);
  const geometry = new T.CylinderGeometry(radius, radius, 6, sides, 1, true);
  geometry.translate(0, 3, 0).rotateY(Math.PI / sides);
  return new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: theme,
    transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
}

export class ArenaModel {
  constructor(sector) {
    this.group = new T.Group();
    this.fence = fence(sector.sides);
    this.group.add(this.fence);
    if (sector.boxes.length) this.group.add(makeTowers(sector.boxes, 1));
    this.cells = [...sector.cells, ...SHARED_CELLS].map(([x, z]) => cellMarker(x, z));
    this.group.add(...this.cells);
  }

  update(arena) {
    this.fence.scale.set(arena.apothem, 1, arena.apothem);
    this.cells.forEach((marker, i) => marker.userData.update(arena.cells[i]));
  }

  dispose() {
    this.group.traverse(part => {
      // Sprites all share one geometry inside Three.js.
      if (!part.isSprite) part.geometry?.dispose();
      part.material?.dispose();
    });
  }
}
