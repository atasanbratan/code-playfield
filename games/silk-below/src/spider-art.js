import { body, creatureColors } from "./creature-body.js";

// Alternating tetrapod gait: four feet planted, four lifted per stride.
const TAU = Math.PI * 2;
const stride = 12;
const legs = [-5, -2, 2, 5];

function world(spider, forward, side) {
  const c = Math.cos(spider.angle), s = Math.sin(spider.angle);
  return { x: spider.x + c * forward - s * side, y: spider.y + s * forward + c * side };
}

export function legPose(spider, side, index) {
  const phase = (spider.travel / stride + (index % 2 === 0 ? 0 : .5) + (side > 0 ? .5 : 0)) % 1;
  const hip = world(spider, legs[index] * .72, side * 2);
  const forward = legs[index] * 1.7;
  const reach = 8 + (index === 1 || index === 2 ? 1 : 0);
  const sweep = phase < .5 ? 3 - phase * stride : -3 + (phase - .5) * stride;
  const lift = phase > .5 ? Math.sin((phase - .5) * TAU) * 1.7 : 0;
  const foot = world(spider, forward + sweep, side * reach);
  const knee = world(spider, forward * .62 + sweep * .35, side * (6 + lift));
  return { hip, knee, foot };
}

function stroke(ctx, a, b, c, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(a.x), Math.round(a.y));
  ctx.lineTo(Math.round(b.x), Math.round(b.y));
  ctx.lineTo(Math.round(c.x), Math.round(c.y));
  ctx.stroke();
}

export function drawSpider(ctx, spider) {
  for (const side of [-1, 1]) {
    for (let index = 0; index < 4; index++) {
      const { hip, knee, foot } = legPose(spider, side, index);
      stroke(ctx, hip, knee, foot, "#08070b", 3);
      stroke(ctx, hip, knee, foot, creatureColors(spider)[1], 1);
      ctx.fillStyle = "#4e293b";
      ctx.fillRect(Math.round(knee.x), Math.round(knee.y), 1, 1);
    }
  }
  ctx.save();
  ctx.translate(Math.round(spider.x), Math.round(spider.y));
  ctx.rotate(spider.angle);
  body(ctx, spider);
  ctx.restore();
}
