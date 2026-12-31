import { $, t } from "./locale.js";
import { openingColor, playerColor } from "./settings.js";

export function showChoices(settings) {
  const side = playerColor(settings);
  const choices = { ...settings, side };
  for (const button of document.querySelectorAll("[data-pick]")) {
    const { pick, value } = button.dataset;
    button.setAttribute("aria-pressed", String(choices[pick] === value));
  }
  $("side-row").hidden = settings.mode !== "ai";
  const first = side === openingColor(settings.variant);
  $("opener").textContent = t(first ? "youOpen" : "botOpens");
}

export function resumeLabel(config) {
  const parts = [t("resume"), t(config.variant)];
  if (config.mode === "ai") parts.push(t(config.human === 1 ? "white" : "black"));
  else parts.push(t(config.mode === "local" ? "local" : "spectator"));
  return parts.join(" \u00b7 ");
}
