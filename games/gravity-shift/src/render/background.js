import { WIDTH, HEIGHT, CEILING, FLOOR, CAMERA_PLAYER_X } from "../config.js";

const layerSpeeds = [0.15, 0.31, 0.63];
const layerSpacing = [244, 340, 430];

function drawParallaxLayer(draw, layer, x) {
  const { rect, polygon, line } = draw;
  const corridorHeight = FLOOR - CEILING;

  if (layer === 0) {
    rect(x + 30, CEILING + 55, 88, corridorHeight - 110, "#142937");
    rect(x + 51, CEILING + 76, 49, corridorHeight - 152, "#1a3941");
    const lightY = CEILING + 82;
    for (let index = 0; index < 9; index++) {
      const color = index % 3 ? "#294b4d" : "#76b1a078";
      rect(x + 58, lightY + index * 76, 34, 6, color);
    }
  }

  if (layer === 1) {
    polygon([[x, CEILING], [x + 112, CEILING], [x + 370, FLOOR], [x + 258, FLOOR]],
      "#0f2330", "#26424d", 3);
    line(x + 106, CEILING, x + 364, FLOOR, "#284a55", 3);
    line(x + 155, CEILING + 120, x + 305, FLOOR - 120, "#65d5c12a", 3);
  }

  if (layer === 2) {
    rect(x + 140, CEILING, 50, corridorHeight, "#0d1c28");
    rect(x + 145, CEILING + 64, 40, corridorHeight - 128, "#253b44");
    for (let y = CEILING + 75; y < FLOOR - 50; y += 108) {
      rect(x + 148, y, 32, 12, "#10232d");
      rect(x + 152, y, 7, 8, "#63d8c74c");
    }
  }
}

export function drawBackground(context, draw, frame) {
  const { rect, gradient, line, glow } = draw;
  const { cameraX, player, accent, flipProgress, width } = frame;
  rect(0, 0, width, HEIGHT, gradient(0, 0, 0, HEIGHT, [
    [0, "#060f1b"], [0.34, "#112c39"], [0.72, "#0a1c27"], [1, "#050d16"],
  ]));
  const palette = player.level.palette ?? ["#122a38", "#132a32", "#091621"];
  rect(0, CEILING, width, FLOOR - CEILING, gradient(0, CEILING, 0, FLOOR, [
    [0, palette[0]], [0.48, palette[1]], [1, palette[2]],
  ]));

  context.save();
  context.beginPath();
  context.rect(0, CEILING, width, FLOOR - CEILING);
  context.clip();

  for (let layer = 0; layer < layerSpeeds.length; layer++) {
    const spacing = layerSpacing[layer];
    const offset = ((cameraX * layerSpeeds[layer]) % spacing + spacing) % spacing;
    const count = frame.capture ? 7 : Math.ceil(width / spacing) + 3;
    for (let index = -2; index < count; index++) {
      drawParallaxLayer(draw, layer, index * spacing - offset);
    }
  }

  for (let index = 0; index < 30; index++) {
    const x = ((index * 163.743 - cameraX * 0.45) % width + width) % width;
    const y = CEILING + 90 + ((index * 171.3) % 630);
    const size = 2 + (index % 3);
    rect(x, y, size, size, "#9de1ca40");
  }

  const gridStart = Math.floor(cameraX / 100) * 100;
  for (let x = gridStart; x < cameraX + width + 100; x += 100) {
    line(x - cameraX, CEILING, x - cameraX, FLOOR, "#548b9221", 1);
  }
  for (let y = CEILING + 100; y < FLOOR; y += 100) {
    line(0, y, width, y, "#548b9221", 1);
  }

  glow(CAMERA_PLAYER_X, player.y, 360, accent, 0.08 + flipProgress * 0.08);
  context.restore();
}
