// Shapes and motion for the celebration layer. Every particle falls, fades and is forgotten.
export const PETAL_COLOURS = ["#f27a9b", "#f9a8bd", "#fbd3dc", "#ffcf73", "#fff3da"];
const pick = list => list[Math.floor(Math.random() * list.length)];
const spread = size => (Math.random() - 0.5) * size;

export function petal(x, y, speed = 190) {
  const angle = Math.random() * Math.PI * 2, force = speed * (0.35 + Math.random() * 0.8);
  return { kind: "petal", x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 70, gravity: 150,
    drag: 1.7, size: 5 + Math.random() * 6, turn: Math.random() * 6, spin: spread(7), age: 0,
    life: 1 + Math.random() * 0.7, colour: pick(PETAL_COLOURS) };
}

export function falling(width, delay) {
  return { kind: "petal", x: Math.random() * width, y: -20, vx: 14 + spread(40), vy: 90 + Math.random() * 70,
    gravity: 8, drag: 0.1, size: 7 + Math.random() * 7, turn: Math.random() * 6, spin: spread(3), age: -delay,
    life: 6, colour: pick(PETAL_COLOURS) };
}

export function spark(x, y) {
  return { ...petal(x, y, 240), kind: "spark", size: 3 + Math.random() * 4, colour: "#ffe9a8", life: 0.75,
    gravity: 40 };
}

export function heart(x, y) {
  return { kind: "heart", x: x + spread(24), y, vx: spread(26), vy: -46 - Math.random() * 26, gravity: -6, drag: 0.4,
    size: 9 + Math.random() * 6, turn: spread(0.5), spin: spread(0.6), age: -Math.random() * 0.4, life: 1.7,
    colour: "#e8506f" };
}

export function butterfly(width, height, delay) {
  const fromLeft = Math.random() < 0.5;
  return { kind: "butterfly", x: fromLeft ? -40 : width + 40, y: height * (0.35 + Math.random() * 0.5),
    vx: (fromLeft ? 1 : -1) * (90 + Math.random() * 70), vy: -28 - Math.random() * 40, gravity: 0, drag: 0,
    size: 26 + Math.random() * 18, turn: fromLeft ? 0.35 : -0.35, spin: 0, age: -delay, life: 9,
    phase: Math.random() * 6 };
}

export function step(item, seconds) {
  item.age += seconds;
  if (item.age < 0) return true;
  const slow = Math.exp(-item.drag * seconds);
  item.vx *= slow;
  item.vy = item.vy * slow + item.gravity * seconds;
  item.x += item.vx * seconds;
  item.y += item.vy * seconds;
  if (item.kind === "butterfly") item.y += Math.sin(item.age * 3 + item.phase) * 38 * seconds;
  item.turn += item.spin * seconds;
  return item.age < item.life;
}

export function drawParticle(context, item, butterflyArt) {
  if (item.age < 0) return;
  const { size } = item;
  context.save();
  context.translate(item.x, item.y);
  context.rotate(item.turn);
  context.globalAlpha = Math.min(1, (item.life - item.age) / (item.life * 0.35));
  context.fillStyle = item.colour ?? "#fff";
  context.beginPath();
  if (item.kind === "butterfly") {
    // Fold the painted wings for a real flutter.
    context.scale(0.35 + 0.65 * Math.abs(Math.cos(item.age * 11 + item.phase)), 1);
    if (butterflyArt.complete && butterflyArt.naturalWidth) {
      context.drawImage(butterflyArt, -size / 2, -size * 0.36, size, size * 0.72);
    }
  } else if (item.kind === "spark") {
    for (let i = 0; i < 8; i++) {
      const reach = i % 2 ? size * 0.3 : size * 1.5;
      context.lineTo(Math.cos(i * Math.PI / 4) * reach, Math.sin(i * Math.PI / 4) * reach);
    }
  } else if (item.kind === "heart") {
    context.moveTo(0, size * 0.8);
    context.bezierCurveTo(-size * 1.5, -size * 0.2, -size * 0.6, -size * 1.1, 0, -size * 0.35);
    context.bezierCurveTo(size * 0.6, -size * 1.1, size * 1.5, -size * 0.2, 0, size * 0.8);
  } else {
    // A petal turns its thin side to us as it falls.
    context.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(item.turn * 1.4)));
    context.moveTo(-size, 0);
    context.quadraticCurveTo(0, -size, size, 0);
    context.quadraticCurveTo(0, size * 0.75, -size, 0);
  }
  context.fill();
  context.restore();
}
