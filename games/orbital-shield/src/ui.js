import { bindSensitivity } from "./input/sensitivity.js";

export function createOverlay() {
  const overlay = document.getElementById("overlay");
  const title = document.getElementById("title");
  const message = document.getElementById("message");
  const instructions = document.getElementById("instructions");
  const start = document.getElementById("start");
  const settings = document.getElementById("sensitivity-settings");
  const sensitivity = bindSensitivity(
    document.getElementById("sensitivity"), document.getElementById("sensitivity-value"),
  );

  function show(heading, body, action, { disabled = false, help = false } = {}) {
    overlay.hidden = false;
    title.textContent = heading;
    message.textContent = body;
    start.textContent = action;
    start.disabled = disabled;
    instructions.hidden = !help;
    settings.hidden = disabled;
  }

  return {
    start,
    sensitivity,
    vibration: () => document.getElementById("vibration").checked,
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
