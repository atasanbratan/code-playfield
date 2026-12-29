import { test } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { hostRoom } from "../shared/rooms/host.js";
import { createInvite, parseInvite, inviteLink, roomId } from "../shared/rooms/invites.js";

test("short TV codes and player invitations are distinct and portable across subpaths", () => {
  const watch = createInvite("watch");
  const player = createInvite("play");
  assert.equal(watch.code.length, 6);
  assert.equal(player.code.length, 10);
  assert.deepEqual(parseInvite("watch", watch.code.toLowerCase()), watch);
  assert.equal(parseInvite("play", watch.code), null);
  assert.equal(parseInvite("watch", player.code), null);
  assert.equal(parseInvite("watch", "123456"), null);
  assert.notEqual(roomId("a", player), roomId("b", player));
  const link = inviteLink(watch, "https://example.com/site/game/?capture#play=example");
  assert.equal(link, "https://example.com/site/game/#watch=" + watch.code);
});

function fixture(t, onInput) {
  const peer = new EventEmitter();
  const counts = [];
  const channels = [];
  peer.destroy = () => channels.forEach(channel => channel.close());
  const host = hostRoom({
    createPeer: () => peer, id: "test", capacity: 1, onInput,
    onStatus() {}, onCount: count => counts.push(count)
  });
  peer.emit("open");
  t.after(() => host.close());
  function connect(key) {
    const channel = new EventEmitter();
    channels.push(channel);
    const messages = [];
    channel.open = true;
    channel.serialization = "raw";
    channel.send = data => messages.push(JSON.parse(data));
    channel.close = () => channel.emit("close");
    peer.emit("connection", channel);
    channel.emit("open");
    channel.emit("data", JSON.stringify({ type: "join", key }));
    return { channel, messages };
  }
  return { host, counts, connect };
}

test("late viewers get the latest snapshot, cannot become players and respect the room cap", t => {
  const { host, counts, connect } = fixture(t);
  host.publish(1);
  host.publish(2);
  const { channel, messages } = connect();
  channel.emit("data", "invalid");
  channel.emit("data", JSON.stringify({ type: "input", role: "play", value: "move" }));
  assert.deepEqual(messages, [{ type: "state", value: 2 }]);
  assert.equal(connect().messages[0].type, "full");
  host.publish(3);
  assert.equal(messages.at(-1).value, 3);
  channel.close();
  assert.deepEqual(counts, [1, 0]);
});

test("the player's reconnect token reserves their seat and rejected inputs trigger resync", t => {
  const inputs = [];
  const { host, connect } = fixture(t, value => {
    inputs.push(value);
    return false;
  });
  host.publish("current");
  const key = "A".repeat(26);
  const first = connect(key);
  first.channel.emit("data", JSON.stringify({ type: "input", value: 9 }));
  assert.deepEqual(inputs, [9]);
  assert.equal(first.messages.length, 2);
  const replacement = connect(key);
  assert.equal(replacement.messages[0].value, "current");
  assert.equal(first.messages.at(-1).type, "end");
  replacement.channel.close();
  assert.equal(connect("B".repeat(26)).messages[0].type, "full");
  assert.equal(connect(key).messages[0].value, "current");
});
