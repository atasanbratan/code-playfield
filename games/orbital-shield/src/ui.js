export function createOverlay() {
  const overlay = document.getElementById("overlay");
  const title = document.getElementById("title");
  const message = document.getElementById("message");
  const instructions = document.getElementById("instructions");
  const start = document.getElementById("start");

  function show(heading, body, action, { disabled = false, help = false } = {}) {
    overlay.hidden = false;
    title.textContent = heading;
    message.textContent = body;
    start.textContent = action;
    start.disabled = disabled;
    instructions.hidden = !help;
  }

  return {
    start,
    show,
    hide() { overlay.hidden = true; },
    finish(mission) {
      const accuracy = mission.shots ? Math.round(mission.hits / mission.shots * 100) : 0;
      const heading = mission.status === "won" ? "COLONY SAFE" : "SHIELD LOST";
      show(heading, "Score " + mission.score + " | " + accuracy + "% accuracy",
        "Recalibrate & retry", { help: true });
    },
  };
}
