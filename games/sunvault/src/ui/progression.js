import { button, el, image, row, screen, title } from "./dom.js";
import { restorations, restored, stars, styleOf, chooseStyle, guardianStage, collection, collectionCount }
  from "../model/progression.js";

function nav(page, pages, next, home) {
  const prev = button("Previous", () => next(page - 1));
  const forward = button("Next", () => next(page + 1));
  prev.disabled = page === 0;
  forward.disabled = page === pages - 1;
  return row(prev, button("Home", home), forward);
}

export function sanctuaryMenu(profile, page, actions) {
  const pages = 2;
  page = Math.max(0, Math.min(pages - 1, page));
  const stage = guardianStage(profile);
  const grid = el("section", "restoration-grid");
  for (const site of restorations.slice(page * 3, page * 3 + 3)) {
    const unlocked = restored(profile, site);
    const card = el("article", "restoration-card " + styleOf(profile, site.id) + (unlocked ? " lit" : " locked"));
    const icon = image("icons/" + site.icon, "", "relic-icon");
    card.append(icon, el("h2", "", site.name), el("p", "", unlocked ? site.detail : site.threshold + " stars"));
    if (unlocked) {
      const change = button("Change style", () => {
        chooseStyle(profile, site.id, styleOf(profile, site.id) === "gold" ? "azure" : "gold");
        actions.changed();
        actions.sanctuary(page);
      });
      change.setAttribute("aria-label", "Change " + site.name + " style");
      card.append(change);
    }
    grid.append(card);
  }
  screen("panel-screen progression-screen", title("Lost Sanctuary",
    stars(profile) + "/30 restoration stars | Owl: " + stage.name + " | " + stage.power),
  grid, nav(page, pages, actions.sanctuary, actions.home));
}

export function museumMenu(profile, page, actions) {
  page = Math.max(0, Math.min(collectionCount - 1, page));
  const set = collection(page, profile);
  const grid = el("section", "artifact-grid");
  for (const item of set.items) {
    const card = el("article", "artifact-card " + item.rarity + (item.found ? " found" : " concealed"));
    card.append(image("icons/" + item.icon, "", "relic-icon"),
      el("strong", "", item.found ? item.name : "Undiscovered"),
      el("span", "", item.found ? item.rarity : "Chamber " + item.level));
    grid.append(card);
  }
  const count = set.items.filter(item => item.found).length;
  screen("panel-screen progression-screen", title(set.name, count + "/5 artifacts | Collection " + (page + 1) + "/6"),
    grid, nav(page, collectionCount, actions.museum, actions.home));
}

export function restorationStrip(profile) {
  const strip = el("div", "restoration-strip");
  for (const site of restorations) {
    const lit = restored(profile, site);
    const icon = image("icons/" + site.icon, site.name + (lit ? " restored" : " locked"));
    icon.className = (lit ? "lit " : "locked ") + styleOf(profile, site.id);
    strip.append(icon);
  }
  return strip;
}
