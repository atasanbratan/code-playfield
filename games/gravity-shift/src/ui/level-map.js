import { levels, levelById } from "../level/levels.js";

const storageKey = "code-playfield-gravity-levels";

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return stored && typeof stored === "object" ? stored : {};
  } catch {
    return {};
  }
}

export function createLevelMap(game, audio) {
  const panel = document.getElementById("level-map");
  const cards = document.getElementById("level-cards");
  const openButton = document.getElementById("show-levels");
  let progress = readProgress();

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
      marker.textContent = String(level.id).padStart(2, "0");
      const info = document.createElement("span");
      info.className = "level-info";
      const title = document.createElement("strong");
      title.textContent = level.name;
      const description = document.createElement("span");
      description.textContent = level.description;
      const score = document.createElement("span");
      score.className = "level-score";
      score.textContent = progress[level.id] !== undefined
        ? "Completed: " + progress[level.id] + "/" + level.crystals.length + " crystals"
        : level.crystals.length + " crystals";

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
    game.reset();
    renderCards();
    panel.hidden = false;
  }

  function complete() {
    const id = game.level.id;
    progress[id] = Math.max(progress[id] ?? 0, game.score);
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // If local storage is blocked, keep progress for the current page session.
    }
  }

  openButton.addEventListener("click", open);

  return {
    open,
    complete,
    get isOpen() { return !panel.hidden; },
  };
}
