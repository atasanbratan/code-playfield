import { row } from "../model/board.js";

export function installSwipes(view, swap, select, prepare, settings) {
  let start = null;
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function release() {
    if (!start) return;
    start.gem?.style.removeProperty("transform");
    start.tile.classList.remove("dragging");
    start = null;
  }

  view.board.addEventListener("pointerdown", event => {
    if (start) { release(); return; }
    const tile = event.target.closest(".tile");
    if (!tile || event.button !== 0 || !event.isPrimary || !prepare()) return;
    const pitch = tile.getBoundingClientRect().width;
    start = { i: +tile.dataset.cell, x: event.clientX, y: event.clientY, pitch,
      pointer: event.pointerId, tile, gem: tile.querySelector(".gem") };
    tile.setPointerCapture(event.pointerId);
  });

  view.board.addEventListener("pointermove", event => {
    if (!start || start.pointer !== event.pointerId || !start.gem || !motion()) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    const bound = value => Math.sign(value) * Math.min(Math.abs(value), start.pitch * .18);
    const [x, y] = Math.abs(dx) > Math.abs(dy) ? [bound(dx), 0] : [0, bound(dy)];
    start.tile.classList.add("dragging");
    start.gem.style.transform = "translate(" + x + "px," + y + "px) scale(1.04)";
  });

  view.board.addEventListener("pointerup", event => {
    if (!start || start.pointer !== event.pointerId) return;
    const { i, x, y, pitch } = start;
    const dx = event.clientX - x, dy = event.clientY - y;
    release();
    if (Math.max(Math.abs(dx), Math.abs(dy)) > pitch * .24) {
      const delta = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 8;
      const end = i + delta;
      if (end >= 0 && end < 64 && (Math.abs(delta) === 8 || row(end) === row(i))) swap(i, end);
    } else select(i);
  });

  view.board.addEventListener("pointercancel", event => {
    if (start?.pointer === event.pointerId) release();
  });
  view.board.addEventListener("lostpointercapture", event => {
    if (start?.pointer === event.pointerId) release();
  });
  view.board.addEventListener("click", event => {
    // Pointer taps are handled above; keyboard and assistive clicks still work.
    if (event.detail > 0) { event.stopImmediatePropagation(); event.preventDefault(); }
  }, true);
}
