import { chooseBotMove } from "./bot-move.js";
import { createPlayback } from "./playback.js";
import { describeMotion } from "./turn-motion.js";
import { animateMove, finishMotion, settled } from "./motion.js";
import { resultCue } from "./result-feedback.js";

export async function computeSpectatorTurn(engine, config, snapshot) {
  const board = snapshot.board;
  const moves = await engine.call("moves", {board});
  const skill = board.turn === 0 ? config.blackSkill : config.whiteSkill;
  const { variant, record } = config;
  const info = await chooseBotMove(engine, {board, moves, skill, variant, record});
  const next = await engine.call("apply", {board, move:info.move});
  const result = await engine.call("result", {board:next});
  return {board:next, last:info.move, info, result};
}

export function createSpectator(game, engine, render, sound, fail, options={}) {
  const initial = {board:game.board, result:"ongoing"};
  const compute=game.replay?null:item=>computeSpectatorTurn(engine,game,item);
  const playback = createPlayback(initial, compute,
    (snapshot, state, animate) => {
      const motion = animate && snapshot.last
        ? describeMotion(game, snapshot.last, snapshot.last.path) : null;
      if (animate || snapshot.board !== game.board || !state.playing) finishMotion();
      game.board = snapshot.board;
      game.last = snapshot.last;
      game.info = snapshot.info;
      game.playback = state;
      game.snapshot = snapshot;
      game.finished = state.finished;
      game.busy = true;
      game.status = state.finished
        ? snapshot.result === "ongoing" ? "archiveEnd" : snapshot.result === "draw" ? "draw" : snapshot.result+"Won"
        : state.thinking ? "arenaThinking" : state.playing ? "arenaTurn" : "paused";
      render();
      if (motion) {
        animateMove({...motion, rate:state.speed}, sound);
        if (state.finished && snapshot.result!=="ongoing") void settled().then(() => {
          if (!playback.state().closed && game.playback.index === state.index) sound(resultCue(game.status));
        });
      }
    }, fail, options);
  if(game.replay)playback.first();
  else if(options.autoPlay===false)playback.pause();
  else playback.resume();
  return playback;
}
