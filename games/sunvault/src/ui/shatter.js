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

export function shatter(board) {
  const canvas = el("canvas", "shard-canvas");
  canvas.setAttribute("aria-hidden", "true");
  board.append(canvas);
  const ctx = canvas.getContext("2d");
  const art = Object.fromEntries([...Object.values(sprites), "prism"].map(name => [name, image("board/" + name)]));
  let particles = [];
  let frame = 0;

  function add(index, value, delay = 0, victory = false) {
    if (!ctx || !value) return;
    const sprite = art[value.endsWith("p") ? "prism" : sprites[value[0]]];
    if (!sprite) return;
    const start = performance.now() + delay;
    if (particles.length >= 768) particles.splice(0, 4);
    pieces.forEach((points, piece) => {
      const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
      const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
      particles.push({ sprite, points, x, y, start, life: victory ? 950 : 580,
        left: column(index), top: row(index), vx: (x - .5) * (victory ? 5 : 3.5),
        vy: -1.8 - Math.random() * 1.8, spin: (piece % 2 ? -1 : 1) * (2 + Math.random() * 5) });
    });
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function paint(p, time) {
    const age = Math.max(0, (time - p.start) / 1000);
    const progress = age * 1000 / p.life;
    const fall = p.top + p.y + p.vy * age + 24 * age * age;
    const floor = 7.72;
    const bounce = fall > floor ? Math.min(.32, (fall - floor) * .11) * Math.sin(age * 22) : 0;
    ctx.save();
    ctx.translate(p.left + p.x + p.vx * age, Math.min(floor, fall) - Math.max(0, bounce));
    ctx.rotate(p.spin * age);
    ctx.globalAlpha = Math.min(p.life > 600 ? .98 : .78, (1 - progress) * 2.5);
    ctx.beginPath();
    for (const [i, point] of p.points.entries()) {
      const x = point[0] - p.x, y = point[1] - p.y;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.clip();
    if (p.sprite.complete && p.sprite.naturalWidth) ctx.drawImage(p.sprite, -p.x, -p.y, 1, 1);
    else { ctx.fillStyle = "#ffcb74"; ctx.fillRect(-p.x, -p.y, 1, 1); }
    ctx.restore();
  }

  function draw(time) {
    frame = 0;
    const width = Math.round(board.clientWidth * Math.min(devicePixelRatio, 1.5));
    const height = Math.round(board.clientHeight * Math.min(devicePixelRatio, 1.5));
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
