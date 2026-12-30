import { sideNormal } from '../sim/cast.js';
import { forward } from '../sim/rules.js';
import { byId } from './dom.js';
import { POWER_STYLE, css } from './icons.js';

function outline(context, sides, apothem) {
  const radius = apothem / Math.cos(Math.PI / sides);
  context.beginPath();
  for (let i = 0; i < sides; i++) {
    const [ax, az] = sideNormal(sides, i), [bx, bz] = sideNormal(sides, i + 1);
    const length = Math.hypot(ax + bx, az + bz);
    context.lineTo((ax + bx) / length * radius, (az + bz) / length * radius);
  }
  context.closePath();
}

function drawRider(context, rider, color) {
  context.strokeStyle = color;
  context.beginPath();
  for (const point of rider.trail) {
    if (point.gap) context.moveTo(point.x, point.z);
    else context.lineTo(point.x, point.z);
  }
  context.lineTo(rider.x, rider.z);
  context.stroke();
  const [dx, dz] = forward(rider.heading), size = rider.id ? 6 : 8;
  context.fillStyle = rider.id ? color : '#fff';
  context.beginPath();
  context.moveTo(rider.x + dx * size, rider.z + dz * size);
  context.lineTo(rider.x - (dx + dz) * size * .7, rider.z - (dz - dx) * size * .7);
  context.lineTo(rider.x - (dx - dz) * size * .7, rider.z - (dz + dx) * size * .7);
  context.fill();
}

export function drawRadar(arena) {
  const canvas = byId('map'), context = canvas.getContext('2d'), { sector } = arena;
  const scale = canvas.width / 2 / (sector.apothem * 1.12 * (sector.sides === 6 ? 1.12 : 1));
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  context.lineWidth = 3;
  outline(context, sector.sides, arena.apothem);
  context.fillStyle = '#04101acc';
  context.fill();
  context.strokeStyle = arena.collapsing ? '#ff3344' : '#ffffff66';
  context.stroke();
  context.fillStyle = '#ffffff33';
  for (const [x, z, w, d] of sector.boxes) context.fillRect(x - w / 2, z - d / 2, w, d);
  for (const item of [...arena.cells.filter(cell => !cell.wait), ...arena.shots]) {
    context.fillStyle = css(POWER_STYLE[item.kind].color);
    context.fillRect(item.x - 3, item.z - 3, 6, 6);
  }
  for (const rider of arena.riders) {
    if (rider.alive) drawRider(context, rider, css(rider.id ? sector.enemy : sector.you));
  }
}
