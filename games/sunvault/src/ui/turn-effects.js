import { row, column } from "../model/board.js";
import { el, image } from "./dom.js";
import { shatter } from "./shatter.js";

export function turnEffects(view, scale) {
  const layer = el("div", "match-effects");
  layer.setAttribute("aria-hidden", "true");
  view.board.append(layer);
  const shards = shatter(view.board), sparks = new Map();
  function burst(index, special = false, delay = 0, replace = false) {
    if (sparks.has(index) && !replace) return;
    sparks.get(index)?.cancel();
    const effect = image("fx/spark", "", "match-burst");
    effect.style.left = column(index) * 12.5 + "%";
    effect.style.top = row(index) * 12.5 + "%";
    effect.classList.toggle("rune-burst", special);
    layer.append(effect);
    const anim = effect.animate([
      { transform: "scale(.45)", opacity: .15 },
      { transform: "scale(1)", opacity: special ? .78 : .55, offset: .23 },
      { transform: "scale(1.42)", opacity: 0 }
    ], { delay, duration: 400 * scale(), easing: "ease-out", fill: "both" });
    sparks.set(index, anim);
    const clean = () => { effect.remove(); if (sparks.get(index) === anim) sparks.delete(index); };
    anim.finished.then(clean, clean);
  }
  function portal(board, duration) {
    const [a, b] = board.map((value, i) => value === "P" ? i : -1).filter(i => i >= 0);
    if (a === undefined || b === undefined) return;
    const link = el("div", "portal-link");
    const dx = column(b) - column(a), dy = row(b) - row(a);
    Object.assign(link.style, { left: (column(a) + .5) * 12.5 + "%",
      top: (row(a) + .5) * 12.5 + "%", width: Math.hypot(dx, dy) * 12.5 + "%",
      transform: "rotate(" + Math.atan2(dy, dx) + "rad)" });
    layer.append(link);
    const motion = link.animate([{ opacity: 0 }, { opacity: .93, offset: .4 }, { opacity: 0 }],
      { duration, easing: "ease-in-out" });
    motion.finished.then(() => link.remove(), () => link.remove());
  }
  function impact(wave) {
    for (const i of wave.cleared) {
      shards.add(i, wave.before[i]);
      burst(i, false, 0, true);
    }
    for (const i of wave.damaged.filter(i => !wave.cleared.includes(i))) burst(i);
    for (const item of wave.made) burst(item.index, true);
  }
  function stop() {
    for (const item of sparks.values()) item.cancel();
    sparks.clear(); layer.replaceChildren(); shards.stop();
  }
  function victory(board) {
    const start = 260;
    for (const [index, value] of board.entries()) {
      const delay = start + row(index) * 78 + column(index) * 12;
      shards.add(index, value, delay, true);
      burst(index, true, delay, true);
      for (const child of view.tiles[index].children) child.animate([
        { opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.82)" }
      ], { delay, duration: 260, fill: "forwards", easing: "ease-in-out" });
    }
    return start + 7 * 78 + 7 * 12 + 1280 + 100;
  }
  return { impact, portal, stop, victory };
}
