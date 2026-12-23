// History stays on this device and is independent of offline game files.
const KEY = "code-playfield-recent-games";
export const RECENT_LIMIT = 6;
const validId = id => typeof id === "string" && /^[a-z0-9-]+$/.test(id);
const validTime = time => Number.isFinite(time) && time >= 0 && time <= 8640000000000000;

export function readRecent(storage) {
  try {
    storage ??= globalThis.localStorage;
    const records = JSON.parse(storage.getItem(KEY) || "[]");
    if (!Array.isArray(records)) return [];
    const seen = new Set();
    return records.filter(entry => {
      if (!validId(entry?.id) || !validTime(entry.time) || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    }).slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

export function recordRecent(id, storage, time = Date.now()) {
  if (!validId(id) || !validTime(time)) return;
  try {
    storage ??= globalThis.localStorage;
    const records = [{ id, time }, ...readRecent(storage).filter(entry => entry.id !== id)];
    storage.setItem(KEY, JSON.stringify(records.slice(0, RECENT_LIMIT)));
  } catch {
    // Private browsing or storage quotas must never interrupt gameplay.
  }
}
