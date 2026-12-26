const NS = "http://www.w3.org/2000/svg";

function shape(tag, attributes) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

// A string of small lamps from tree to tree, drawn in code.
export function lanterns() {
  const svg = shape("svg", { viewBox: "0 0 1000 150", class: "decoration lanterns", "aria-hidden": "true" });
  const drop = 190, lamps = 15;
  const halo = shape("radialGradient", { id: "lamp-halo" });
  halo.append(shape("stop", { offset: "0", "stop-color": "#ffe9a6" }),
    shape("stop", { offset: ".35", "stop-color": "#ffc861", "stop-opacity": ".55" }),
    shape("stop", { offset: "1", "stop-color": "#ffb43c", "stop-opacity": "0" }));
  svg.append(halo);
  svg.append(shape("path", { d: `M0 4 Q500 ${4 + drop} 1000 4`, class: "lantern-wire" }));
  for (let i = 1; i < lamps; i++) {
    const t = i / lamps, x = 1000 * t, y = 4 + 2 * t * (1 - t) * drop;
    const lamp = shape("g", { class: "lamp", style: "--index:" + i });
    lamp.append(shape("circle", { cx: x, cy: y + 13, r: 44, class: "lamp-glow", fill: "url(#lamp-halo)" }),
      shape("ellipse", { cx: x, cy: y + 13, rx: 7, ry: 9, class: "lamp-bulb" }),
      shape("rect", { x: x - 3.5, y, width: 7, height: 6, rx: 1.5, class: "lamp-cap" }));
    svg.append(lamp);
  }
  return svg;
}
