import { legalMoves } from "./matches.js";

export const restorations = [
  { id: "gate", name: "Sun Gate", threshold: 1, icon: "key", detail: "The forgotten entrance opens." },
  { id: "garden", name: "Moon Garden", threshold: 5, icon: "fragment", detail: "Life returns to the stone." },
  { id: "fountain", name: "Celestial Fountain", threshold: 10, icon: "crystal",
    detail: "The first sacred waters flow." },
  { id: "roost", name: "Guardian Roost", threshold: 15, icon: "feather", detail: "A home for the awakened owl." },
  { id: "library", name: "Rune Archive", threshold: 20, icon: "book", detail: "The lost knowledge is restored." },
  { id: "observatory", name: "Observatory", threshold: 30, icon: "compass", detail: "The eclipse wheel turns again." }
];

export const stages = [
  { name: "Dormant", threshold: 0, power: "The owl watches." },
  { name: "Awakened", threshold: 1, power: "Reveals a helpful move." },
  { name: "Enchanted", threshold: 10, power: "One directional gemstone gift per chamber." },
  { name: "Ascended", threshold: 20, power: "One prismatic gemstone gift per chamber." },
  { name: "Celestial", threshold: 30, power: "Two enchanted gemstones in one gift." }
];
export const stars = profile => Object.keys(profile.wins).length;

export function guardianStage(profile) {
  return stages.findLast(stage => stars(profile) >= stage.threshold);
}
export const restored = (profile, site) => stars(profile) >= site.threshold;

export function chooseStyle(profile, id, style) {
  const site = restorations.find(item => item.id === id);
  if (!site || !restored(profile, site) || !["gold", "azure"].includes(style)) return false;
  profile.styles ??= {};
  profile.styles[id] = style;
  return true;
}
export const styleOf = (profile, id) => profile.styles?.[id] === "azure" ? "azure" : "gold";

const collections = [
  ["Eyes of the Sun", "Eye", "crystal"], ["Forgotten Regalia", "Crown seal", "coin"],
  ["Celestial Stones", "Starstone", "fragment"], ["Golden Masks", "Mask seal", "chest"],
  ["Moon Priestess", "Moon charm", "feather"], ["Astronomer's Kit", "Dial", "compass"]
];
const rarities = ["common", "uncommon", "rare", "epic", "legendary"];
export function collection(index, profile) {
  const [name, itemName, icon] = collections[index];
  return { name, items: rarities.map((rarity, i) => {
    const level = index * 5 + i + 1;
    return { level, name: itemName + " " + (i + 1), icon, rarity, found: Boolean(profile.wins[level]) };
  }) };
}
export const collectionCount = collections.length;

export function giftAvailable(profile) {
  return stars(profile) >= 10 && profile.active?.status === "playing" && !profile.active.guardianUsed;
}

export function useGift(profile) {
  if (!giftAvailable(profile)) return null;
  const game = profile.active;
  const candidates = [...new Set(legalMoves(game.board).flat())].filter(i => game.board[i]?.length === 1);
  if (!candidates.length) return null;
  const count = stars(profile);
  const chosen = candidates.slice(0, count >= 30 ? 2 : 1);
  for (const [i, index] of chosen.entries()) {
    const kind = count >= 20 ? (i === 0 ? "p" : "h") : "h";
    game.board[index] += kind;
  }
  game.guardianUsed = true;
  return chosen;
}
