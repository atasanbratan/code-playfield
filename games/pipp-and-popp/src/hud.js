const id = name => document.getElementById(name);
const health = id("health");
const hint = id("hint");
const launch = id("launch");

function instructions(game) {
  if (game.bump) return "Oof! Flap sooner to clear the edge.";
  if (game.mode === "miss") return "Almost! Aim the dots at the stars.";
  if (game.mode === "hug") return "Together again!";
  if (game.mode === "flight") return game.flap ? "Tap again for a little lift" : "Here we go!";
  if (game.level.wind) return game.level.wind > 0 ? "Tailwind →  Launch a little later" : "← Headwind • Try a flap";
  if (game.spikes.length) return "Time your jump between the thorns";
  if (game.index === 2) return "Catch the island as it moves";
  return "Aim the dots at the stars. Land by the flag!";
}

export function update(game) {
  const { mode, level, index, hearts } = game;
  const number = String(index + 1).padStart(2, "0");
  id("levels").textContent = number + "  ·  " + level.name + "  ▾";
  id("score").textContent = game.score + "/3";
  health.setAttribute("aria-label", hearts + " hearts left");
  [...health.children].forEach((heart, i) => heart.classList.toggle("empty", i >= hearts));
  launch.hidden = mode !== "swing" && !(mode === "flight" && game.flap);
  id("label").textContent = mode === "swing" ? "Tap to launch" : "Flap!";
  hint.textContent = instructions(game);
}
