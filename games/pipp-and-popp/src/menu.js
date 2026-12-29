import { levels } from "./levels.js";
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
      final ? "Home together!" : "Together again!",
      game.score + " of 3 stars • " + summary,
      final ? "Choose a level" : "Next level",
      () => final ? show("levels") : change(game.index + 1)
    ];
    const views = {
      won: results,
      lost: ["One more swing?", "Aim the dots at the stars. Tap again in flight for a lift.",
        "Try again", () => change(game.index)],
      pause: ["Paused", "Launch on the forward swing. Flap once in midair to reach the flag.", "Resume", close],
      levels: ["Choose a level", summary, "Back", back]
    };
    const [title, message, label, click] = views[kind];
    byId("kicker").textContent = "Pipp & Popp • " + game.level.name;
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
