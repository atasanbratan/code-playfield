// Browser check: open any page on the local server, then run
//   (await import("/tools/lake-layout-audit.js")).audit()
// It plays every view at many screen sizes and lists anything cut off, overlapping or too small to tap.
const KEY = "code-playfield-lake-and-laurel-v1";
export const SIZES = [[320, 568], [360, 640], [360, 740], [390, 844], [430, 932], [768, 1024],
  [568, 320], [667, 375], [844, 390], [1280, 800]];
const BOARDS = { 1: 6, 4: 8, 11: 12, 21: 16, 44: 20 };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const save = (big, difficulty) => JSON.stringify({ classic: { completed: Array.from({ length: 43 }, (_, i) => i + 1) },
  memory: { completed: [50] }, puzzles: 52,
  settings: { largeText: big, largeTiles: big, reducedMotion: true, music: false, effects: false, difficulty } });

function inspect(view, label, [width, height], problems) {
  const app = view.document.getElementById("app");
  // Measure where things rest, not where an entrance animation happens to be.
  for (const motion of view.document.getAnimations()) {
    if (motion.effect.getTiming().iterations !== Infinity) motion.finish();
  }
  const report = (kind, node, detail = "") => problems.push([label, width + "x" + height, kind,
    (node.textContent || node.className).slice(0, 26), detail].join(" "));
  const seen = node => node.getClientRects().length && !node.closest(".sr-only")
    && view.getComputedStyle(node).visibility !== "hidden";
  for (const node of app.querySelectorAll("button, a, input, select, h1, h2, p, .cream")) {
    if (!seen(node)) continue;
    const box = node.getBoundingClientRect();
    if (box.left < -1 || box.top < -1 || box.right > width + 1 || box.bottom > height + 1) {
      report("OUTSIDE", node, [box.left, box.top, box.right, box.bottom].map(Math.round).join());
    }
    if (node.matches("button") && Math.min(box.width, box.height) < 44) {
      report("SMALL", node, Math.round(box.width) + "x" + Math.round(box.height));
    }
    if (node.matches("button, h1, h2") && node.scrollWidth > node.clientWidth + 1) report("CLIPPED", node);
  }
  const panel = app.querySelector(".cream, .board-panel");
  const inner = [...panel?.children ?? []].filter(seen).map(node => [node, node.getBoundingClientRect()]);
  const outer = panel?.getBoundingClientRect();
  inner.forEach(([node, box], i) => {
    if (box.bottom > outer.bottom + 1 || box.top < outer.top - 1 || box.right > outer.right + 1) report("SPILLS", node);
    for (const [, other] of inner.slice(0, i)) {
      if (box.top < other.bottom - 2 && box.bottom > other.top + 2 && box.left < other.right - 2
        && box.right > other.left + 2) report("OVERLAPS", node);
    }
  });
}

async function open(size, big, difficulty = "auto") {
  localStorage.setItem(KEY, save(big, difficulty));
  const frame = document.createElement("iframe");
  frame.style.cssText = `width:${size[0]}px;height:${size[1]}px;border:0;position:absolute;left:0;top:0`;
  document.body.append(frame);
  frame.src = "/games/lake-and-laurel/?capture";
  await new Promise(resolve => { frame.onload = resolve; });
  while (frame.contentDocument.getElementById("game-loading")) await wait(30);
  await wait(40);
  const click = async text => {
    const target = [...frame.contentDocument.querySelectorAll("#app button")]
      .find(node => node.textContent.startsWith(text));
    if (!target) throw new Error("No button: " + text + " at " + size);
    target.click();
    await wait(25);
  };
  return { frame, click, view: frame.contentWindow };
}

async function tour(size, big, problems) {
  const { frame, click, view } = await open(size, big);
  view.addEventListener("error", event => problems.push("ERROR " + event.message + " at " + size));
  const check = name => inspect(view, (big ? "large " : "") + name, size, problems);
  const steps = [["home"], ["garden", "My garden"], ["cat", "Name your cat"], ["fountain", "Next"], ["light", "Next"],
    ["tune", "Next"], ["roses", "Next"], ["", "Done"], ["", "Home"], ["daily", "Daily"], ["", "Home"],
    ["levels", "Levels"], ["", "Home"], ["display", "Settings"], ["sound", "Next"], ["difficulty", "Next"],
    ["", "Done"], ["album", "Album"], ["", "Garden"], ["", "Home"]];
  for (const [name, target] of steps) {
    if (target) await click(target);
    if (name) check(name);
  }
  for (const [level, tiles] of Object.entries(BOARDS)) {
    await click("Levels");
    const tile = () => [...view.document.querySelectorAll(".level-grid button")]
      .find(node => parseInt(node.textContent) === Number(level));
    while (!tile()) await click(level < 41 ? "Previous" : "Next");
    tile().click();
    await wait(25);
    check(tiles + " cards");
    const cards = [...view.document.querySelectorAll(".tile")];
    const face = card => card.dataset.tile.split(":")[0];
    for (const card of cards) {
      if (card.disabled) continue;
      card.click();
      cards.find(other => other !== card && face(other) === face(card)).click();
    }
    await wait(40);
    check("reward " + level);
    await click("Visit garden").catch(() => click("See it"));
    await click("Home");
  }
  frame.remove();
}

async function expert(size, big, problems) {
  const { frame, click, view } = await open(size, big, "expert");
  await click("Classic");
  inspect(view, (big ? "large " : "") + "24 cards", size, problems);
  view.history.back();
  await wait(80);
  inspect(view, (big ? "large " : "") + "home to resume", size, problems);
  frame.remove();
}

export async function audit(sizes = SIZES, modes = [false, true]) {
  const before = localStorage.getItem(KEY), problems = [];
  try {
    for (const big of modes) for (const size of sizes) {
      await tour(size, big, problems);
      await expert(size, big, problems);
    }
  } finally {
    if (before === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, before);
  }
  return problems.length + " problems\n" + problems.slice(0, 60).join("\n");
}
