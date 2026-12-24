import { column, row } from "../model/board.js";
import { cue } from "./audio.js";
import { el, image } from "./dom.js";
import { shatter } from "./shatter.js";
export function animator(view, settings) {
  const layer = el("div", "match-effects");
  layer.setAttribute("aria-hidden", "true");
  view.board.append(layer);
  const shards = shatter(view.board), timers = new Set(), sparks = new Map();
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = n => n * (settings.fast ? .65 : 1);
  function later(fn, ms) {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms);
    timers.add(timer);
  }
  function stop() {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    for (const item of sparks.values()) item.cancel();
    sparks.clear();
    layer.replaceChildren();
    shards.stop();
    for (const tile of view.tiles) {
      for (const animation of tile.getAnimations({ subtree: true })) animation.cancel();
    }
  }
  function burst(index, delay, special = false, replace = false) {
    if (sparks.has(index) && !replace) return;
    sparks.get(index)?.cancel();
    const effect = image("fx/spark", "", "match-burst");
    effect.style.left = column(index) * 12.5 + "%";
    effect.style.top = row(index) * 12.5 + "%";
    effect.classList.toggle("rune-burst", special);
    layer.append(effect);
    const anim = effect.animate([
      { transform: "scale(.55)", opacity: 0 },
      { transform: "scale(1)", opacity: special ? .72 : .46, offset: .32 },
      { transform: "scale(1.4)", opacity: 0 }
    ], { delay, duration: duration(480), easing: "ease-in-out", fill: "both" });
    sparks.set(index, anim);
    const clean = () => { effect.remove(); if (sparks.get(index) === anim) sparks.delete(index); };
    anim.finished.then(clean, clean);
  }
  function gemMotion(index, frames, ms, delay = 0) {
    const gem = view.tiles[index].querySelector(".gem");
    if (!gem || !motion()) return;
    for (const playing of gem.getAnimations()) playing.cancel();
    gem.animate(frames, { delay, duration: duration(ms), easing: "cubic-bezier(.2,.7,.23,1)", fill: "backwards" });
  }
  function rejected(a, b) {
    for (const i of [a, b]) gemMotion(i, [
      { transform: "translateX(0)" }, { transform: "translateX(7%)" },
      { transform: "translateX(-5%)" }, { transform: "translateX(0)" }
    ], 210);
  }
  function play(result, a, b) {
    // The settled board is already authoritative. Only the images animate.
    if (result.portal) cue(settings, "portal");
    const waves = result.waves;
    cue(settings, "match", 1);
    if (waves.length > 1) later(() => cue(settings, "match", Math.min(waves.length, 8)), duration(160));
    if (!motion()) return 0;
    const effects = new Map(), travel = new Map();
    for (const wave of waves) {
      const delay = duration(Math.min(160, (wave.depth - 1) * 80));
      for (const index of wave.cleared) {
        if (!effects.get(index)?.value) effects.set(index, { delay, value: wave.before[index], special: false });
      }
      for (const index of wave.damaged) if (!effects.has(index)) effects.set(index, { delay, special: false });
      for (const item of wave.made) effects.set(item.index, { ...effects.get(item.index), delay, special: true });
      for (const drop of wave.drops) travel.set(drop.index, Math.max(travel.get(drop.index) || 0, drop.rows));
    }
    for (const [i, fx] of effects) {
      if (fx.value) shards.add(i, fx.value, fx.delay);
      burst(i, fx.delay, fx.special);
    }
    for (const [i, rows] of travel) gemMotion(i, [
      { transform: "translateY(-" + Math.min(34, 10 + rows * 7) + "%) scale(.93)", opacity: .86 },
      { transform: "translateY(0) scale(1)", opacity: 1 }
    ], 310 + Math.min(rows * 25, 110), duration(row(i) * 5));
    for (const i of [a, b]) if (!travel.has(i)) gemMotion(i, [
      { transform: "scale(.94)" }, { transform: "scale(1.04)", offset: .45 }, { transform: "scale(1)" }
    ], 275);
    return 1020;
  }
  function victory(board) {
    if (!motion()) return 0;
    const start = 260;
    for (const [index, value] of board.entries()) {
      const delay = start + row(index) * 78 + column(index) * 12;
      shards.add(index, value, delay, true);
      burst(index, delay, true, true);
      for (const child of view.tiles[index].children) child.animate([
        { opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.82)" }
      ], { delay, duration: 260, fill: "forwards", easing: "ease-in-out" });
    }
    return start + 7 * 78 + 7 * 12 + 1280 + 100;
  }
  return { play, rejected, stop, victory };
}
