import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { NOISE } from './glsl.js';
import { theme } from './theme.js';

const vertexShader = `
varying vec3 vLocal, vScale, vWorld, vNormalAxis;
varying float vSeed;
void main() {
  vScale = vec3(length(instanceMatrix[0]), length(instanceMatrix[1]), length(instanceMatrix[2]));
  vLocal = (position + .5) * vScale;
  vNormalAxis = abs(normal);
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.);
  vSeed = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .71;
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

// Dark monoliths with lit corners, floor bands and scattered windows.
const fragmentShader = `
varying vec3 vLocal, vScale, vWorld, vNormalAxis;
varying float vSeed;
uniform vec3 accent, horizon;
uniform float time, solid;
${NOISE}
void main() {
  vec2 size = vNormalAxis.x > .5 ? vScale.zy : vNormalAxis.y > .5 ? vScale.xz : vScale.xy;
  vec2 at = vNormalAxis.x > .5 ? vLocal.zy : vNormalAxis.y > .5 ? vLocal.xz : vLocal.xy;
  vec2 rim = min(at, size - at);
  float side = solid > 1. ? rim.x : min(rim.x, rim.y);
  float edge = 1. - smoothstep(.1, .2 + fwidth(side) * .7, side);
  vec2 cell = floor(at / vec2(2.4, 1.5) / max(solid, .55));
  vec2 inside = fract(at / vec2(2.4, 1.5) / max(solid, .55));
  float window = step(.84, hash(cell + floor(vSeed * 9.))) * step(.12, inside.x) * step(.55, inside.y);
  window *= vNormalAxis.y > .5 ? 0. : .25 + .75 * hash(cell * 1.7 + 3.);
  float band = step(.985, hash(vec2(cell.y, floor(vSeed * 5.))));
  float line = vNormalAxis.y > .5 ? 0. : smoothstep(.46, .49, abs(fract(at.y / 3.5) - .5));
  float far = length(cameraPosition - vWorld);
  float shine = pow(1. - abs(dot(normalize(cameraPosition - vWorld), vNormalAxis)), 4.);
  vec3 color = vec3(.006, .009, .014) + horizon * (.03 + shine * .22);
  color += accent * (solid > 1. ? edge * .3 + window * .2 + band * .5 : edge * 1.5 + line * .35);
  color = mix(color, horizon * .42, (1. - exp(-pow(far * .003, 2.))) * (1. - smoothstep(0., 200., vWorld.y) * .6));
  gl_FragColor = vec4(color, 1.);
}`;

export function makeTowers(boxes, edge = 1) {
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader,
    uniforms: { ...theme, solid: { value: edge } } });
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), material, boxes.length);
  const matrix = new T.Matrix4();
  boxes.forEach(([x, z, w, d, h], i) => {
    mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, h / 2, z));
  });
  mesh.frustumCulled = false;
  return mesh;
}

// A fixed seed keeps the skyline the same on every visit.
export function skyline() {
  let seed = 58631;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const boxes = [];
  for (let i = 0; i < 190; i++) {
    const angle = random() * Math.PI * 2, near = random(), radius = 270 + near * near * 330;
    const height = 10 + random() ** 4 * 130 + near * 22, width = 9 + random() * 22;
    const x = Math.sin(angle) * radius, z = Math.cos(angle) * radius;
    boxes.push([x, z, width, 12 + random() * 26, height]);
    if (height > 62) boxes.push([x, z, width * .45, width * .45, height * 1.35], [x, z, 1.6, 1.6, height * 1.8]);
  }
  return boxes;
}
