const directions = {
  ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1]
};

export function distance(origin, target, direction) {
  const [dx, dy] = directions[direction];
  const x = target.left + target.width / 2 - origin.left - origin.width / 2;
  const y = target.top + target.height / 2 - origin.top - origin.height / 2;
  const forward = dx * x + dy * y;
  const offset = Math.abs(dy * x + dx * y);
  return forward > 2 && offset <= forward * 2 ? forward + 2 * offset : Infinity;
}

// Native keyboard controls retain caret movement and option selection.
export function enableArrows() {
  document.addEventListener("keydown", event => {
    if (!directions[event.key] || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.matches("textarea,[contenteditable]")) return;
    if (event.target.matches("select") && directions[event.key][1]) return;
    if (event.target.matches("input") && directions[event.key][0]) return;
    const root = document.querySelector("dialog[open]") ?? document;
    const items = root.querySelectorAll("button:enabled, a[href], input:enabled, select:enabled, summary");
    const origin = document.activeElement.getBoundingClientRect();
    let best = Infinity, chosen;
    for (const item of items) {
      if (item === document.activeElement || !item.getClientRects().length) continue;
      if (document.activeElement === document.body) {
        chosen = item;
        break;
      }
      const score = distance(origin, item.getBoundingClientRect(), event.key);
      if (score < best) {
        best = score;
        chosen = item;
      }
    }
    if (chosen) {
      event.preventDefault();
      chosen.focus();
      chosen.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  });
}
