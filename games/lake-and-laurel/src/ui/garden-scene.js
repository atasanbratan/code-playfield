import { REWARDS, PROJECTS, projectStatus, styleArt } from "../model/garden.js";
import { artUrl, faceUrl } from "../model/catalog.js";
import { dailyGift, localDate } from "../model/daily.js";
import { LAYOUT, GIFT_SPOT, place } from "./garden-layout.js";
import { createCat } from "./cat.js";
import { lanterns } from "./lanterns.js";
import { applyLight } from "./light.js";
import { button, image } from "./dom.js";

export function createGardenScene(state, { audio, effects, openGift }) {
  const world = document.querySelector(".scene-world");
  const cat = createCat(state, audio, effects);
  const lights = lanterns();
  const groups = new Map();
  for (const [id, spot] of Object.entries(LAYOUT)) {
    const copies = spot.portrait.map((_, index) => {
      const picture = image(artUrl(spot.art ?? styleArt(id, state.choices[id])), "", "decoration " + id);
      picture.style.setProperty("--index", index);
      place(picture, spot, index);
      return picture;
    });
    groups.set(id, copies);
    world.append(...copies);
  }
  const gift = button("", () => openGift(), "decoration gift");
  gift.append(image("", ""));
  place(gift, GIFT_SPOT);
  groups.set("lanterns", [lights]).set("cat", [cat.node]);
  world.append(cat.node, gift, lights);

  // Everything in the garden answers a touch with a small sway and a soft note.
  world.addEventListener("pointerdown", event => {
    const node = event.target.closest("img.decoration");
    if (!node) return;
    node.classList.remove("poked");
    void node.offsetWidth;
    node.classList.add("poked");
    audio.play("pluck", Math.round(event.clientX / 60));
  });

  function refresh(visible) {
    const date = localDate();
    const owned = new Set([...state.rewards, ...projectStatus(state.puzzles).built.map(project => project.id)]);
    document.body.classList.toggle("garden-open", visible);
    for (const { id } of [...REWARDS, ...PROJECTS]) {
      for (const node of groups.get(id)) node.toggleAttribute("hidden", !visible || !owned.has(id));
    }
    for (const id of ["roses", "fountain"]) {
      const source = artUrl(styleArt(id, state.choices[id]));
      for (const node of groups.get(id)) if (node.getAttribute("src") !== source) node.src = source;
    }
    gift.hidden = !visible || !state.stars || state.visits.includes(date);
    if (!gift.hidden) {
      gift.firstChild.src = faceUrl(dailyGift(date));
      gift.setAttribute("aria-label", "A gift is waiting on the path");
    }
    applyLight(state);
    cat.refresh(visible && owned.has("cat"));
  }

  // Plant a new upgrade in front of the player.
  function reveal(id, delay) {
    const nodes = groups.get(id) ?? [];
    for (const node of nodes) {
      node.style.setProperty("--wait", delay + "ms");
      node.classList.add("planted");
      setTimeout(() => node.classList.remove("planted"), delay + 1700);
    }
    setTimeout(() => {
      const box = nodes[0]?.getBoundingClientRect();
      if (!box?.width) return;
      audio.play("unlock");
      effects.burst(box.left + box.width / 2, box.top + box.height / 2, 26);
      effects.butterflies(4);
    }, delay);
  }

  function celebrate(id) {
    const box = groups.get(id)?.[0]?.getBoundingClientRect();
    audio.play("pluck", 4);
    if (box?.width) effects.burst(box.left + box.width / 2, box.top + box.height / 2, 9);
  }
  return { refresh, reveal, celebrate };
}
