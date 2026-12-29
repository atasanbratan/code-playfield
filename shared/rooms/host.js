import { maintainSignal, receive, send } from "./transport.js";

// Each endpoint has one fixed capability. Incoming packets never choose the role.
export function hostRoom({ createPeer, id, capacity, onStatus, onCount, onInput }) {
  const peer = createPeer(id);
  const members = new Set();
  let reserved, latest, closed = false;
  const status = value => { if (!closed) onStatus(value); };
  maintainSignal(peer, status);
  const startup = setTimeout(() => {
    if (!peer.open) status("failed");
  }, 15000);
  peer.on("open", () => clearTimeout(startup));
  peer.on("error", error => {
    if (!peer.open && error.type !== "network") status("failed");
  });
  peer.on("connection", channel => {
    let timeout;
    function resetTimeout() {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        remove();
        channel.close();
      }, 20000);
    }
    resetTimeout();
    function remove() {
      clearTimeout(timeout);
      if (members.delete(channel) && !closed) onCount(members.size);
    }
    channel.on("close", remove);
    channel.on("error", () => {
      remove();
      channel.close();
    });
    channel.on("open", () => {
      if (channel.serialization !== "raw" || closed) return channel.close();
      receive(channel, packet => {
        if (closed) return;
        if (members.has(channel)) {
          if (packet.type === "ping") {
            resetTimeout();
            send(channel, { type: "pong" });
          }
          if (packet.type === "input" && onInput && !onInput(packet.value)) {
            if (latest) send(channel, latest);
          }
          return;
        }
        if (packet.type !== "join") return;
        const key = packet.key;
        const reclaim = onInput && reserved && reserved === key;
        const invalidSeat = onInput && (typeof key !== "string" || key.length !== 26 || reserved && !reclaim);
        if (invalidSeat || (!reclaim && members.size >= capacity)) {
          send(channel, { type: "full" });
          return;
        }
        // A refresh can reconnect before the old WebRTC channel times out.
        if (reclaim) {
          for (const old of members) {
            members.delete(old);
            send(old, { type: "end" });
            old.close();
          }
        }
        resetTimeout();
        if (onInput) reserved = key;
        members.add(channel);
        const prior = latest;
        onCount(members.size, packet.name);
        if (latest && prior === latest) send(channel, latest);
      });
    });
  });
  return {
    publish(value) {
      latest = { type: "state", value };
      for (const channel of members) send(channel, latest);
    },
    close() {
      closed = true;
      clearTimeout(startup);
      for (const channel of members) send(channel, { type: "end" });
      members.clear();
      peer.destroy();
    }
  };
}
