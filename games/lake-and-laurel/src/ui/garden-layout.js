// Where everything stands. Each copy is [centre x, ground y, width] in percent of the painted scene.
// Ground y also decides what stands in front of what.
export const LAYOUT = {
  lighthouse: { art: "garden-lighthouse", portrait: [[53, 42.9, 9]], landscape: [[40, 47, 5.5]] },
  sailboat: { art: "garden-sailboat", portrait: [[29, 45.7, 13]], landscape: [[57, 53.6, 8]] },
  garland: { art: "garland", portrait: [[23, 48.5, 46], [78, 48.5, 46], [87, 42, 20]],
    landscape: [[23, 57, 46], [76.5, 57, 47], [80, 46.4, 15]] },
  sunflowers: { art: "garden-sunflower", portrait: [[18, 49.6, 9], [27, 49.9, 10], [36, 49.6, 9]],
    landscape: [[9.5, 58, 5], [38.5, 58.4, 5.4], [43, 58, 5]] },
  irises: { art: "garden-iris", portrait: [[59, 49.8, 7], [66, 50.1, 7.6], [88, 50, 7]],
    landscape: [[54.5, 58.2, 4.6], [59, 58.6, 5], [63.5, 58.2, 4.6]] },
  "lemon-tree": { art: "lemon-tree", portrait: [[7, 54, 19]], landscape: [[4.8, 64, 12]] },
  "cherry-tree": { art: "cherry-tree", portrait: [[94, 54, 19]], landscape: [[95, 64, 12]] },
  bench: { art: "bench", portrait: [[24, 61.5, 40]], landscape: [[23, 72, 26]] },
  robin: { art: "garden-robin", portrait: [[39.5, 49.6, 11]], front: [62, 73], landscape: [[33.2, 48, 6.5]] },
  teapot: { art: "garden-teapot", portrait: [[13.5, 56.6, 9]], front: [62, 73], landscape: [[16, 61.4, 6]] },
  honey: { art: "garden-honey", portrait: [[22, 56.6, 6]], front: [62, 73], landscape: [[21.5, 61.4, 3.8]] },
  violin: { art: "garden-violin", portrait: [[41.5, 63, 9]], landscape: [[36, 74, 6]] },
  fountain: { style: "fountain", portrait: [[78, 63, 38]], landscape: [[78, 74, 25]] },
  goldfish: { art: "garden-goldfish", portrait: [[72, 58.8, 8]], front: [64, 75], landscape: [[74, 67, 5]] },
  roses: { style: "roses", portrait: [[9, 68, 19]], landscape: [[8, 78, 13]] },
  "watering-can": { art: "garden-watering-can", portrait: [[93, 67.4, 10]], landscape: [[18.6, 79, 6]] },
  poppies: { art: "garden-poppy", portrait: [[34, 69.2, 7], [38.5, 71.4, 7], [32, 72, 6.4]],
    landscape: [[30, 80, 4.6], [33.5, 83, 5], [27.5, 84, 4.4]] },
  strawberries: { art: "garden-strawberry", portrait: [[82, 73, 6.4], [88, 74.6, 7], [81, 76, 6]],
    landscape: [[70, 84, 4.2], [74, 87, 4.6], [70.5, 90, 4.2]] },
  shells: { art: "garden-shell", portrait: [[70.5, 69.4, 5], [75.5, 70.6, 4], [69.5, 72, 4]],
    landscape: [[60, 73, 2.8], [63.5, 76, 3.2], [62, 80, 2.8]] },
  ladybug: { art: "garden-ladybug", portrait: [[51, 71, 4.6]], landscape: [[50, 80, 2.6]] },
  vine: { art: "grape-tree", portrait: [[73, 76, 16]], landscape: [[17, 97, 11]] },
  bicycle: { art: "bicycle", portrait: [[16, 77.5, 30]], landscape: [[88, 93, 18]] },
  oak: { art: "oak-tree", portrait: [[92, 78, 19]], landscape: [[5, 98, 13]] },
  butterflies: { art: "garden-butterfly", portrait: [[14, 59, 6], [34, 46, 4.6], [61, 57, 5]], front: [85, 85],
    landscape: [[12, 63, 3.6], [41, 52, 3], [66, 59, 3.2]] },
};

// "front" overrides that order for things resting on something else: [portrait, landscape].
// The companion picks a different place on each visit. "needs" waits for that restoration.
export const CAT_SPOTS = [
  { portrait: [62, 68.5, 16], landscape: [65, 79, 9.5] },
  { portrait: [47, 66, 14], landscape: [42, 78, 8.6] },
  { portrait: [33, 57.4, 12], landscape: [28.5, 62.4, 8], needs: "bench", front: [63, 74] },
  { portrait: [53, 74.5, 17], landscape: [38, 84, 9.5], gardenOnly: true },
];

export const GIFT_SPOT = { portrait: [50, 63.4, 10], landscape: [49.5, 71, 5.4], front: [80, 80] };

export function place(node, spot, index = 0) {
  const portrait = Array.isArray(spot.portrait[0]) ? spot.portrait[index] : spot.portrait;
  const landscape = Array.isArray(spot.landscape[0]) ? spot.landscape[index] : spot.landscape;
  for (const [key, [x, y, width], front] of [["p", portrait, spot.front?.[0]], ["l", landscape, spot.front?.[1]]]) {
    node.style.setProperty("--" + key + "x", (x - width / 2).toFixed(2) + "%");
    node.style.setProperty("--" + key + "y", (100 - y).toFixed(2) + "%");
    node.style.setProperty("--" + key + "w", width + "%");
    node.style.setProperty("--" + key + "z", Math.round(front ?? y));
  }
}
