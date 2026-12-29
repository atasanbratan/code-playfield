// Public, revocable lookup for this single Metered credential. Never use a workspace secret here.
const browserKey = "ef2ec4c8fd4c52f9b1e0aa7c67fe889f8c4a";
const endpoint = "https://atasan.metered.live/api/v1/turn/credentials?apiKey=" + browserKey;
const stun = "stun:stun.relay.metered.ca:80";
const routes = new Set([
  "turn:global.relay.metered.ca:80",
  "turn:global.relay.metered.ca:443",
  "turn:global.relay.metered.ca:80?transport=tcp",
  "turns:global.relay.metered.ca:443?transport=tcp"
]);

// Keep provider credentials attached only to the approved relay destinations.
export function relayServers(entries) {
  const servers = new Map();
  if (!Array.isArray(entries)) return [];
  for (const entry of entries) {
    const { urls, username, credential } = entry ?? {};
    if (typeof username !== "string" || !username || typeof credential !== "string" || !credential) continue;
    for (const url of Array.isArray(urls) ? urls : [urls]) {
      if (routes.has(url)) servers.set(url, { urls: url, username, credential });
    }
  }
  return [...servers.values()];
}

export async function loadRelays(request = fetch, timeout = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await request(endpoint, {
      signal: controller.signal,
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store"
    });
    return response.ok ? relayServers(await response.json()) : [];
  } catch {
    // A timeout, revoked key or bad response must not prevent a direct connection.
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function connectionConfig(defaults, relays) {
  return { ...defaults, iceServers: [...defaults.iceServers, { urls: stun }, ...relays] };
}
