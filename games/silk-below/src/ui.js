import { LEVELS, threat } from "./game.js";

const byId = id => document.getElementById(id);
export function overlay(title, eyebrow, story, instructions, action) {
  byId("overlay").dataset.state = title === "PAUSED" ? "pause" : title === "YOU ESCAPED" ? "victory" : "outcome";
  byId("title").textContent = title;
  byId("eyebrow").textContent = eyebrow;
  byId("story").textContent = story;
  byId("instructions").textContent = instructions;
  byId("action").textContent = action;
  byId("overlay").hidden = false;
  byId("action").focus({ preventScroll: true });
}

export function hideOverlay() {
  byId("overlay").hidden = true;
}

export function updateHud(game) {
  byId("depth").textContent = String(game.level + 1).padStart(2, "0");
  byId("fuses").textContent = game.fuses.filter(fuse => fuse.taken).length + " / 3";
  byId("hearts").textContent = "♥ ".repeat(game.lives).trim() || "—";
  byId("charge").textContent = game.cooldown > 0 ? Math.ceil(game.cooldown) + "s" : "READY";
  byId("flash").disabled = game.cooldown > 0 || game.status !== "playing";
  byId("level-name").textContent = LEVELS[game.level].toUpperCase();
  const all = game.fuses.every(fuse => fuse.taken);
  const danger = threat(game);
  const signal = byId("signal");
  signal.value = danger;
  signal.dataset.state = danger > .72 ? "danger" : danger > .34 ? "near" : "quiet";
  byId("signal-label").textContent = danger > .72 ? "RUN" : danger > .34 ? "MOVEMENT" : "QUIET";
  byId("warning").textContent = danger > .7 ? "SOMETHING IS CLOSE."
        : all ? "Power restored. Find the exit."
    : game.level === 0 ? "Find power fuses." : game.level === 1 ? "Do not disturb the nest." : "Find the last exit.";
}

export function showOutcome(game) {
  if (game.status === "dead") {
    overlay("THE SILK CLAIMED YOU", "NO SIGNAL", "The cellar has swallowed another explorer.",
      "Try again. Save your flash for tight corners.", "Retry chamber");
  } else if (game.status === "won") {
    overlay("YOU ESCAPED", "SIGNAL RESTORED", "The last door shuts. The sun is finally rising.",
      "All three depths survived. The nest is silent.", "Play again");
  } else {
    overlay("POWER RESTORED", "CHAMBER CLEAR", "The door groans open. Something waits farther below.",
      "Keep moving. The next chamber has more spiders.", "Descend");
  }
}
