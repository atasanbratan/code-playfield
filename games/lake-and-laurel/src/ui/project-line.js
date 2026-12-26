import { projectStatus } from "../model/garden.js";
import { el } from "./dom.js";

// Five small flowers: each finished puzzle opens one.
export function projectLine(state, justPlayed = false) {
  const status = projectStatus(state.puzzles);
  const finishedNow = justPlayed && status.step === 0;
  const { current } = finishedNow ? projectStatus(state.puzzles - 1) : status;
  const step = finishedNow ? status.size : status.step;
  const line = el("div", "project-line");
  const flowers = el("span", "project-flowers");
  flowers.setAttribute("aria-hidden", "true");
  for (let i = 0; i < status.size; i++) {
    const flower = el("span", i < step ? "open" : "", i < step ? "✿" : "•");
    if (justPlayed && i === step - 1) flower.classList.add("newest");
    flowers.append(flower);
  }
  line.append(el("span", "", current.title + (finishedNow ? " is ready!" : "")), flowers,
    el("span", "sr-only", step + " of " + status.size + " puzzles"));
  return line;
}

// The garden piece this very puzzle completed, if any.
export function projectJustBuilt(state) {
  const { step, built, finished } = projectStatus(state.puzzles);
  return step === 0 && finished === built.length ? built.at(-1) ?? null : null;
}
