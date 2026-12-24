import { button, el, image, screen, title, row, fullButton } from "./dom.js";
import { levels } from "../model/levels.js";
import { restorationStrip } from "./progression.js";
import { guardianStage } from "../model/progression.js";
import { guardianTrial } from "../model/trials.js";

function homeMenu(profile, actions) {
  const content = el("div", "menu-content");
  const count = Object.keys(profile.wins).length;
  const hub = el("a", "button", "All games");
  hub.href = "../../";
  const badge = el("div", "home-art");
  badge.append(image("guardian/owl", "Owl guardian"), el("span", "badge", count + " / " + levels.length + " CHAMBERS"));
  badge.append(restorationStrip(profile));
  if (count >= 10) {
    badge.classList.add("restored");
    const fountain = el("div", "fountain");
    fountain.setAttribute("aria-label", "Restored fountain");
    fountain.append(el("i"), el("i"), el("i"), el("span", "", "FOUNTAIN RESTORED"));
    badge.append(fountain);
  }
  content.append(title("SUNVAULT", "The forgotten observatory awaits."),
    el("p", "story", count === levels.length ? "The observatory is restored. The sanctuary lives again."
      : "Owl: " + guardianStage(profile).name + ". Restore the forgotten sanctuary."),
    button(profile.active?.status === "playing" ? "Continue chamber " + profile.active.level
      : "Enter chamber " + profile.unlocked, actions.continue, "gold"),
    row(button("Chambers", actions.levels), button("Spell book", () => actions.book(0))),
    row(button("Sanctuary", () => actions.sanctuary(0)), button("Museum", () => actions.museum(0))),
    row(button("Settings", actions.settings), fullButton()), hub);
  screen("home menu-screen", badge, content);
}
export { homeMenu };

export function mapMenu(profile, actions, page = Math.floor((profile.unlocked - 1) / 10)) {
  const pages = Math.ceil(levels.length / 10);
  page = Math.max(0, Math.min(pages - 1, page));
  const list = el("section", "level-grid");
  for (const level of levels.slice(page * 10, page * 10 + 10)) {
    const mark = profile.wins[level.id] ? " / Won" : level.id > profile.unlocked ? " / Locked" : "";
    const control = button("", () => actions.start(level.id), "level");
    control.disabled = level.id > profile.unlocked;
    control.classList.toggle("guardian-trial", Boolean(guardianTrial(level.id)));
    control.append(el("strong", "", String(level.id).padStart(2, "0") + mark), el("span", "", level.name));
    list.append(control);
  }
  const prev = button("Previous", () => actions.levels(page - 1));
  const next = button("Next", () => actions.levels(page + 1));
  prev.disabled = page === 0;
  next.disabled = page >= pages - 1;
  screen("panel-screen", title("The Forgotten Sanctuary",
    "Sector " + (page + 1) + "/" + pages + " | " + Object.keys(profile.wins).length + " completed"),
  list, row(prev, button("Home", actions.home), next));
}
