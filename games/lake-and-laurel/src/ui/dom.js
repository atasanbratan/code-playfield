export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function button(label, action, kind = "") {
  const node = el("button", kind, label);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

export function image(src, alt = "", className = "") {
  const node = el("img", className);
  node.src = src;
  node.alt = alt;
  node.draggable = false;
  return node;
}

export function title(text, left, right) {
  const header = el("header", "view-header");
  const top = el("div", "top-actions");
  top.append(left || el("span"), right || el("span"));
  header.append(top, el("h1", "", text));
  return header;
}

export function announce(text) {
  document.getElementById("announcement").textContent = text;
}

export function divider() { return el("span", "divider", "✦"); }
