import { levels, levelById } from "../level/levels.js";
import { createProgress } from "./progress.js";

export function createLevelMap(game, audio) {
  const panel = document.getElementById("level-map");
  const cards = document.getElementById("level-cards");
  const openButton = document.getElementById("show-levels");
  const progress = createProgress();

  function renderCards() {
    cards.replaceChildren();
    for (const level of levels) {
      const button = document.createElement("button");
      button.className = "level-card level-" + level.id;
      button.type = "button";
      button.dataset.level = String(level.id);
      button.style.setProperty("--level-color", level.accent);

      const marker = document.createElement("span");
      marker.className = "level-number";
      marker.textContent = level.mode === "endless" ? String.fromCharCode(8734) : String(level.id).padStart(2, "0");
      const info = document.createElement("span");
      info.className = "level-info";
      const title = document.createElement("strong");
      title.textContent = level.name;
      const description = document.createElement("span");
      description.textContent = level.description;
      const score = document.createElement("span");
      score.className = "level-score";
      score.textContent = progress.label(level);

      info.append(title, description, score);
      button.append(marker, info);
      button.addEventListener("click", () => {
        game.loadLevel(levelById(button.dataset.level));
        audio.play({ type: "level_start" });
        panel.hidden = true;
        document.activeElement.blur();
      });
      cards.append(button);
    }
  }

  function open() {
    if (game.level.mode === "endless" && game.score > 0) progress.record(game);
    game.reset();
    renderCards();
    panel.hidden = false;
  }

  openButton.addEventListener("click", open);

  return {
    open,
    complete() { progress.record(game); },
    get isOpen() { return !panel.hidden; },
  };
}
