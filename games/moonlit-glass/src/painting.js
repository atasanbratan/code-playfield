import { element, image } from "./dom.js";
import { artwork, piece } from "./levels.js";

export function painting(level, complete = false) {
  const space = element("div", "art-space");
  const board = element("div", "painting");
  const alt = complete ? level.title + ", restored stained glass" :
    level.title + ", stained glass with a missing " + level.answer;
  board.append(image(artwork(level, complete), alt, "window"));
  space.append(board);
  return { space, board };
}

function position(level, node) {
  node.style.left = (level.x / 627 * 100) + "%";
  node.style.top = (level.y / 627 * 100) + "%";
  node.style.width = (260 / 627 * 100) + "%";
  node.style.height = (200 / 627 * 100) + "%";
}

const outlines = {
  circle: '<circle cx="130" cy="100" r="88"/>',
  diamond: '<polygon points="10,100 130,22 250,100 130,178"/>',
  triangle: '<polygon points="130,12 240,188 20,188"/>',
  hexagon: '<polygon points="13,100 70,12 190,12 247,100 190,188 70,188"/>',
  square: '<rect x="46" y="16" width="168" height="168"/>'
};

export function trace(board, level) {
  board.querySelector(".trace")?.remove();
  const outline = element("div", "trace");
  outline.setAttribute("aria-hidden", "true");
  outline.innerHTML = '<svg viewBox="0 0 260 200">' + outlines[level.answer] + '</svg>';
  position(level, outline);
  board.append(outline);
  setTimeout(() => outline.remove(), 950);
}

export function place(board, level, origin, immediate, done) {
  const fragment = image(piece(level, level.answer), "", "fragment");
  position(level, fragment);
  board.append(fragment);
  if (immediate || !fragment.animate) { done(); return () => {}; }
  const from = origin.getBoundingClientRect();
  const to = fragment.getBoundingClientRect();
  const animation = fragment.animate([
    { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})`,
      opacity: 0.85 },
    { transform: "translate(0, 0) scale(1)", opacity: 1 }
  ], { duration: 350, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards" });
  animation.onfinish = done;
  return () => { animation.onfinish = null; animation.cancel(); };
}
