import { canSelect } from "./online/protocol.js";
import { matchingMove, nextHops } from "./move-path.js";
import { finishMotion, animateMove } from "./motion.js";
import { describeMotion } from "./turn-motion.js";
import { mandatoryPrefix, captureHops, landingSources } from "./capture-focus.js";

export function selectSquare(game, square, sound, render, commit) {
  if (!game || !canSelect(game)) return;
  const { moves } = game;
  if (!game.prefix.length) {
    const sources = landingSources(captureHops(moves), square);
    if (sources.length === 1) game.prefix = sources;
  }

  const prefix = game.prefix;
  if (prefix.length && nextHops(moves, prefix).includes(square)) {
    finishMotion();
    prefix.push(square);
    const move = matchingMove(moves, prefix);
    const chosen = move ?? moves.find(candidate => prefix.every((step, i) => candidate.path[i] === step));
    const motion = describeMotion(game, chosen, prefix.slice(-2));
    if (move) return commit(move, motion);

    game.status = "continue";
    render();
    animateMove(motion, sound);
    return;
  }

  if (prefix.length < 2) {
    finishMotion();
    const valid = moves.some(move => move.from === square);
    game.prefix = valid ? [square] : mandatoryPrefix(moves);
    if (valid) sound("select");
    render();
  }
}
