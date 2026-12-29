const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const lengths = { play: 10, watch: 6 };

export function randomCode(length) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, byte => alphabet[byte % alphabet.length]).join("");
}

export function createInvite(role) {
  return { role, code: randomCode(lengths[role]) };
}

export function parseInvite(role, value) {
  const code = value.toUpperCase().replace(/[\s-]/g, "");
  if (!Object.hasOwn(lengths, role) || code.length !== lengths[role]) return null;
  return [...code].every(char => alphabet.includes(char)) ? { role, code } : null;
}

export function roomId(namespace, { role, code }) {
  return [namespace, role, code].join("-");
}

export function inviteLink(invite, address = location.href) {
  const url = new URL(address);
  url.search = "";
  url.hash = invite.role + "=" + invite.code;
  return url.href;
}

export function seatKey(id) {
  const key = "playfield-seat:" + id;
  const token = randomCode(26);
  try {
    const stored = sessionStorage.getItem(key);
    if (stored) return stored;
    sessionStorage.setItem(key, token);
  } catch { /* The current page can still reconnect. */ }
  return token;
}
