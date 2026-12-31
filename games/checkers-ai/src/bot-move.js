import { varyOpening } from "./opening.js";

export async function chooseBotMove(engine, game, random = Math.random, now = () => performance.now()) {
  const { skill, board, moves } = game;
  if (skill !== 1) {
    const opts = { skillLevel: skill, maxDepth: 24, maxTimeMs: 150 + skill * 55 };
    const search = await engine.call("best", { board, opts });
    return varyOpening(game, search, random);
  }

  // Practice already samples every legal move, including the opening.
  const start = now();
  if (!moves.length) throw new Error("No legal practice move");
  const move = moves[Math.floor(random() * moves.length)];
  return { move, depth: 0, nodes: 0, elapsed: now() - start };
}
