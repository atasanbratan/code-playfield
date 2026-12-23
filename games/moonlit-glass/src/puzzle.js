import { element, button, image, frame, header, reduced } from "./dom.js";
import { byId, levels, piece, artwork } from "./levels.js";
import { choose } from "./model.js";
import { painting, trace, place } from "./painting.js";
import { glassChord } from "./audio.js";

export function puzzle(state, current, actions) {
  const level = byId(current.id);
  const { space, board } = painting(level);
  const controls = element("section", "controls");
  const message = element("p", "instruction", "Choose the missing piece");
  message.setAttribute("role", "status");
  const choices = element("div", "choices");
  const footer = element("div", "row");
  const answer = current.order.map(shape => {
    const item = button("", () => select(shape, item), "choice");
    item.dataset.shape = shape;
    item.setAttribute("aria-label", shape + " piece");
    item.append(image(piece(level, shape)), element("span", "shape-name", shape));
    choices.append(item);
    return item;
  });
  const pause = button("Pause", actions.pause);
  const hint = button("Hint", showHint);
  footer.append(pause, hint);
  controls.append(message, choices, footer);
  const index = levels.indexOf(level) + 1;
  frame("split puzzle", header("Moonlit Glass", "Window " + index + " of 12 • " + level.title),
    space, controls);
  const preload = new Image();
  preload.src = artwork(level, true);
  if (current.hinted) showHint();

  function showHint() {
    if (current.solved || actions.paused()) return;
    current.hinted = true;
    actions.save();
    message.textContent = "Look for the " + level.answer;
    answer.find(item => item.dataset.shape === level.answer).classList.add("hinted");
  }

  function select(shape, item) {
    if (actions.paused()) return;
    const result = choose(state, current, shape);
    if (result === "ignored") return;
    if (result === "wrong") {
      message.textContent = "Try another shape";
      trace(board, level);
      return;
    }
    actions.save();
    for (const choice of answer) choice.disabled = true;
    hint.disabled = true;
    message.textContent = "Beautifully done!";
    glassChord(state.settings);
    let cancel = () => {};
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      cancel();
      actions.clearReveal();
      actions.complete(true);
    }
    actions.setReveal(finish);
    cancel = place(board, level, item.querySelector("img"), reduced(state.settings), finish);
  }
}
