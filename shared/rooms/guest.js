import { receive, send } from "./transport.js";
import { seatKey } from "./invites.js";

export function joinRoom({ createPeer, id, name, onState, onStatus }) {
  const key = seatKey(id);
  let active, retry, closed = false, failures = 0;
  function connect() {
    const peer = createPeer();
    let channel, heartbeat, deadline, syncing = true;
    function dispose() {
      active = null;
      clearTimeout(deadline);
      clearInterval(heartbeat);
      peer.destroy();
    }
    function lost(reason) {
      if (active?.dispose !== dispose) return;
      dispose();
      if (reason || ++failures >= 4) {
        onStatus(reason || "failed");
        return;
      }
      onStatus("reconnecting");
      retry = setTimeout(connect, failures * 1500);
    }
    function extendDeadline() {
      clearTimeout(deadline);
      deadline = setTimeout(() => lost(), 15000);
    }
    active = { dispose, input: value => send(channel, { type: "input", value }) };
    extendDeadline();
    peer.on("error", () => { if (!channel?.open) lost(); });
    peer.on("connection", unwanted => unwanted.close());
    peer.on("open", () => {
      if (closed || active?.dispose !== dispose || channel) return;
      channel = peer.connect(id, { serialization: "raw", reliable: true });
      if (!channel) return lost();
      channel.on("error", () => lost());
      channel.on("close", () => lost());
      channel.on("open", () => {
        if (active?.dispose !== dispose) return;
        send(channel, { type: "join", key, name });
        heartbeat = setInterval(() => send(channel, { type: "ping" }), 4000);
      });
      receive(channel, packet => {
        if (active?.dispose !== dispose) return;
        if (packet.type === "end" || packet.type === "full") return lost(packet.type);
        if (packet.type === "pong" && !syncing) extendDeadline();
        if (packet.type !== "state") return;
        syncing = false;
        extendDeadline();
        failures = 0;
        onState(packet.value);
      });
    });
  }
  connect();
  return {
    input(value) { active?.input(value); },
    close() {
      closed = true;
      clearTimeout(retry);
      active?.dispose();
    }
  };
}
