import { levels } from "../model/levels.js";
import { guardianTrial } from "../model/trials.js";
import { cue } from "./audio.js";
import { modal, button, image, el } from "./dom.js";

export function showResult(profile, actions, show, retry) {
  if (modal.open) return;
  const game = profile.active;
  if (game.status === "won") {
    const final = game.level === levels.length;
    const trial = guardianTrial(game.level);
    show(final ? "Sanctuary restored" : trial ? "Guardian released" : "Chamber restored",
      game.score.toLocaleString() + " points", "result",
      image("icons/" + (trial ? "chest" : "star"), "", "reward-icon"),
      el("p", "story", final ? "All thirty chambers restored. The observatory awakens."
                : trial ? trial.name + " is free. A new path opens."
          : game.firstClear ? "Restoration star and treasure discovered." : "Chamber completed again."),
      button(final ? "Return to sanctuary" : "Next chamber",
        final ? actions.home : () => actions.start(game.level + 1), "gold"),
      button("Replay", retry), button("Home", actions.home));
    cue(profile.settings, "eclipse");
  } else show("The light fades", "No moves left. Try a new route.", "result",
    button("Try again", retry, "gold"), button("Home", actions.home));
}
