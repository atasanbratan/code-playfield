import { button, element, frame, header, image } from "./dom.js";
import { artwork, byId, levels } from "./levels.js";
import { painting } from "./painting.js";
import { fullscreenButton } from "./fullscreen.js";

function stacked(...nodes) {
  const box = element("section", "controls menu");
  box.append(...nodes);
  return box;
}
export function home(state, actions) {
  const current = state.replay ?? state.campaign;
  const level = byId(current.id);
  const { space } = painting(level, true);
  const count = state.restored.length;
  const links = element("div", "row home-footer");
  const hub = element("a", "button", "All games");
  hub.href = "../../";
  links.append(hub, fullscreenButton());
  const menu = stacked(button(state.started ? "Continue" : "Start", actions.start, "gold"),
    button("My gallery", actions.gallery), button("Settings", actions.settings), links);
  frame("split home", header("Moonlit Glass", count + " of 12 restored • " + level.title), space, menu);
}
export function complete(state, current, animated, actions) {
  const level = byId(current.id);
  const { space, board } = painting(level, true);
  if (animated) board.classList.add("glint");
  const final = current.id === levels.at(-1).id && (!state.replay || state.replayAll);
  const replay = Boolean(state.replay && !state.replayAll);
  const title = final ? "Collection complete" : "Beautifully done";
  const message = final ? "All twelve windows restored." : "Saved to your gallery";
  const controls = stacked(element("p", "instruction", message),
    button(final ? "View gallery" : replay ? "Back to gallery" : "Next window",
      final || replay ? actions.galleryAfterReplay : actions.next, "gold"),
    button(final ? "Replay" : "My gallery", final ? actions.replayAll : actions.galleryAfterReplay),
    button("Home", actions.home));
  frame("split complete", header(title, level.title), space, controls);
}
export function gallery(state, page, actions) {
  const restored = levels.filter(level => state.restored.includes(level.id));
  const pages = Math.max(1, Math.ceil(restored.length / 4));
  page = Math.min(Math.max(0, page), pages - 1);
  const list = element("section", "gallery-grid");
  for (const level of restored.slice(page * 4, (page + 1) * 4)) {
    const card = button("", () => actions.admire(level.id, page), "gallery-card");
    card.append(image(artwork(level, true), ""), element("span", "", level.title));
    list.append(card);
  }
  if (!restored.length) {
    list.classList.add("empty");
    list.append(element("p", "", "Your restored windows will appear here."),
      button("Start", actions.start, "gold"));
  }
  const nav = element("div", "row pagination");
  const prev = button("Previous", () => actions.gallery(page - 1));
  const next = button("Next", () => actions.gallery(page + 1));
  prev.disabled = page === 0;
  next.disabled = page + 1 === pages;
  nav.append(prev, element("span", "", (page + 1) + " / " + pages), next);
  if (pages === 1) nav.hidden = true;
  const footer = stacked(nav, button("Home", actions.home));
  frame("panel gallery", header("My gallery", restored.length + " of 12 restored"), list, footer);
}
export function admire(id, page, actions) {
  const level = byId(id);
  const { space } = painting(level, true);
  const controls = stacked(button("Replay", () => actions.replay(id), "gold"),
    button("Back", () => actions.gallery(page)), fullscreenButton());
  frame("split admire", header(level.title, "Your restored window"), space, controls);
}
