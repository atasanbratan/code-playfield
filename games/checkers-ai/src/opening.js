// The shipped networks rate each opening at depths 9, 10 and 11.
// tests/checkers-ai-opening.test.js reproduces these mean scores in centipawns.
// A tiny table avoids seven extra searches on a phone.
export const openingScores = {
  english: {
    "20-16": -40, "21-16": -41, "21-17": -5, "22-17": -56,
    "22-18": -38, "23-18": -53, "23-19": -76
  },
  russian: {
    "8-12": -37, "8-13": -14, "9-13": -77, "9-14": -73,
    "10-14": 1, "10-15": 8, "11-15": -68
  }
};

const key = move => move.path.join("-");
const maxGap = 35;
const searchBonus = 6;
const noise = 36;

export function varyOpening(game, search, random) {
  // Frame zero is the untouched board. A capture can reset the quiet counter,
  // but it never resets this history. An AI reply is already on ply two.
  if (game.record?.frames.length !== 1 || !search.move || search.forced) return search;
  const scores = openingScores[game.variant];
  if (!scores || game.moves.length !== 7) return search;
  if (game.moves.some(move => move.captures.length || !Object.hasOwn(scores, key(move)))) return search;

  const best = Math.max(...Object.values(scores));
  const preferred = key(search.move);
  // Don't replace a lower difficulty's deliberate mistake with expert book play.
  if (!Object.hasOwn(scores, preferred) || best - scores[preferred] > maxGap) return search;

  let selected = search.move;
  let highest = -Infinity;
  for (const move of game.moves) {
    const id = key(move);
    if (best - scores[id] > maxGap) continue;
    const bonus = id === preferred ? searchBonus : 0;
    const value = scores[id] + bonus + (2 * random() - 1) * noise;
    if (value > highest) {
      highest = value;
      selected = move;
    }
  }
  if (key(selected) === preferred) return search;
  // Keep actual search telemetry, not the score of a different move.
  const { score, ...stats } = search;
  return { ...stats, move: selected };
}
