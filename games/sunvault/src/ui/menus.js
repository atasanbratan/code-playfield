import { button, el, image, screen, title, row, fullButton, modal } from "./dom.js";
import { levels } from "../model/levels.js";

function homeMenu(profile, actions) {
  const content = el("div", "menu-content");
  const count = Object.keys(profile.wins).length;
  const hub = el("a", "button", "All games");
  hub.href = "../../";
  const badge = el("div", "home-art");
  badge.append(image("guardian/owl", "Owl guardian"), el("span", "badge", count + " / 10 CHAMBERS"));
  if (count === 10) {
    badge.classList.add("restored");
    const fountain = el("div", "fountain");
    fountain.setAttribute("aria-label", "Restored fountain");
    fountain.append(el("i"), el("i"), el("i"), el("span", "", "FOUNTAIN RESTORED"));
    badge.append(fountain);
  }
  content.append(title("SUNVAULT", "The forgotten observatory awaits."),
    el("p", "story", count === 10 ? "The owl's oath is fulfilled. The first fountain flows."
      : "Restore the sky. Awaken the five ancient runes."),
    button(profile.active?.status === "playing" ? "Continue chamber " + profile.active.level
      : "Enter chamber " + profile.unlocked, actions.continue, "gold"),
    row(button("Chambers", actions.levels), button("Spell book", () => actions.book(0))),
    row(button("Settings", actions.settings), fullButton()), hub);
  screen("home menu-screen", badge, content);
}
export { homeMenu };

export function mapMenu(profile, actions) {
  const list = el("section", "level-grid");
  for (const level of levels) {
    const mark = profile.wins[level.id] ? "★" : level.id > profile.unlocked ? "🔒" : "✦";
    const control = button("", () => actions.start(level.id), "level");
    control.disabled = level.id > profile.unlocked;
    control.append(el("strong", "", String(level.id).padStart(2, "0") + " " + mark),
      el("span", "", level.name));
    list.append(control);
  }
  screen("panel-screen", title("The Forgotten Sanctuary", "Ten chambers • " + Object.keys(profile.wins).length
    + " completed"), list, button("Home", actions.home));
}

export function bookMenu(profile, page, actions) {
  const perPage = 6;
  const pages = Math.max(1, Math.ceil(profile.spells.length / perPage));
  page = Math.min(pages - 1, Math.max(0, page));
  const content = el("section", "book-grid");
  for (const spell of profile.spells.slice(page * perPage, (page + 1) * perPage)) {
    const item = el("div", "discovery");
    item.append(image("icons/book"), el("span", "", spell));
    content.append(item);
  }
  if (!profile.spells.length) content.append(el("p", "story", "Discover special combinations and repeat runes."));
  const prev = button("Previous", () => actions.book(page - 1));
  const next = button("Next", () => actions.book(page + 1));
  prev.disabled = page === 0;
  next.disabled = page >= pages - 1;
  screen("panel-screen", title("Spell book", profile.spells.length + " discoveries"),
    content, row(prev, button("Home", actions.home), next));
}

export function settingsMenu(profile, actions) {
  const content = el("section", "settings-list");
  const labels = { sound: "Music & sound", motion: "Animation", haptics: "Haptics", fast: "Fast animation" };
  for (const [key, label] of Object.entries(labels)) {
    const setting = el("div", "setting");
    const toggle = button("", () => {
      profile.settings[key] = !profile.settings[key];
      refresh();
      actions.changed();
    });
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", label);
    function refresh() {
      toggle.textContent = profile.settings[key] ? "On" : "Off";
      toggle.setAttribute("aria-checked", String(profile.settings[key]));
      toggle.classList.toggle("gold", profile.settings[key]);
    }
    refresh();
    setting.append(el("span", "", label), toggle);
    content.append(setting);
  }
  screen("panel-screen", title("Settings", "Make the sanctuary your own"), content, button("Done", actions.home));
}
