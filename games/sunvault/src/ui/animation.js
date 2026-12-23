import { row, column } from "../model/board.js";
import { cue } from "./audio.js";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export function animator(view, settings, finished) {
  let generation = 0;
  let running = false;
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = n => motion() ? n * (settings.fast ? .53 : 1) : 0;
  function stop() {
    generation++;
    running = false;
    for (const tile of view.tiles) {
      tile.classList.remove("clearing", "falling", "damaged", "new-special");
      for (const animation of tile.getAnimations({ subtree: true })) animation.cancel();
    }
  }
  function moveGem(a, b, ms) {
    const gem = view.tiles[a].querySelector(".gem");
    if (gem && ms) {
      const box = view.tiles[a].getBoundingClientRect();
      gem.animate([{ transform: "translate(0,0)" },
        { transform: `translate(${(column(b) - column(a)) * box.width}px,${(row(b) - row(a)) * box.height}px)` }],
      { duration: ms, easing: "ease-out", fill: "forwards" });
    }
  }
  async function rejected(a, b) {
    const id = ++generation;
    running = true;
    const ms = duration(130);
    moveGem(a, b, ms);
    moveGem(b, a, ms);
    await wait(ms);
    if (id !== generation) return;
    stop();
    finished();
  }
  async function play(result, a, b, initialDamage) {
    const id = ++generation;
    running = true;
    const ms = duration(140);
    moveGem(a, b, ms);
    moveGem(b, a, ms);
    await wait(ms);
    if (id !== generation) return;
    view.paint(result.swapped, initialDamage);
    if (result.portal) cue(settings, "portal");
    await wait(duration(60));
    for (const wave of result.waves) {
      if (id !== generation) return;
      for (const i of wave.cleared) view.tiles[i].classList.add("clearing");
      for (const i of wave.damaged) view.tiles[i].classList.add("damaged");
      cue(settings, "match", wave.depth);
      await wait(duration(wave.depth > 4 ? 95 : 165));
      if (id !== generation) return;
      view.paint(wave.after, wave.damage);
      view.tiles.forEach(tile => tile.classList.remove("clearing", "damaged"));
      if (motion()) {
        for (const drop of wave.drops) {
          const gem = view.tiles[drop.index].querySelector(".gem");
          if (gem) gem.animate([{ transform: `translateY(-${drop.rows * 100}%)`, opacity: .35 },
            { transform: "translateY(0)", opacity: 1 }], { duration: duration(195), easing: "ease-out" });
        }
      }
      for (const item of wave.made) view.tiles[item.index].classList.add("new-special");
      await wait(duration(wave.depth > 4 ? 120 : 205));
    }
    if (id !== generation) return;
    stop();
    finished(result);
  }
  return { play, rejected, stop, busy: () => running };
}
