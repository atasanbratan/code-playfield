import { row, column } from "../model/board.js";
import { el } from "./dom.js";

const accelerate = "cubic-bezier(.333,0,.667,.333)";

export function fallStage(wave, ms, late, { paint, layer, clone, animate }) {
  paint(wave.after, wave.damage);
  const segments = new Map();
  for (const drop of wave.drops) {
    const top = drop.segmentTop ?? column(drop.index);
    const bottom = drop.segmentBottom ?? (56 + column(drop.index));
    const length = row(bottom) - row(top) + 1;
    if (!segments.has(top)) {
      const clip = el("div", "motion-segment");
      Object.assign(clip.style, { left: column(top) * 12.5 + "%", top: row(top) * 12.5 + "%",
        height: length * 12.5 + "%" });
      layer.append(clip);
      segments.set(top, clip);
    }
    const node = clone(drop.index, segments.get(top), (row(drop.index) - row(top)) * 100 / length, 100 / length, 0);
    animate(node, [{ transform: "translateY(-" + drop.rows * 100 + "%)" },
      { transform: "translateY(0)" }], ms, late, accelerate);
  }
}
