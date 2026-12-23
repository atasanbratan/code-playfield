import { needleVertices } from "../physics/needles.js";

export function drawNeedles(draw, { player, cameraX, width, time }) {
  const { polygon, gradient, line, glow } = draw;
  for (const needle of player.level.needles ?? []) {
    if (needle.x + needle.width < cameraX - 100 || needle.x > cameraX + width + 100) continue;

    const [left, right, tip] = needleVertices(needle);
    const x = left.x - cameraX;
    const base = left.y;
    const mid = tip.x - cameraX;
    glow(mid, tip.y, 85, "#f29671", 0.13);
    polygon([[x, base], [right.x - cameraX, base], [mid, tip.y]],
      gradient(x, base, mid, tip.y, [[0, "#392c4d"], [0.55, "#a575b4"], [1, "#ffb785"]]),
      "#ffc794", 2.5);
    polygon([[x, base], [mid, base], [mid, tip.y]], "#3a5269aa");
    line(mid, tip.y, mid, base, "#e7cafb", 2.1);

    const pulse = 0.5 + 0.5 * Math.sin(time * 6 + needle.id);
    glow(mid, tip.y, 30, "#ffb97d", 0.12 + pulse * 0.25);
  }
}
