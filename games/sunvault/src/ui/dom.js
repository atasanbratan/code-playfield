export const app = document.getElementById("app");
export const modal = document.getElementById("overlay");
export function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
export function button(label, action, style = "") {
  const node = el("button", style, label);
  node.type = "button";
  node.onclick = () => action();
  return node;
}
export function image(path, alt = "", style = "") {
  const node = el("img", style);
  node.src = "./assets/" + path + ".webp";
  node.alt = alt;
  node.draggable = false;
  return node;
}
export function screen(name, ...nodes) {
  app.className = name;
  app.replaceChildren(...nodes);
  app.querySelector("h1")?.focus({ preventScroll: true });
}
export function title(text, detail) {
  const head = el("header", "title");
  const h = el("h1", "", text);
  h.tabIndex = -1;
  head.append(el("div", "kicker", "THE ECLIPSE CHAMBER"), h, el("p", "", detail));
  return head;
}
export function row(...nodes) {
  const box = el("div", "row");
  box.append(...nodes);
  return box;
}
export function notify(text) {
  const node = document.getElementById("notice");
  node.textContent = text;
  node.hidden = false;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => { node.hidden = true; }, 3000);
}
export function fullButton() {
  const control = button(document.fullscreenElement ? "Exit full screen" : "Full screen", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch { notify("Fullscreen unavailable on this browser"); }
  }, "fullscreen");
  control.hidden = !document.fullscreenEnabled;
  return control;
}
document.addEventListener("fullscreenchange", () => {
  for (const control of document.querySelectorAll(".fullscreen")) {
    control.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  }
});
