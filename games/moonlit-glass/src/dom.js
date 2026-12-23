export const app = document.getElementById("app");
export function element(tag, className = "", content = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}
export function button(label, onClick, className = "") {
  const control = element("button", className, label);
  control.type = "button";
  control.addEventListener("click", () => onClick());
  return control;
}
export function image(src, alt = "", className = "") {
  const img = element("img", className);
  img.src = src;
  img.alt = alt;
  img.draggable = false;
  return img;
}
export function header(title, detail) {
  const heading = element("header", "heading");
  const decoration = element("div", "ornament", "\u2726");
  decoration.setAttribute("aria-hidden", "true");
  const h = element("h1", "", title);
  h.tabIndex = -1;
  heading.append(decoration, h, element("p", "subtitle", detail));
  return heading;
}
export function frame(view, ...nodes) {
  app.className = view;
  app.replaceChildren(...nodes);
  app.querySelector("h1")?.focus({ preventScroll: true });
}
export function notice(message) {
  const node = document.getElementById("notice");
  node.hidden = false;
  node.textContent = message;
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => { node.hidden = true; }, 3500);
}
export const reduced = settings =>
  settings.reduced || matchMedia("(prefers-reduced-motion: reduce)").matches;
