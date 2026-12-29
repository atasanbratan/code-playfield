import { captureFrame, restoreFrame, validFrame } from "../archive-codec.js";
import { matchingMove } from "../move-path.js";

export function playerName(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\p{Cc}\p{Cf}]/gu, "").trim().slice(0, 20);
}

export function currentPosition(game) {
  const index = game.playback?.index ?? game.record?.frames.length - 1;
  const frame = game.snapshot ? captureFrame(game.snapshot) : game.record?.frames[index];
  if (!frame) return null;
  const { board, last, result } = frame;
  const hostName = playerName(game.hostName);
  const guestName = playerName(game.guestName);
  const bots = [0, 1].map(side => game.mode === "spectator" || game.mode === "ai" && side !== game.human);
  return { variant: game.variant, host: game.human, index, board, last, result, hostName, guestName, bots };
}

export function readPosition(data) {
  if (!data || !["english", "russian"].includes(data.variant) || ![0, 1].includes(data.host)) return;
  if (![data.index, data.round].every(value => Number.isSafeInteger(value) && value >= 0)) return;
  if (!validFrame(data, data.index) || !data.index && data.last) return;
  if (data.last && (data.last.path.length > 32 || data.last.captures.length > 12)) return;
  const { board, last, result } = restoreFrame(data);
  const bots = [0, 1].map(side => data.bots?.[side] === true);
  const hostName = playerName(data.hostName);
  const guestName = playerName(data.guestName);
  return {
    board, last, result, variant: data.variant, host: data.host, index: data.index, round: data.round,
    hostName, guestName, bots
  };
}

export function acceptMove(game, round, input) {
  if (!game?.online || game.busy || game.failed || game.finished || !game.connected) return;
  if (game.board.turn === game.human || input?.round !== round) return;
  if (input.index !== game.record.frames.length - 1 || !Array.isArray(input.path)) return;
  return matchingMove(game.moves, input.path);
}

export function canSelect(game) {
  if (game.busy || game.watching) return false;
  return !game.online || (game.connected && game.board?.turn === game.human);
}
