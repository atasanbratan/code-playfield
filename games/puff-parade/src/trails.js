export const familySize = 20;
export const stride = 156;
export const home = 1440;

// Every gate is an integer number of strides from the first. Gaps in the
// parade let different calls alternate without ever demanding both at once.
export const trails = [
  { name: "Maple Brook", seconds: 1.24, gaps: [1], gates: ["jump"] },
  { name: "Honey Hollow", seconds: 1.05, gaps: [2], gates: ["jump", "duck"] },
  { name: "Twin Thorns", seconds: 0.95, gaps: [1, 1, 2], gates: ["jump", null, "jump"] },
  { name: "Bumble Bend", seconds: 1.02, gaps: [1, 3], gates: ["duck", null, "jump"] },
  { name: "Pine Rush", seconds: 0.93, gaps: [2, 2, 4], gates: ["duck", "jump", "duck"] },
  { name: "Sunlit Falls", seconds: 0.83, gaps: [1, 1, 4], gates: ["jump", null, null, "duck"] },
  { name: "Thistle Run", seconds: 0.77, gaps: [3], gates: ["jump", "duck", "jump"] },
  { name: "Home Stretch", seconds: 0.69, gaps: [2, 4, 2], gates: ["duck", "jump", "duck", "jump"] }
];

export function course(trail) {
  const first = 936 - (trail.gates.length - 1) * stride / 2;
  const waves = new Map();
  const babies = [];
  let offset = 0;
  for (let i = 0; i < familySize; i++) {
    babies.push({ id: i, x: first - 80 - offset * stride });
    trail.gates.forEach((call, gate) => {
      if (!call) return;
      const distance = (offset + gate) * stride;
      if (!waves.has(distance)) waves.set(distance, { distance, call, ids: [] });
      waves.get(distance).ids.push(i);
    });
    offset += trail.gaps[i % trail.gaps.length];
  }
  const gates = trail.gates.map((call, i) => ({ call, x: first + i * stride })).filter(gate => gate.call);
  return { babies, gates, waves: [...waves.values()].sort((a, b) => a.distance - b.distance) };
}
