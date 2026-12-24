import { button, el, image, screen, title, row } from "./dom.js";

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
