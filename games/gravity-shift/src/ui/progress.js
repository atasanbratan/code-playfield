const KEY = "code-playfield-gravity-levels";

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    return stored && typeof stored === "object" ? stored : {};
  } catch {
    return {};
  }
}

export function createProgress() {
  const progress = readProgress();

  function record(game) {
    if (game.level.mode === "endless") {
      const previous = progress.infinity || { score: 0, distance: 0 };
      progress.infinity = {
        score: Math.max(previous.score, game.score),
        distance: Math.max(previous.distance, Math.max(0, Math.floor(game.x))),
      };
    } else {
      progress[game.level.id] = Math.max(progress[game.level.id] ?? 0, game.score);
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      // Keep progress for the current session if local storage is unavailable.
    }
  }

  function label(level) {
    if (level.mode === "endless") {
      if (!progress.infinity) return "Random course / unlimited crystals";
      return "Best: " + progress.infinity.score + " crystals";
    }
    return progress[level.id] !== undefined
      ? "Completed: " + progress[level.id] + "/" + level.crystals.length + " crystals"
      : level.crystals.length + " crystals";
  }

  return { record, label };
}
