import { createCanvasLoop } from "./canvas-loop.js";
import { isEvening } from "./light.js";

const random = Math.random;
const LAKE = { portrait: [0.41, 0.468], landscape: [0.455, 0.54] };

// Quiet life behind the menus: glints on the lake, drifting petals, distant birds, fireflies at night.
export function createSky(settings) {
  const canvas = document.getElementById("sky");
  const world = document.querySelector(".scene-world");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  const scatter = count => Array.from({ length: count }, () => ({ x: random(), y: random(), phase: random() * 6,
    rate: 0.6 + random() * 1.4, size: 3 + random() * 3 }));
  const glints = scatter(34), drifts = scatter(7), flies = scatter(20);
  let flock = { x: -0.2, y: 0.24 };

  function drawGlints(context, time, box) {
    const [top, bottom] = LAKE[innerHeight > innerWidth ? "portrait" : "landscape"];
    context.fillStyle = isEvening() ? "#ffe2a0" : "#ffffff";
    for (const glint of glints) {
      const shine = Math.sin(time * glint.rate + glint.phase);
      if (shine < 0.1) continue;
      const depth = glint.y, width = (4 + depth * 9) * shine;
      context.globalAlpha = shine * 0.6;
      context.beginPath();
      context.ellipse(box.left + (glint.x + Math.sin(time * 0.2 + glint.phase) * 0.008) * box.width,
        box.top + (top + (bottom - top) * depth) * box.height, width, 0.8 + depth * 0.7, 0, 0, 7);
      context.fill();
    }
  }

  function drawPetals(context, seconds, time, width, height) {
    context.fillStyle = "#f58fae";
    for (const drift of drifts) {
      drift.y = drift.y > 1.05 ? -0.05 : drift.y + seconds * 0.035;
      const x = ((drift.x + time * 0.006) % 1.1) * width + Math.sin(time * 0.8 + drift.phase) * 22;
      context.globalAlpha = 0.75;
      context.beginPath();
      const thin = drift.size * (0.35 + 0.5 * Math.abs(Math.sin(time + drift.phase)));
      context.ellipse(x, drift.y * height, drift.size, thin, time * 0.6 + drift.phase, 0, 7);
      context.fill();
    }
  }

  function drawBirds(context, seconds, time, width, height) {
    flock.x += seconds * 0.028;
    if (flock.x > 2.2) flock = { x: -0.2, y: 0.2 + random() * 0.1 };
    context.strokeStyle = "#35525a";
    context.lineWidth = 1.6;
    context.globalAlpha = 0.65;
    for (const [dx, dy, size] of [[0, 0, 7], [-20, 9, 6], [-34, -3, 5.4]]) {
      const x = flock.x * width + dx, y = flock.y * height + dy + Math.sin(time + dx) * 3;
      const lift = Math.sin(time * 6 + dx) * size * 0.6;
      context.beginPath();
      context.moveTo(x - size, y - lift);
      context.quadraticCurveTo(x - size * 0.4, y - size * 0.3, x, y);
      context.quadraticCurveTo(x + size * 0.4, y - size * 0.3, x + size, y - lift);
      context.stroke();
    }
  }

  function drawFireflies(context, time, width, height) {
    for (const fly of flies) {
      const x = (fly.x + Math.sin(time * 0.17 * fly.rate + fly.phase) * 0.07) * width;
      const y = (0.48 + fly.y * 0.45 + Math.cos(time * 0.23 * fly.rate + fly.phase) * 0.03) * height;
      const glow = Math.max(0, Math.sin(time * fly.rate + fly.phase));
      for (const [size, alpha] of [[8, 0.16], [4, 0.35], [1.7, 1]]) {
        context.globalAlpha = glow * alpha;
        context.fillStyle = "#fff0a0";
        context.beginPath();
        context.arc(x, y, size, 0, 7);
        context.fill();
      }
    }
  }

  const loop = createCanvasLoop(canvas, (context, seconds, time, width, height) => {
    if (!visible || settings.reducedMotion || calm.matches) return false;
    drawGlints(context, time, world.getBoundingClientRect());
    if (isEvening()) drawFireflies(context, time, width, height);
    else {
      drawPetals(context, seconds, time, width, height);
      drawBirds(context, seconds, time, width, height);
    }
    context.globalAlpha = 1;
    return true;
  });
  document.addEventListener("visibilitychange", () => { if (visible) loop.start(); });
  return { show(value) { visible = value; if (value) loop.start(); } };
}
