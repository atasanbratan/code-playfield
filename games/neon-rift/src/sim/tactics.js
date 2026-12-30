import { angleBetween } from './rules.js';
import { bearing } from './powers.js';

// Which held power, if any, a rival should use now. Trapped means there is almost no room left.
export function chooseSlot(arena, rider, prey, { mode, random, trapped, ahead }) {
  // The group shares one firing rate, so five rivals do not all shoot at once.
  const eager = mode.power * 2 / (arena.riders.length - 1);
  if (!rider.powers.length || arena.elapsed < 3 || random() > eager) return -1;
  const away = Math.hypot(prey.x - rider.x, prey.z - rider.z);
  const aim = Math.abs(angleBetween(rider.heading, bearing(rider, prey)));
  const wants = {
    fire: (aim < .1 && away < 80) || (trapped && ahead.owner >= 0),
    shield: trapped,
    seeker: aim < 1 && away > 12 && away < 95,
    mine: aim > 2.5 && away < 30,
    pulse: trapped || away < 22
  };
  return rider.powers.findIndex(kind => wants[kind]);
}

// With an empty slot and the prey far off, a nearby cell is worth a detour.
export function nearbyCell(arena, rider) {
  if (rider.powers.length > 1) return null;
  return arena.cells.find(cell => !cell.wait && Math.hypot(cell.x - rider.x, cell.z - rider.z) < 45
    && Math.abs(angleBetween(rider.heading, bearing(rider, cell))) < 1.2) || null;
}
