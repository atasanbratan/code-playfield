const chapters = [
  ["DEPTH 01 / PUMP STATION", "The rescue crew vanished here."],
  ["DEPTH 02 / THE NEST", "The walls are alive."],
  ["DEPTH 03 / LAST LIGHT", "One final door. No way back."]
];

export function missionText(game) {
  if (game.status !== "playing") return null;
  const hits = game.time - (game.hurtAt ?? -100);
  if (hits < 1.8) return ["SIGNAL LOST", "Get away from the nest."];
  const fuses = game.fuses.filter(fuse => fuse.taken);
  const latest = Math.max(-100, ...fuses.map(fuse => fuse.collectedAt ?? -100));
  if (game.time - latest < 2.2) {
    if (fuses.length === 3) return ["POWER RESTORED", "The exit is unlocked."];
    return ["FUSE RECOVERED / " + fuses.length + " OF 3", "Keep the lamp charged."];
  }
  if (game.time < 3) return chapters[game.level];
  return null;
}

export function updateMission(game, playing) {
  const panel = document.getElementById("mission");
  const text = playing ? missionText(game) : null;
  if (text) {
    const key = text.join("|");
    if (panel.dataset.key !== key) {
      panel.dataset.key = key;
      panel.querySelector("strong").textContent = text[0];
      panel.querySelector("small").textContent = text[1];
    }
  }
  panel.classList.toggle("visible", Boolean(text));
}
