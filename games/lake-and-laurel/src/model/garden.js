// What the player restores, and the choices each restoration opens.
export const REWARDS = [
  { level: 1, id: "roses", title: "First roses", message: "You grew your first roses." },
  { level: 3, id: "bench", title: "Garden bench", message: "A peaceful place to sit by the lake." },
  { level: 4, id: "cat", title: "Garden companion", message: "A new little friend has come to stay." },
  { level: 5, id: "fountain", title: "Marble fountain", message: "Water is flowing in your garden again." },
  { level: 7, id: "butterflies", title: "Blue butterflies", message: "Butterflies have found your roses.",
    art: "garden-butterfly" },
  { level: 9, id: "watering-can", title: "Watering can", message: "Everything you need for a green thumb.",
    art: "garden-watering-can" },
  { level: 11, id: "sunflowers", title: "Sunflower row", message: "Sunflowers now greet the morning by the lake.",
    art: "garden-sunflower" },
  { level: 13, id: "robin", title: "Robin", message: "A robin has chosen your garden.", art: "garden-robin" },
  { level: 15, id: "lemon-tree", title: "Lemon tree", message: "Your own lemon tree, heavy with fruit." },
  { level: 18, id: "bicycle", title: "Bicycle", message: "Ready for a ride along the shore." },
  { level: 20, id: "irises", title: "Iris border", message: "Purple irises line the water.", art: "garden-iris" },
  { level: 23, id: "shells", title: "Seashells", message: "Little treasures from the lakeside.",
    art: "garden-shell" },
  { level: 25, id: "goldfish", title: "Goldfish", message: "Something golden is leaping in the fountain.",
    art: "garden-goldfish" },
  { level: 28, id: "teapot", title: "Tea on the bench", message: "The tea is warm. Sit down for a moment.",
    art: "garden-teapot" },
  { level: 30, id: "lanterns", title: "Evening lanterns", message: "Soft lights for warm evenings.", art: null },
  { level: 33, id: "cherry-tree", title: "Cherry tree", message: "Sweet red cherries, just in time." },
  { level: 36, id: "violin", title: "Violin", message: "A new melody drifts over the water.", art: "garden-violin" },
  { level: 40, id: "sailboat", title: "Sailboat", message: "Your boat is ready to sail the lake.",
    art: "garden-sailboat" },
  { level: 45, id: "lighthouse", title: "Lighthouse", message: "A light to guide every boat home.",
    art: "garden-lighthouse" },
  { level: 50, id: "garland", title: "Villa in bloom", message: "Lake Como is in full bloom, thanks to you." },
];

export const rewardArt = reward => reward.art === null ? null : reward.art ?? styleArt(reward.id);

// The first option is the default. "needs" names the restoration that opens the choice.
export const STYLES = {
  roses: { title: "Roses", needs: "roses", options: { pink: "Pink", gold: "Gold", white: "White",
    lavender: "Lilac" } },
  cat: { title: "Companion", needs: "cat", options: { ginger: "Ginger", grey: "Silver", cream: "Cream" } },
  fountain: { title: "Fountain", needs: "fountain", options: { marble: "Marble", blue: "Blue", flowers: "Flowers" } },
  light: { title: "Garden light", needs: "lanterns", options: { clock: "Real time", day: "Daytime",
    evening: "Evening" } },
  tune: { title: "Melody", needs: "violin", options: { waltz: "Lakeside waltz", serenade: "Serenade" } },
};

const ART = { roses: { pink: "roses" }, fountain: { marble: "fountain" } };
export function styleArt(id, choice) {
  if (!STYLES[id]) return id;
  const option = choice ?? Object.keys(STYLES[id].options)[0];
  return ART[id]?.[option] ?? id + "-" + option;
}

export const defaultChoices = () => Object.fromEntries(
  Object.entries(STYLES).map(([id, style]) => [id, Object.keys(style.options)[0]]));

// Any finished puzzle, replays included, adds one flower. Nothing ever expires.
export const PROJECT_SIZE = 5;
export const PROJECTS = [
  { id: "poppies", title: "Poppy meadow", art: "garden-poppy" },
  { id: "ladybug", title: "Ladybug corner", art: "garden-ladybug" },
  { id: "strawberries", title: "Strawberry patch", art: "garden-strawberry" },
  { id: "vine", title: "Potted vine", art: "grape-tree" },
  { id: "honey", title: "Honey harvest", art: "garden-honey" },
  { id: "oak", title: "Young oak", art: "oak-tree" },
];

export function projectStatus(puzzles) {
  const finished = Math.floor(puzzles / PROJECT_SIZE);
  const current = PROJECTS[finished] ?? { id: "bouquet", title: "Bouquet for a neighbour", art: "garden-poppy" };
  return { current, step: puzzles % PROJECT_SIZE, size: PROJECT_SIZE, finished,
    built: PROJECTS.slice(0, finished), bouquets: Math.max(0, finished - PROJECTS.length) };
}
