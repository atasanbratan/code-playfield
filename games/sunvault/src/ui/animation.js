import { column, row } from "../model/board.js";
import { cue } from "./audio.js";
import { el, image } from "./dom.js";
import { shatter } from "./shatter.js";
export function animator(view, settings) {
  const layer = el("div", "match-effects");
  layer.setAttribute("aria-hidden", "true");
  view.board.append(layer);
  const shards = shatter(view.board);
  const timers = new Set();
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = n => n * (settings.fast ? .53 : 1);

  function later(fn, ms) {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms);
    timers.add(timer);
  }

  function stop() {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    layer.replaceChildren();
    shards.stop();
    for (const tile of view.tiles) {
      for (const animation of tile.getAnimations({ subtree: true })) animation.cancel();
    }
  }

  function burst(index, delay, special = false) {
    const effect = image("fx/spark", "", "match-burst");
    effect.style.left = column(index) * 12.5 + "%";
    effect.style.top = row(index) * 12.5 + "%";
    effect.classList.toggle("rune-burst", special);
    layer.append(effect);
    const anim = effect.animate([
      { transform: "scale(.45)", opacity: 0 },
      { transform: "scale(1.12)", opacity: .95, offset: .27 },
      { transform: "scale(1.7)", opacity: 0 }
    ], { delay, duration: duration(330), easing: "ease-out", fill: "both" });
    anim.finished.then(() => effect.remove(), () => effect.remove());
  }

  function gemMotion(index, frames, ms) {
    const gem = view.tiles[index].querySelector(".gem");
    if (!gem || !motion()) return;
    for (const playing of gem.getAnimations()) playing.cancel();
    gem.animate(frames, { duration: duration(ms), easing: "ease-out" });
  }

  function rejected(a, b) {
    for (const i of [a, b]) gemMotion(i, [
      { transform: "translateX(0)" }, { transform: "translateX(9%)" },
      { transform: "translateX(-7%)" }, { transform: "translateX(0)" }
    ], 160);
  }

  function play(result, a, b) {
    // The board has already been painted from the final, settled game state.
    // Every effect is cosmetic, never a delayed repaint of an older board.
    if (result.portal) cue(settings, "portal");
    const waves = result.waves;
    cue(settings, "match", 1);
    if (waves.length > 1) later(() => cue(settings, "match", Math.min(waves.length, 8)), duration(110));
    if (!motion()) return 0;
    const cells = new Map();
    for (const wave of waves) {
      const delay = duration(Math.min(120, (wave.depth - 1) * 65));
      for (const index of [...wave.cleared, ...wave.damaged]) cells.set(index, { delay, special: false });
      for (const index of wave.cleared) shards.add(index, wave.before[index], delay);
      for (const item of wave.made) cells.set(item.index, { delay, special: true });
    }
    for (const [index, effect] of cells) burst(index, effect.delay, effect.special);
    const drops = new Set(waves.at(-1)?.drops.map(drop => drop.index) ?? []);
    for (const i of drops) gemMotion(i, [
      { transform: "translateY(-18%) scale(.9)", opacity: .84 },
      { transform: "translateY(0) scale(1)", opacity: 1 }
    ], 210);
    for (const i of [a, b]) if (!drops.has(i)) gemMotion(i, [
      { transform: "scale(.9)" }, { transform: "scale(1.08)", offset: .45 }, { transform: "scale(1)" }
    ], 170);
    return duration(450);
  }

  function victory(board) {
    if (!motion()) return 0;
    const start = 160;
    for (const [index, value] of board.entries()) {
      const delay = start + row(index) * 55 + column(index) * 8;
      shards.add(index, value, delay, true);
      burst(index, delay, true);
      for (const child of view.tiles[index].children) child.animate([
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(.78)" }
      ], { delay, duration: 130, fill: "forwards", easing: "ease-in" });
    }
    return start + 7 * 55 + 7 * 8 + 950 + 90;
  }

  return { play, rejected, stop, victory };
}
