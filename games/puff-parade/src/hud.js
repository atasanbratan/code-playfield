import { lit } from "./game.js";
import { familySize } from "./trails.js";

const id = name => document.getElementById(name);
const health = id("health");
let previous = "";

function notice(game, wave, cue) {
  const { mode, cursor, waves, distance, move, streak } = game;
  const hint = wave?.call === "duck" ? "Hush on blue to duck" : "Whistle on gold to jump";
  if (mode === "ready") return ["Puff Parade", hint + " • Tap to start"];
  if (mode === "stumble") {
    const missed = waves[cursor - 1].call;
    return ["Oops! " + (missed === "jump" ? "Jump over burrs" : "Duck under bees"), hint];
  }
  if (mode === "cheer" || mode === "won") return ["All together!", "20 babies home"];
  if (!wave) return ["Almost home!", "Watch them run"];
  if (cue) {
    return [wave.call === "jump" ? "Whistle!" : "Hush!", hint];
  }
  if (move && distance - move.start < 75) {
    return [move.call === "jump" ? "Hop!" : "Shhh…", "One call moves everyone"];
  }
  const last = waves[cursor - 1];
  const perfect = last && move && Math.abs(last.distance - move.start) <= 17;
  return [streak ? (perfect ? "Perfect! " : "Streak ") + "× " + streak : "Here they come!", hint];
}

export function update(game) {
  const wave = game.waves[game.cursor];
  const cue = lit(game);
  const [title, tip] = notice(game, wave, cue);
  const key = [game.index, title, tip, game.saved, game.hearts, cue].join("/");
  if (key === previous) return;
  previous = key;
  id("levels").textContent = String(game.index + 1).padStart(2, "0") + " · " + game.trail.name + " ▾";
  id("score").textContent = game.saved + "/" + familySize;
  health.setAttribute("aria-label", game.hearts + " hearts left");
  [...health.children].forEach((heart, i) => heart.classList.toggle("empty", i >= game.hearts));
  id("duck").hidden = !game.trail.gates.includes("duck");
  for (const call of ["jump", "duck"]) id(call).classList.toggle("lit", cue && wave.call === call);
  id("label").textContent = title;
  id("hint").textContent = tip;
}
