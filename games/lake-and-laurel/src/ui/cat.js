import { artUrl } from "../model/catalog.js";
import { styleArt } from "../model/garden.js";
import { CAT_SPOTS, place } from "./garden-layout.js";
import { announce, button, image } from "./dom.js";
import { isEvening } from "./light.js";

// A gentle companion: blinks, looks around, strolls, naps at night. It never needs anything.
export function createCat(state, audio, effects) {
  let timer = 0, spot = -1, coat = "";
  const awake = image("", "", "cat-awake"), asleep = image("", "", "cat-asleep");
  const node = button("", greet, "decoration cat");
  node.append(awake, asleep);
  node.hidden = true;

  const name = () => state.catName || "Your cat";
  // On the home screen the menu covers the lower lawn.
  const spots = () => CAT_SPOTS.filter(item => (!item.needs || state.rewards.includes(item.needs))
    && (!item.gardenOnly || document.querySelector(".garden-view")));

  function act(kind, time) {
    node.dataset.act = kind;
    setTimeout(() => { if (node.dataset.act === kind) node.dataset.act = ""; }, time);
  }

  function greet() {
    act("happy", 1500);
    audio.play("purr");
    const box = node.getBoundingClientRect();
    effects.hearts(box.left + box.width * 0.55, box.top + box.height * 0.2);
    announce(name() + " purrs.");
  }

  function move() {
    const options = spots();
    const steps = 1 + Math.floor(Math.random() * Math.max(1, options.length - 1));
    const next = (Math.max(0, spot) + steps) % options.length;
    const old = spot;
    spot = next;
    if (old >= 0) act("stroll", 2600);
    place(node, options[spot]);
  }

  function live() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!document.hidden && !state.settings.reducedMotion && !node.dataset.act) {
        const roll = Math.random();
        if (roll < 0.5) act("blink", 180);
        else if (roll < 0.72) act("look", 1800);
        else if (roll < 0.88) act("nap", 6000);
        else if (!isEvening()) move();
      }
      live();
    }, 2600 + Math.random() * 3200);
  }

  function refresh(visible) {
    node.hidden = !visible;
    clearTimeout(timer);
    if (!visible) return;
    if (coat !== state.choices.cat) {
      coat = state.choices.cat;
      awake.src = artUrl(styleArt("cat", coat));
      asleep.src = artUrl(styleArt("cat", coat) + "-asleep");
    }
    node.setAttribute("aria-label", "Stroke " + (state.catName || "your cat"));
    node.dataset.act = "";
    spot = -1;
    move();
    live();
  }
  return { node, refresh };
}
