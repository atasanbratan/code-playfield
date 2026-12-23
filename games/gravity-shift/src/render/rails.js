import { WIDTH, CEILING, FLOOR, DOWN, UP } from "../config.js";

export function drawRails(draw, { cameraX, direction, accent, width }) {
  const { rect, gradient, polygon } = draw;

  for (const rail of [CEILING, FLOOR]) {
    const side = rail === CEILING ? UP : DOWN;
    const y = side === DOWN ? FLOOR : CEILING - 110;
    const metal = gradient(0, y, 0, y + 110, [
      [0, "#253b47"], [0.18, "#0d1b25"], [0.82, "#152531"], [1, "#334a54"],
    ]);
    rect(0, y, width, 110, metal);

    const offset = ((cameraX % 180) + 180) % 180;
    for (let index = -1; index < Math.ceil(width / 180) + 2; index++) {
      const x = index * 180 - offset;
      polygon([
        [x, y + 16], [x + 148, y + 16], [x + 168, y + 34],
        [x + 155, y + 95], [x + 5, y + 95], [x - 10, y + 76],
      ], "#18313b", "#395663", 2);
      rect(x + 14, y + 46, 108, 10, "#0c1b24");

      for (let light = 0; light < 3; light++) {
        rect(x + 20 + 13 * light, y + 69, 8, 5, "#79a2a055");
      }
    }

    rect(0, rail + (side === DOWN ? 0 : -12), width, 12, "#06131e");
    rect(0, rail + (side === DOWN ? -2 : 0), width, 5,
      direction === side ? accent : "#47636f");
    rect(0, rail + (side === DOWN ? 8 : -13), width, 4, "#7e99a457");
  }
}
