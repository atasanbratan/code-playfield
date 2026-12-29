import { $, t } from "../locale.js";
import { settings, showMatch } from "../menu.js";
import { joinRoom } from "../../../../shared/rooms/guest.js";
import { roomId } from "../../../../shared/rooms/invites.js";
import { preparePeer } from "../../../../shared/rooms/transport.js";
import { createBroadcast, namespace } from "./broadcast.js";
import { playerName } from "./protocol.js";
import { remoteMatch } from "./remote.js";
import { setupDialog } from "./dialog.js";
import { presentRoom, setupScreen } from "./display.js";

export function setupRooms(hooks) {
  const screen = setupScreen();
  const broadcast = createBroadcast({ ...hooks, changed: hooks.render });
  let guest, remote, invite, attempt = 0;
  const dialog = setupDialog({
    setup, share, create, join, cancel: () => { if (!remote?.game.board) leave(); },
    get: broadcast.get, isOnline: () => Boolean(hooks.current()?.online),
    stop() {
      attempt++;
      broadcast.stop("watch");
      $("room").close();
      screen(Boolean(broadcast.get("play")));
      hooks.render();
    }
  });

  function setup(role) {
    dialog.show(role, false);
    $("room-variant").value = settings.variant;
  }

  async function share(role, retry = false) {
    const ticket = ++attempt;
    dialog.show(role, true);
    dialog.refresh();
    if (!retry && broadcast.get(role)) return;
    try {
      const createPeer = await preparePeer();
      if (ticket !== attempt) return;
      broadcast.open(role, createPeer);
      screen(true);
    } catch (error) {
      $("room-status").textContent = t(error.message === "unsupported" ? "unsupported" : "failed");
      $("room-retry").hidden = false;
    }
  }

  function create(variant, side) {
    leave();
    const human = side === "random" ? Math.floor(Math.random() * 2) : Number(side);
    showMatch();
    const hostName = playerName($("player-name").value);
    hooks.start({ hostName, variant, mode: "local", human, online: true, connected: false });
    void share("play");
  }

  function leave() {
    attempt++;
    guest?.close();
    guest = null;
    remote?.close();
    remote = null;
    broadcast.close();
    screen(false);
  }

  async function join(next) {
    guest?.close();
    invite = next;
    const ticket = ++attempt;
    $("room-status").textContent = t("connecting");
    if (!remote?.game.board) {
      remote?.close();
      remote = remoteMatch(next.role === "watch", hooks);
    } else remote.disconnect("connecting");
    try {
      const createPeer = await preparePeer();
      if (ticket !== attempt) return;
      guest = joinRoom({
        createPeer, id: roomId(namespace, next),
        name: next.role === "play" ? playerName($("player-name").value) : undefined,
        onState: value => {
          void remote.update(value);
          if (remote.game.board) {
            $("room").close();
            screen(true);
          }
        },
        onStatus: status => {
          remote.disconnect(status);
          $("room-status").textContent = t(status);
        }
      });
    } catch (error) {
      $("room-status").textContent = t(error.message === "unsupported" ? "unsupported" : "failed");
      remote.disconnect("failed");
    }
  }

  $("retry-room").onclick = () => join(invite);
  $("share-live").onclick = () => share(hooks.current()?.online && !broadcast.get("play")?.count ? "play" : "watch");
  window.addEventListener("pagehide", () => {
    const active = Boolean(guest || broadcast.get("play") || broadcast.get("watch"));
    leave();
    if (active) window.addEventListener("pageshow", () => location.reload(), { once: true });
  });
  window.addEventListener("hashchange", () => {
    if (/^#(play|watch)(=|$)/.test(location.hash)) location.reload();
  });
  const [role, code] = location.hash.slice(1).split("=");
  if (role === "play" || role === "watch") {
    setTimeout(() => {
      setup(role);
      if (code) {
        $("room-code").value = code;
        $("host-options").hidden = true;
        $("join-room").focus();
      }
    });
  }
  return {
    exit() {
      if ((guest || broadcast.get("play") || broadcast.get("watch")) && !confirm(t("leave"))) return false;
      leave();
      return true;
    },
    submit(game, move) {
      game.busy = true;
      game.prefix = [];
      guest.input({ path: move.path, index: game.index, round: game.round });
      hooks.render();
    },
    render(game) {
      if (!game.remote) broadcast.publish(game);
      presentRoom(game, broadcast);
      dialog.refresh();
    }
  };
}
