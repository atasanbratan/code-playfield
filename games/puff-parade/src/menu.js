import { trails as levels } from "./trails.js";
import { rating } from "./game.js";
import { nextLevel } from "./progress.js";

const dialog = document.querySelector("dialog");
const byId = id => document.getElementById(id);
const grid = byId("grid");
const primary = byId("continue");

export function menu(progress, current, start) {
  const close = () => dialog.close();
  const change = index => {
    close();
    start(index);
  };

  function buttons(game) {
    grid.replaceChildren();
    levels.forEach(({ name }, i) => {
      const button = document.createElement("button");
      const score = progress.scores[i];
      button.disabled = i > nextLevel(progress);
      button.setAttribute("aria-label", name + (score < 0 ? "" : ", " + score + " stars"));
      if (i === game.index) button.setAttribute("aria-current", "true");
      button.textContent = i + 1;
      const stars = document.createElement("span");
      stars.textContent = score < 0 ? "···" : "★".repeat(score) + "☆".repeat(3 - score);
      button.append(stars);
      button.onclick = () => change(i);
      grid.append(button);
    });
  }

  function show(kind) {
    const game = current();
    const total = progress.scores.reduce((sum, s) => sum + Math.max(0, s), 0);
    const final = game.index === levels.length - 1;
    const summary = "Best across all levels • " + total + " / " + levels.length * 3 + " stars";
    const results = [
      final ? "Home at last!" : "All 20 safe!",
      "★".repeat(rating(game)) + "☆".repeat(3 - rating(game)) + " • " + game.perfect
        + " of " + game.waves.length + " perfect calls. Keep 3 hearts and hit 70% perfect for 3 stars.",
      final ? "Choose a level" : "Next level",
      () => final ? show("levels") : change(game.index + 1)
    ];
    const views = {
      won: results,
      lost: ["Time to regroup!", game.saved + " made it home. Jump on gold and duck on blue.",
        "Try again", () => change(game.index)],
      pause: ["Paused", "Whistle on gold to jump. Hush on blue to duck. Aim for the middle.", "Resume", close],
      levels: ["Choose a level", summary, "Back", back]
    };
    const [title, message, label, click] = views[kind];
    byId("kicker").textContent = "Puff Parade • " + game.trail.name;
    byId("title").textContent = title;
    byId("detail").textContent = message;
    primary.textContent = label;
    primary.onclick = click;
    grid.hidden = kind !== "levels";
    byId("select").hidden = !grid.hidden;
    if (!grid.hidden) buttons(game);
    if (!dialog.open) dialog.showModal();
    primary.focus({ preventScroll: true });
  }

  function back() {
    const { mode } = current();
    if (mode === "won" || mode === "lost") show(mode);
    else close();
  }

  byId("select").onclick = byId("levels").onclick = () => show("levels");
  byId("retry").onclick = () => change(current().index);
  byId("pause").onclick = () => show("pause");
  dialog.oncancel = event => {
    event.preventDefault();
    back();
  };
  return { show, back, active: () => dialog.open };
}
