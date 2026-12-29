import { connectionConfig, loadRelays } from "./ice.js";

// Only open a signaling connection after the user asks to play or share.
export async function preparePeer() {
  if (!globalThis.RTCPeerConnection) throw new Error("unsupported");
  const [relays] = await Promise.all([loadRelays(), import("../vendor/peerjs-1.5.5/peerjs.min.js")]);
  const { Peer, util } = window.peerjs;
  const config = connectionConfig(util.defaultConfig, relays);
  return id => new Peer(id, { secure: true, config });
}

export function send(channel, data) {
  if (!channel?.open) return;
  try { channel.send(JSON.stringify(data)); }
  catch { channel.close(); }
}

export function receive(channel, onMessage) {
  channel.on("data", raw => {
    if (typeof raw !== "string" || raw.length > 8192) return;
    let packet;
    try { packet = JSON.parse(raw); } catch { return; }
    if (packet && typeof packet.type === "string") onMessage(packet);
  });
}

// Keep active data channels alive while the signaling service reconnects.
export function maintainSignal(peer, onStatus) {
  let retry;
  peer.on("open", () => {
    clearTimeout(retry);
    onStatus("ready");
  });
  peer.on("disconnected", () => {
    if (peer.destroyed) return;
    onStatus("reconnecting");
    clearTimeout(retry);
    retry = setTimeout(() => {
      if (!peer.destroyed && peer.disconnected) peer.reconnect();
    }, 3000);
  });
  peer.on("close", () => clearTimeout(retry));
}
