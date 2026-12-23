import { button, element, frame, header } from "./dom.js";

const options = [
  ["larger", "Larger text"],
  ["reduced", "Reduce motion"],
  ["music", "Music"],
  ["glass", "Glass sounds"]
];

export function settingsView(settings, actions) {
  const rows = element("section", "settings");
  for (const [key, label] of options) {
    const row = element("div", "setting");
    const name = element("span", "", label);
    const toggle = button("", () => {
      settings[key] = !settings[key];
      refresh();
      actions.settingsChanged();
    });
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-label", label);
    function refresh() {
      toggle.textContent = settings[key] ? "On" : "Off";
      toggle.classList.toggle("gold", settings[key]);
      toggle.setAttribute("aria-checked", String(settings[key]));
    }
    refresh();
    row.append(name, toggle);
    rows.append(row);
  }
  frame("panel preferences", header("Settings", "Make this gallery your own"), rows,
    button("Done", actions.home, "gold"));
}
