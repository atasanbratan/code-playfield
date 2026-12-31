import { both } from '../surface.js';

const black = 0x0c0e12, graphite = 0x242934;
const arc = (i, j, fn) => Array.from({length:j-i+1}, (_, n) => fn(i+n));

// Visor and rear shell meet on the same seam at each temple.
// Width, front depth, rear depth, front height, side height, rear height.
function section([w, f, r, front, side, back, offset=0], i) {
  const a = Math.PI*i/12, c = Math.cos(a);
  const y = side + Math.abs(c)*((c>0 ? front : back)-side);
  return [w*Math.sin(a), y, -.682+offset-c*(c>0 ? f+offset : r-offset)];
}
const ring = row => arc(0, 23, i => section(row, i));
// Wide black glass and a crown that sweeps back over the collar.
export function panoramic({ matte, coat, glass, lights }) {
  const rim = [.187, .281, .167, 1.445, 1.471, 1.58];
  const sill = [.191, .285, .172, 1.466, 1.491, 1.599];
  const brow = [.21, .345, .475, 1.855, 1.89, 1.803];
  const edge = [.218, .356, .505, 1.862, 1.896, 1.823];
  const shield = [sill, [.201, .321, .186, 1.534, 1.562, 1.622],
    [.215, .361, .209, 1.665, 1.678, 1.657], [.218, .372, .255, 1.76, 1.769, 1.715],
    [.216, .368, .344, 1.821, 1.84, 1.771], brow];
  glass.grid(shield.map(row => arc(-6, 6, i => section(row, -i))), 0x04060a);
  coat.grid(shield.map(row => arc(6, 18, i => section(row, i))), graphite);
  coat.grid([ring(rim), ring(sill)], black, true);
  matte.face(ring(rim), black);
  matte.grid([ring(brow), ring(edge)], black, true);

  // Pull the trailing edge over the collar while keeping the crown forward.
  const cap = [edge, [.214, .347, .443, 1.896, 1.918, 1.853],
    [.193, .322, .325, 1.934, 1.945, 1.901, -.009],
    [.161, .285, .202, 1.966, 1.974, 1.944, -.027],
    [.118, .244, .085, 1.989, 1.994, 1.977, -.06],
    [.069, .202, -.023, 2.002, 2.004, 1.996, -.093]].map(ring);
  coat.grid(cap, black, true);
  coat.pole([0, 2.008, -.802], 24, black);

  both(s => {
    const cheek = [[.192, 1.489, -.656], [.204, 1.568, -.649], [.211, 1.659, -.625],
      [.21, 1.715, -.594], [.201, 1.751, -.556], [.188, 1.782, -.517], [.168, 1.804, -.475]];
    const stripe = offset => cheek.map(([x, y, z]) => [s*(x+.008), y, z+offset]);
    coat.grid([stripe(-.018), stripe(.028), cheek.map(([x, y, z]) => [s*(x-.026), y, z+.054])], black);
    lights.grid([stripe(-.009), stripe(.011)].map(row => row.map(([x, y, z]) => [x+s*.003, y, z])));
  });
}
