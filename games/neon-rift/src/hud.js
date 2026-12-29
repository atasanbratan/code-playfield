import { COLORS, NAMES, SIZE, index } from './constants.js';
const elem = id => document.getElementById(id);
const color = c => '#' + c.toString(16).padStart(6, '0');
const pad = n => String(n).padStart(2, '0');

function riderCard(rider, scores) {
  const status = rider.alive ? '' : 'dead';
  return '<div class="rider ' + status + '" style="--c:' + color(COLORS[rider.id]) + '">'
    + '<i></i><span>' + NAMES[rider.id] + '</span><b>' + scores[rider.id] + '/3</b></div>';
}

export function updateHud(arena) {
  elem('round').textContent = pad(arena.round);
  elem('alive').textContent = pad(arena.riders.filter(r => r.alive && r.id !== 0).length);
  const seconds = Math.floor(arena.elapsed);
  elem('time').textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  elem('speed').textContent = Math.round(1 / arena.interval * 36) + ' km/h';
  elem('riders').innerHTML = arena.riders.map(r => riderCard(r, arena.scores)).join('');
  const map = elem('map'), context = map.getContext('2d'), cell = map.width / SIZE;
  context.fillStyle = '#080e18';
  context.fillRect(0, 0, map.width, map.height);
  for (let z = 0; z < SIZE; z++) {
    for (let x = 0; x < SIZE; x++) {
      const cellOwner = arena.board[index(x, z)];
      if (cellOwner) {
        context.fillStyle = color(COLORS[cellOwner - 1]);
        context.fillRect(x * cell, z * cell, cell + .1, cell + .1);
      }
    }
  }
  for (const r of arena.riders.filter(r => r.alive)) {
    context.fillStyle = '#fff';
    context.fillRect(r.x * cell - 1, r.z * cell - 1, cell + 2, cell + 2);
  }
}

export function showDialog(title, description, button, settings = false) {
  elem('overlay').hidden = false;
  elem('title').textContent = title;
  elem('description').textContent = description;
  elem('start').textContent = button;
  elem('settings').hidden = !settings;
}

export function showResult(arena) {
  const { winner, match } = arena.result;
  const title = match ? (winner === 0 ? 'MATCH WON' : 'MATCH LOST')
    : (winner === 0 ? 'ROUND WON' : winner === null ? 'DRAW' : NAMES[winner] + ' WINS');
  const description = match ? 'Final score: ' + arena.scores.map((s, i) => NAMES[i] + ' ' + s).join(' / ')
    : 'Round ' + arena.round + ' complete. First to 3 wins the match.';
  showDialog(title, description, match ? 'NEW MATCH' : 'NEXT ROUND', match);
}

export function countdown(value) {
  elem('countdown').hidden = !value;
  elem('countdown').textContent = value || '';
}
export const hideDialog = () => { elem('overlay').hidden = true; };
