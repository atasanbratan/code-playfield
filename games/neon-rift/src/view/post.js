import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { finish, finishUniforms } from './finish.js';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;

const shrink = `
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 texel;
uniform float threshold;
vec3 tap(vec2 offset) {
  vec3 c = min(texture2D(source, vUv + offset * texel).rgb, vec3(12.));
  float peak = max(c.r, max(c.g, c.b));
  return c * (threshold > 0. ? smoothstep(threshold, threshold + .9, peak) : 1.);
}
void main() {
  vec3 sum = tap(vec2(0.)) * 4. + tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1.));
  gl_FragColor = vec4(sum / 8., 1.);
}`;

const grow = `
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 texel;
vec3 tap(float x, float y) { return texture2D(source, vUv + vec2(x, y) * texel).rgb; }
void main() {
  vec3 sum = (tap(-1., 0.) + tap(1., 0.) + tap(0., 1.) + tap(0., -1.)) * 2.;
  sum += tap(-1., -1.) + tap(1., -1.) + tap(-1., 1.) + tap(1., 1.) + tap(0., 0.) * 4.;
  gl_FragColor = vec4(sum / 16., 1.);
}`;

const LEVELS = 5;
const target = samples => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples });

export class Post {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = target(4);
    this.levels = Array.from({ length: LEVELS }, () => target(0));
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    const pass = (fragmentShader, uniforms, extra) => new T.ShaderMaterial({ vertexShader, fragmentShader,
      uniforms: { source: { value: null }, texel: { value: new T.Vector2() }, ...uniforms },
      depthTest: false, depthWrite: false, ...extra });
    this.shrink = pass(shrink, { threshold: { value: 0 } });
    this.grow = pass(grow, {}, { blending: T.AdditiveBlending, transparent: true });
    this.finish = pass(finish, { bloom: { value: this.levels[0].texture }, ...finishUniforms() });
  }

  resize(width, height, samples) {
    if (this.scene.samples !== samples) {
      this.scene.dispose();
      this.scene = target(samples);
    }
    this.scene.setSize(width, height);
    this.levels.forEach((level, i) => {
      level.setSize(Math.max(2, width >> i + 1), Math.max(2, height >> i + 1));
    });
  }

  pass(material, source, output) {
    material.uniforms.source.value = source.texture;
    material.uniforms.texel.value.set(1 / source.width, 1 / source.height);
    this.quad.material = material;
    this.renderer.setRenderTarget(output);
    this.renderer.render(this.quad, this.camera);
  }

  render() {
    let source = this.scene;
    for (const [i, level] of this.levels.entries()) {
      this.shrink.uniforms.threshold.value = i ? 0 : .75;
      this.pass(this.shrink, source, level);
      source = level;
    }
    this.renderer.autoClear = false;
    for (let i = LEVELS - 1; i > 0; i--) this.pass(this.grow, this.levels[i], this.levels[i - 1]);
    this.renderer.autoClear = true;
    this.pass(this.finish, this.scene, null);
  }
}
