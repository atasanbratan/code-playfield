import { column, row } from "../model/board.js";
import { el, image } from "./dom.js";

const runeColor = { F: "#ff7259", W: "#6ce6ff", L: "#9add83", M: "#d6b7ff", S: "#ffe08a" };
const svg = tag => document.createElementNS("http://www.w3.org/2000/svg", tag);

export function turnFeedback(view, controls, settings) {
  const moving = new Set();
  let hintOverlay;
  let eclipseTimer;
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = time => time * (settings.fast ? .65 : 1);

  function clearHint() { hintOverlay?.remove(); hintOverlay = null; }
  function field() {
    const overlay = svg("svg");
    overlay.setAttribute("viewBox", "0 0 8 8");
    overlay.setAttribute("class", "rune-field");
    overlay.setAttribute("aria-hidden", "true");
    view.board.append(overlay);
    return overlay;
  }
  function animate(node, frames, options) {
    const animation = node.animate(frames, options);
    moving.add(animation);
    const clean = () => { moving.delete(animation); node.remove(); };
    animation.finished.then(clean, clean);
  }
  function hint(pair) {
    clearHint();
    const overlay = field();
    const line = svg("line");
    for (const [name, value] of Object.entries({ x1: column(pair[0]) + .5, y1: row(pair[0]) + .5,
      x2: column(pair[1]) + .5, y2: row(pair[1]) + .5 })) line.setAttribute(name, value);
    line.setAttribute("class", "hint-link");
    overlay.append(line);
    hintOverlay = overlay;
  }
  function footprint(result, wave) {
    if (wave.depth !== 1) return;
    const actual = new Set([...wave.cleared, ...wave.damaged, ...wave.made.map(item => item.index)]);
    const targets = [...new Set([...(result.magicTargets || []), ...(result.fusionTargets || []),
      ...(result.eclipseTargets || [])])].filter(index => actual.has(index));
    if (!targets.length) return;
    const overlay = field();
    overlay.style.color = runeColor[result.rune] || "#ffe3a1";
    for (const i of targets) {
      const rect = svg("rect");
      for (const [key, value] of Object.entries({ x: column(i) + .08, y: row(i) + .08,
        width: .84, height: .84, rx: .12 })) rect.setAttribute(key, value);
      rect.setAttribute("class", "spell-target");
      overlay.append(rect);
    }
    animate(overlay, [{ opacity: 0 }, { opacity: .86, offset: .33 }, { opacity: 0 }],
      { duration: duration(motion() ? 420 : 190), easing: "ease-out", fill: "both" });
  }
  function fly(result, wave) {
    if (!motion() || wave.depth > 5 || !wave.cleared.length) return;
    const target = wave.depth === 1
      ? controls.runeNodes.find(node => node.classList.contains("active")) : controls.goal;
    if (!target) return;
    const from = view.tiles[wave.cleared[Math.floor(wave.cleared.length / 2)]].getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const spark = image("fx/spark", "", "rune-flight");
    const x = from.x + from.width / 2, y = from.y + from.height / 2;
    spark.style.left = x + "px"; spark.style.top = y + "px";
    document.body.append(spark);
    const dx = to.x + to.width / 2 - x, dy = to.y + to.height / 2 - y;
    animate(spark, [{ transform: "translate(-50%,-50%) scale(.7)", opacity: .9 },
      { transform: "translate(" + dx * .5 + "px," + (dy * .5 - from.width * .8) + "px) scale(.95)", offset: .5 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.25)", opacity: 0 }],
    { duration: duration(315), easing: "ease-in-out" });
  }
  function eclipse() {
    clearTimeout(eclipseTimer);
    document.body.classList.add("eclipse-pop");
    eclipseTimer = setTimeout(() => document.body.classList.remove("eclipse-pop"), 1050);
  }
  function stop() {
    clearHint();
    clearTimeout(eclipseTimer);
    document.body.classList.remove("eclipse-pop");
    for (const animation of moving) animation.cancel();
    moving.clear();
  }
  return { hint, clearHint, footprint, fly, eclipse, stop };
}
