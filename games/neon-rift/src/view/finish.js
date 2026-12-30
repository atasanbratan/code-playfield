import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { SPEED, clamp } from '../sim/rules.js';

const SHUTTER = 1 / 45;
const spot = new T.Vector3();

// Motion blur follows the camera: outwards with speed, sideways with turning. A soft zone around the
// bike stays sharp, and the middle blurs least so walls ahead can be read.
export const finish = `
varying vec2 vUv;
uniform sampler2D source, bloom;
uniform float rush, swing, aspect, time, hurt;
uniform vec2 hero;
float grain(float seed) {
  return fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  vec2 out_ = vUv - .5;
  float edge = dot(out_, out_), outer = smoothstep(.1, .62, length(out_));
  vec2 split = out_ * edge * (.004 + rush * .03);
  vec3 color = vec3(texture2D(source, vUv - split).r, texture2D(source, vUv).g, texture2D(source, vUv + split).b);
  float clear = smoothstep(.12, .34, length((vUv - hero) * vec2(aspect, 1.)));
  vec2 trail = (out_ * outer * rush * .2 + vec2(swing * (.3 + .7 * outer), 0.)) * clear;
  float reach = length(trail);
  if (reach > .001) {
    vec3 smear = vec3(0.);
    // An even dither pattern hides the steps between the few samples.
    float start = fract(52.98292 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - 3.5;
    for (int i = 0; i < 7; i++) smear += texture2D(source, vUv + trail * (start + float(i)) / 7.).rgb;
    color = mix(color, smear / 7., smoothstep(.001, .006, reach));
  }
  color += texture2D(bloom, vUv).rgb * .3;
  color *= 1. - edge * 1.15;
  color += vec3(1., .06, .04) * hurt * edge * 1.6;
  color = color * (2.51 * color + .03) / (color * (2.43 * color + .59) + .14);
  color = pow(clamp(color, 0., 1.), vec3(1. / 2.2));
  color += (grain(fract(time) * 91.) - .5) * .022;
  gl_FragColor = vec4(color, 1.);
}`;

export const finishUniforms = () => ({ rush: { value: 0 }, swing: { value: 0 }, aspect: { value: 1 },
  time: { value: 0 }, hurt: { value: 0 }, hero: { value: new T.Vector2(.5, .5) } });

// How strongly speed and turning smear the picture. Still shots and calm mode have no blur at all.
export function motion(speed, turning, still) {
  if (still) return { rush: 0, swing: 0 };
  return { rush: clamp((speed - SPEED.cruise * .8) / 30, 0, 1.2), swing: clamp(turning * SHUTTER, -.07, .07) };
}

// The uniforms for one frame: blur strength, and where the bike is on the screen.
export function aimBlur(uniforms, camera, pose, blur) {
  uniforms.rush.value = blur.rush;
  uniforms.swing.value = blur.swing;
  uniforms.aspect.value = camera.aspect;
  camera.updateMatrixWorld();
  spot.set(pose.x, pose.y + 1, pose.z).project(camera);
  uniforms.hero.value.set(spot.x * .5 + .5, spot.y * .5 + .5);
}
