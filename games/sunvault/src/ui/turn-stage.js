import { fallStage } from "./turn-fall.js";
import { row, column } from "../model/board.js";
import { el } from "./dom.js";

const accelerate = "cubic-bezier(.333,0,.667,.333)";
const ease = "cubic-bezier(.3,.05,.7,.95)";

export function turnStage(view) {
  const layer = el("div", "turn-layer");
  layer.setAttribute("aria-hidden", "true");
  view.board.append(layer);
  const hidden = new Set(), motions = new Set(), marked = new Set();
  function animate(node, frames, duration, late = 0, easing = ease) {
    if (!node || !duration) return;
    const animation = node.animate(frames, { duration, easing, fill: "both" });
    animation.currentTime = Math.min(late, duration);
    motions.add(animation);
  }
  function clear() {
    for (const motion of motions) motion.cancel();
    motions.clear();
    for (const tile of hidden) tile.classList.remove("turn-hidden");
    for (const tile of marked) tile.classList.remove("turn-match");
    hidden.clear(); marked.clear(); layer.replaceChildren();
  }
  function clone(index, parent = layer, top = row(index) * 12.5, height = 12.5, left = column(index) * 12.5) {
    const cell = el("div", "motion-gem");
    const tile = view.tiles[index];
    for (const child of tile.children) {
      const copy = child.cloneNode(true);
      copy.style.removeProperty("transform");
      cell.append(copy);
    }
    Object.assign(cell.style, { left: left + "%", top: top + "%",
      width: (parent === layer ? 12.5 : 100) + "%", height: height + "%" });
    parent.append(cell);
    hidden.add(tile); tile.classList.add("turn-hidden");
    return cell;
  }
  function paint(cells, damage) { clear(); view.paint(cells, damage); }
  function swap(result, a, b, ms, late, arriving = false) {
    paint(arriving ? result.swapped : result.before, result.initialDamage);
    [b, a].forEach((index, i) => {
      const to = i ? b : a;
      const node = clone(index);
      if (result.portal) animate(node, arriving
        ? [{ transform: "scale(.15)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }]
        : [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.15)", opacity: 0 }], ms, late);
      else animate(node, [{ transform: "translate(0,0)" },
        { transform: "translate(" + (column(to) - column(index)) * 100 + "%,"
          + (row(to) - row(index)) * 100 + "%)" }], ms, late);
    });
  }
  function prepare(wave, ms, late) {
    paint(wave.before, wave.damageBefore ?? wave.beforeDamage);
    const cells = new Set([...wave.cleared, ...wave.made.map(item => item.index),
      ...wave.damaged, ...(wave.groups ?? []).flatMap(group => group.cells)]);
    for (const index of cells) {
      const tile = view.tiles[index];
      tile.classList.add("turn-match"); marked.add(tile);
      animate(tile.querySelector(".gem"), [{ transform: "scale(1)" }, { transform: "scale(1.09)" }], ms, late);
    }
  }
  function impact(wave, ms, late) {
    clear();
    for (const index of wave.cleared) for (const node of view.tiles[index].children) animate(node,
      [{ transform: "scale(1.09)", opacity: 1 }, { transform: "scale(.2)", opacity: 0 }], ms, late, accelerate);
    for (const index of wave.damaged.filter(i => !wave.cleared.includes(i))) animate(
      view.tiles[index].querySelector(".gem"), [{ transform: "translateX(0)" }, { transform: "translateX(2.5%)" },
        { transform: "translateX(-2.5%)" }, { transform: "translateX(0)" }], Math.min(85, ms), late);
  }
  function fall(wave, ms, late) {
    fallStage(wave, ms, late, { paint, layer, clone, animate });
  }
  function land(wave, ms, late) {
    paint(wave.after, wave.damage);
    for (const drop of wave.drops) animate(view.tiles[drop.index].querySelector(".gem"),
      [{ transform: "scale(1.035,.94)" }, { transform: "translateY(-4%) scale(1,1)" },
        { transform: "translateY(0)" }], ms, late);
  }
  function reject(a, b, ms) {
    clear();
    for (const [from, to] of [[a, b], [b, a]]) {
      const dx = column(to) - column(from), dy = row(to) - row(from);
      const length = Math.max(1, Math.hypot(dx, dy));
      const x = dx * 22 / length, y = dy * 22 / length;
      const node = view.tiles[from].querySelector(".gem");
      animate(node, [{ transform: "translate(0,0)" }, { transform: "translate(" + x + "%," + y + "%)", offset: 7 / 17 },
        { transform: "translate(0,0)" }], ms);
    }
    for (const motion of motions) motion.finished.then(() => motion.cancel(), () => {});
  }
  return { clear, paint, swap, prepare, impact, fall, land, reject };
}
