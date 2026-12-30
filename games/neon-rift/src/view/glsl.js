// Small shader helpers shared by the sky, floor, towers and ribbons.
export const NOISE = `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0., size = .5;
  for (int i = 0; i < 4; i++) {
    sum += noise(p) * size;
    p = p * 2.03 + 17.;
    size *= .5;
  }
  return sum;
}`;
