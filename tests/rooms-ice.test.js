import { test } from "node:test";
import assert from "node:assert/strict";
import { connectionConfig, loadRelays, relayServers } from "../shared/rooms/ice.js";

const globalHost = "global.relay.metered.ca";
const routes = [
  "turn:" + globalHost + ":80",
  "turn:" + globalHost + ":80?transport=tcp",
  "turn:" + globalHost + ":443",
  "turns:" + globalHost + ":443?transport=tcp"
];
const credentials = { username: "test-user", credential: "fixture" };
const defaults = {
  sdpSemantics: "unified-plan",
  iceServers: [{ urls: "stun:discovery.example" }, { urls: ["turn:relay.example"], ...credentials }]
};

test("online rooms retain PeerJS options and add all Metered transports without mutating defaults", async () => {
  const relays = await loadRelays(async (url, options) => {
    assert.equal(new URL(url).hostname, "atasan.metered.live");
    assert.equal(options.cache, "no-store");
    assert.equal(options.credentials, "omit");
    return Response.json(routes.map(urls => ({ urls, ...credentials })));
  });
  const config = connectionConfig(defaults, relays);
  assert.equal(config.sdpSemantics, defaults.sdpSemantics);
  assert.equal(defaults.iceServers.length, 2);
  assert.deepEqual(config.iceServers.slice(0, 2), defaults.iceServers);
  assert.deepEqual(config.iceServers[2], { urls: "stun:stun.relay.metered.ca:80" });
  assert.deepEqual(config.iceServers.slice(3), routes.map(urls => ({ urls, ...credentials })));
});

test("malformed responses and unknown relay hosts cannot introduce extra destinations", () => {
  const urls = [routes[0], "turn:other.example:80", routes[0], "stun:other.example"];
  const servers = relayServers([
    null, { urls: routes[1] }, { urls: routes[2], username: "x", credential: {} },
    { urls, ...credentials, extra: true }
  ]);
  assert.deepEqual(servers, [{ urls: routes[0], ...credentials }]);
  assert.deepEqual(relayServers({ error: "expired" }), []);
});

test("expired, offline, invalid and hanging lookups fall back to the existing ICE servers", async () => {
  for (const request of [
    async () => new Response(null, { status: 403 }),
    async () => { throw new TypeError("offline"); },
    async () => new Response("invalid JSON"),
    (_, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)))
  ]) {
    const relays = await loadRelays(request, 5);
    assert.deepEqual(relays, []);
    assert.deepEqual(connectionConfig(defaults, relays).iceServers.slice(0, 2), defaults.iceServers);
  }
});
