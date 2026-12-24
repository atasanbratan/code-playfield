import { row, column } from "../model/board.js";
import { el, image } from "./dom.js";
const sprites = { F: "fire", W: "water", L: "life", M: "moon", S: "sun",
  C: "chains", V: "vines", P: "portal" };
const pieces = [
  [[0, 0], [1, 0], [.56, .43], [.34, .27]],
  [[1, 0], [1, 1], [.63, .68], [.56, .43]],
  [[1, 1], [0, 1], [.36, .67], [.63, .68]],
  [[0, 1], [0, 0], [.34, .27], [.56, .43], [.63, .68], [.36, .67]]
];
const floor = 7.72, gravity = 26, textureSize = 96;
function raster(sprite, points) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = textureSize;
  const ctx = canvas.getContext("2d");
  ctx.scale(textureSize, textureSize);
  ctx.beginPath();
  for (const [i, [x, y]] of points.entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(sprite, 0, 0, 1, 1);
  return canvas;
}
function fall(p, age) {
  const impact = (-p.vy + Math.sqrt(p.vy ** 2 + 2 * gravity * (floor - p.top))) / gravity;
  if (age < impact) return p.top + p.vy * age + gravity * age * age / 2;
  const elapsed = age - impact, rebound = (p.vy + gravity * impact) * .18;
  return floor - Math.max(0, rebound * elapsed - gravity * elapsed * elapsed / 2);
}
export function shatter(board) {
  const canvas = el("canvas", "shard-canvas");
  canvas.setAttribute("aria-hidden", "true");
  board.append(canvas);
  const ctx = canvas.getContext("2d");
  const art = Object.fromEntries([...Object.values(sprites), "prism"].map(name => [name, image("board/" + name)]));
  const textures = new Map();
  for (const sprite of Object.values(art)) sprite.decode().then(() => {
    if (!textures.has(sprite)) textures.set(sprite, pieces.map(points => raster(sprite, points)));
  }).catch(() => {});
  let particles = [], frame = 0;

  function add(index, value, delay = 0, victory = false) {
    if (!ctx || !value) return;
    const sprite = art[value.endsWith("p") ? "prism" : sprites[value[0]]];
    if (!sprite?.naturalWidth) return;
    if (!textures.has(sprite)) textures.set(sprite, pieces.map(points => raster(sprite, points)));
    const start = performance.now() + delay;
    const low = (navigator.deviceMemory && navigator.deviceMemory <= 4) || navigator.hardwareConcurrency <= 4;
    const cap = victory ? 380 : low ? 32 : 92;
    if (particles.length > cap) particles.splice(0, particles.length - cap);
    pieces.forEach((points, piece) => {
      const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
      const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
      particles.push({ texture: textures.get(sprite)[piece], x, y, start, life: victory ? 1280 : 850,
        left: column(index) + x, top: Math.min(floor, row(index) + y),
        vx: (x - .5) * (victory ? 3.3 : 2.6), vy: -1.5 - Math.random() * 1.2,
        spin: (piece % 2 ? -1 : 1) * (1.6 + Math.random() * 2.6), victory });
    });
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function paint(p, time) {
    const elapsed = time - p.start, age = elapsed / 1000, progress = elapsed / p.life;
    const fadeIn = Math.min(1, elapsed / 70);
    const fadeOut = 1 - Math.max(0, (progress - .3) / .7);
    const alpha = p.victory ? .97 : .75;
    const size = 1 - .35 * progress;
    ctx.save();
    ctx.translate(p.left + p.vx * age, fall(p, age));
    ctx.rotate(p.spin * age);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha * fadeIn * fadeOut * fadeOut;
    ctx.drawImage(p.texture, -p.x, -p.y, 1, 1);
    ctx.restore();
  }

  function draw(time) {
    frame = 0;
    const ratio = Math.min(devicePixelRatio, 1.25);
    const width = Math.round(board.clientWidth * ratio), height = Math.round(board.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width / 8, 0, 0, height / 8, 0, 0);
    ctx.clearRect(0, 0, 8, 8);
    particles = particles.filter(p => time < p.start + p.life);
    for (const p of particles) if (time >= p.start) paint(p, time);
    if (particles.length && board.isConnected) frame = requestAnimationFrame(draw);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    particles = [];
    ctx?.clearRect(0, 0, 8, 8);
  }
  return { add, stop };
}
