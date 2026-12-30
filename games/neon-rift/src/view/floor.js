import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { NOISE } from './glsl.js';
import { theme } from './theme.js';

const vertexShader = `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

// Black glass: a blurred mirror image, two grid scales and light pooled under each bike.
const fragmentShader = `
varying vec3 vWorld;
uniform float time, danger, mirror;
uniform vec3 accent, horizon;
uniform sampler2D reflection;
uniform vec2 screen;
uniform vec3 lampAt[6], lampColor[6];
${NOISE}
float grid(vec2 p, float width) {
  vec2 d = fwidth(p), g = abs(fract(p - .5) - .5);
  vec2 l = 1. - smoothstep(vec2(width), vec2(width) + d * 1.4, g);
  l *= 1. - smoothstep(.25, .7, d);
  return max(l.x, l.y);
}
void main() {
  vec3 view = cameraPosition - vWorld;
  float far = length(view), facing = normalize(view).y;
  float fresnel = .16 + .84 * pow(1. - facing, 3.);
  vec2 uv = gl_FragCoord.xy / screen;
  float ripple = noise(vWorld.xz * 2.2) - .5;
  vec3 image = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float spread = float(i) - 1.;
    image += texture2D(reflection, uv + vec2(ripple * .006, spread * .004 + ripple * .008), 1.4).rgb;
  }
  vec3 color = vec3(.004, .007, .011) + horizon * .012 + min(image / 3., vec3(3.)) * fresnel * .8 * mirror;
  float tile = hash(floor(vWorld.xz / 10.));
  color *= .72 + tile * .4;
  vec3 line = mix(accent, vec3(1., .08, .1), danger);
  float pulse = pow(.5 + .5 * sin(length(vWorld.xz) * .05 - time * 1.8), 12.);
  color += line * grid(vWorld.xz / 10., .0035) * (.13 + pulse * .5);
  color += line * grid(vWorld.xz / 2.5, .008) * .016;
  for (int i = 0; i < 6; i++) {
    vec2 away = vWorld.xz - lampAt[i].xz;
    color += lampColor[i] * lampAt[i].y * (exp(-dot(away, away) * .14) * .34 + exp(-length(away) * .16) * .06);
  }
  color = mix(color, horizon * .3, 1. - exp(-pow(far * .0034, 2.)));
  gl_FragColor = vec4(color, 1.);
}`;

export function makeFloor(reflection) {
  const uniforms = { ...theme, reflection: { value: reflection }, screen: { value: new T.Vector2() },
    mirror: { value: 1 },
    lampAt: { value: Array.from({ length: 6 }, () => new T.Vector3()) },
    lampColor: { value: Array.from({ length: 6 }, () => new T.Color()) } };
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms });
  const mesh = new T.Mesh(new T.CircleGeometry(880, 64), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
