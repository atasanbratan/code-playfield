import { describeMotion } from "../turn-motion.js";
import { animateMove, finishMotion } from "../motion.js";
import { createEngine } from "../worker-client.js";
import { mandatoryPrefix } from "../capture-focus.js";
import { nextTurn } from "../session.js";
import { readPosition } from "./protocol.js";

export function remoteMatch(watching, { enter, render, sound }) {
  const game = { mode: "local", online: !watching, watching, remote: true, moves: [], prefix: [] };
  const engine = watching ? null : createEngine();
  let generation = 0;

  async function update(packet) {
    const position = readPosition(packet);
    if (!position) return;
    const { board, last, result, variant, index, round, host } = position;
    const first = !game.board;
    const token = ++generation;
    const advance = game.round === round && game.index + 1 === index;
    const motion = advance && last ? describeMotion(game, last, last.path) : null;
    finishMotion();
    const human = watching ? host : 1 - host;
    Object.assign(game, {
      ...position, human, connected: true, status: "turn",
      finished: result !== "ongoing", busy: true, moves: [], prefix: [], connection: "ready"
    });
    if (first) enter(game);
    if (game.finished) game.status = result === "draw" ? "draw" : result + "Won";
    render();
    if (motion) animateMove(motion, sound);
    if (watching || game.finished || board.turn !== human) return;
    try {
      await engine.call("variant", { name: variant });
      const moves = await engine.call("moves", { board });
      if (token !== generation) return;
      game.moves = moves;
      Object.assign(game, nextTurn(game, result, false));
      game.prefix = mandatoryPrefix(moves);
    } catch {
      if (token !== generation) return;
      game.status = "error";
    }
    render();
  }

  return {
    game, update,
    disconnect(status) {
      generation++;
      game.connected = false;
      game.busy = true;
      game.connection = status;
      if (game.board) render();
    },
    close() {
      generation++;
      engine?.close();
    }
  };
}
