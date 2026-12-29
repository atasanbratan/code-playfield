import { mandatoryPrefix } from "../capture-focus.js";
import { hostRoom } from "../../../../shared/rooms/host.js";
import { createInvite, roomId } from "../../../../shared/rooms/invites.js";
import { acceptMove, currentPosition, playerName } from "./protocol.js";

export const namespace = "cp-checkers-v1";

export function createBroadcast({ current, apply, changed }) {
  const rooms = new Map();
  let round = 0, previous, position;

  function publish(game, force = false) {
    const index = game.playback?.index ?? game.record?.frames.length - 1;
    if (!rooms.size || !game.board || (!force && previous === game && index === position?.index)) return;
    const next = currentPosition(game);
    if (!next) return;
    if (previous !== game) round++;
    previous = game;
    position = { ...next, round };
    for (const room of rooms.values()) room.channel.publish(position);
  }

  function input(value) {
    const game = current();
    const move = acceptMove(game, round, value);
    if (!move) return false;
    apply(move);
    return true;
  }

  function open(role, createPeer) {
    stop(role);
    const invite = createInvite(role);
    const room = { invite, count: 0, status: "connecting" };
    const player = role === "play";
    room.channel = hostRoom({
      createPeer, id: roomId(namespace, invite), capacity: player ? 1 : 5,
      onInput: player ? input : null,
      onStatus(status) {
        room.status = status;
        changed();
      },
      onCount(count, name) {
        room.count = count;
        if (player) {
          const game = current();
          game.connected = count === 1;
          if (game.connected) {
            game.guestName = playerName(name) || game.guestName;
            publish(game, true);
          }
          if (game.connected && !game.busy && game.board?.turn === game.human && !game.prefix.length) {
            game.prefix = mandatoryPrefix(game.moves);
          }
        }
        changed();
      }
    });
    rooms.set(role, room);
    if (position) room.channel.publish(position);
    publish(current());
    changed();
  }

  function stop(role) {
    rooms.get(role)?.channel.close();
    rooms.delete(role);
    if (role === "play" && current()) current().connected = false;
    if (!rooms.size) previous = position = null;
  }

  return {
    open, stop, publish,
    get: role => rooms.get(role),
    close() {
      for (const role of rooms.keys()) stop(role);
    }
  };
}
