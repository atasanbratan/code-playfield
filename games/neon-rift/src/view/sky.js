import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { NOISE } from './glsl.js';
import { theme } from './theme.js';

const vertexShader = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

// Storm clouds, an eclipse behind the city and rare lightning.
const fragmentShader = `
varying vec3 vDirection;
uniform float time, flash;
uniform vec3 accent, horizon, sky;
${NOISE}
void main() {
  vec3 d = normalize(vDirection);
  float up = max(d.y, 0.);
  vec3 color = mix(horizon * .85, sky, smoothstep(-.02, .38, up));
  vec2 p = d.xz / (up + .16);
  float cloud = fbm(p * .9 + vec2(time * .012, time * .006));
  float detail = fbm(p * 2.6 - vec2(time * .02, 0.));
  float body = smoothstep(.36, .78, cloud * .7 + detail * .4) * smoothstep(.02, .22, up);
  color = mix(color, horizon * (.25 + detail * .7), body * .6);
  vec3 sun = normalize(vec3(.12, .2, -1.));
  float angle = acos(clamp(dot(d, sun), -1., 1.));
  float disc = smoothstep(.135, .129, angle);
  color += accent * (exp(-angle * 5.) * .5 + exp(-abs(angle - .134) * 42.) * 1.5);
  color = mix(color, sky * .3, disc);
  float strike = exp(-length(p - vec2(1.6 * sin(floor(time * .2) * 7.), -1.4)) * 1.3);
  color += mix(accent, vec3(1.), .5) * flash * body * strike;
  gl_FragColor = vec4(color, 1.);
}`;

export function makeSky() {
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: theme,
    side: T.BackSide, depthWrite: false });
  const mesh = new T.Mesh(new T.SphereGeometry(900, 40, 24), material);
  mesh.frustumCulled = false;
  // Drawn after the solid scene, so clouds are only computed where the sky is really visible.
  mesh.renderOrder = 10;
  return mesh;
}
