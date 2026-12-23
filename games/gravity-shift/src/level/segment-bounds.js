import { CEILING, FLOOR } from "../config.js";

function railExtent(side, top, bottom) {
  return side === "top" ? bottom - CEILING : FLOOR - top;
}

// Conservative bounds enclose every animated pose of a mixed section.
export function segmentBounds(segment) {
  const bounds = [];
  for (const obstacle of segment.obstacles) {
    const extent = obstacle.height + (obstacle.motion?.amplitude ?? 0);
    bounds.push({ left: obstacle.x, right: obstacle.x + obstacle.width, extent,
      correctSide: obstacle.side === segment.side });
  }
  for (const needle of segment.needles) {
    bounds.push({ left: needle.x, right: needle.x + needle.width, extent: needle.height,
      correctSide: needle.side === segment.side });
  }
  for (const cutter of segment.cutters) {
    const reach = cutter.radius + cutter.bladeWidth;
    bounds.push({
      left: cutter.x - reach,
      right: cutter.x + reach,
      extent: railExtent(segment.side, cutter.y - reach, cutter.y + reach),
      correctSide: segment.side === "top" ? cutter.y < (FLOOR + CEILING) / 2
        : cutter.y > (FLOOR + CEILING) / 2,
    });
  }
  for (const platform of segment.platforms) {
    bounds.push({
      left: platform.x,
      right: platform.x + platform.width,
      extent: railExtent(segment.side, platform.y, platform.y + platform.height),
      correctSide: segment.side === "top" ? platform.y < (FLOOR + CEILING) / 2
        : platform.y > (FLOOR + CEILING) / 2,
    });
  }
  return bounds;
}
