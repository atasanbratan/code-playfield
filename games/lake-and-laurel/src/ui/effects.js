import { artUrl } from "../model/catalog.js";
import { image } from "./dom.js";
import { createCanvasLoop } from "./canvas-loop.js";
import { butterfly, drawParticle, falling, heart, petal, spark, step } from "./particles.js";

const LIMIT = 220;

// Celebration in front of the game. It never receives input or delays a move.
export function createEffects(settings) {
  const canvas = document.getElementById("effects");
  const wings = image(artUrl("garden-butterfly"));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let items = [];
  const loop = createCanvasLoop(canvas, (context, seconds, _time, width) => {
    items = items.filter(item => step(item, seconds) && item.x > -90 && item.x < width + 90);
    for (const item of items) drawParticle(context, item, wings);
    return items.length > 0;
  });

  function add(count, create) {
    if (settings.reducedMotion || calm.matches || document.hidden) return;
    for (let i = 0; i < count && items.length < LIMIT; i++) items.push(create(i));
    loop.start();
  }

  return {
    burst(x, y, count = 10) {
      add(count, () => petal(x, y));
      add(Math.ceil(count / 2), () => spark(x, y));
    },
    petalRain: (count = 46) => add(count, () => falling(window.innerWidth, Math.random() * 1.6)),
    butterflies: (count = 5) => add(count, i => butterfly(window.innerWidth, window.innerHeight, i * 0.22)),
    hearts: (x, y) => add(5, () => heart(x, y)),
  };
}
