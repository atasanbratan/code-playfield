import { both } from '../surface.js';
import { limbs } from './limbs.js';

const weave = 0x0c1118, alloy = 0x28303b, plate = 0x181e29, seal = 0x070a0e;

// Local coordinates run across the torso, down from the shoulders and out towards the back.
function torso({ matte, coat, lights }) {
  const pos = (x, t, r) => [x, 1.507-.43*t+.9*r, -.30+.837*t+.44*r];
  const outline = [[1, 0], [.86, .66], [.47, .96], [0, 1], [-.47, .96], [-.86, .66]];
  const section = [...outline, ...outline.map(([x, y]) => [-x, -y])];
  const body = [[-.113, .143, .123], [-.035, .313, .17], [.162, .339, .205], [.347, .298, .188],
    [.584, .222, .15], [.74, .218, .146], [.895, .264, .174], [1.04, .241, .158], [1.115, .133, .085]]
    .map(([t, w, d]) => section.map(([x, y]) => pos(x*w, t, y*d)));
  matte.grid(body, weave, true);
  matte.face(body.at(-1), weave);
  // A chamfered inverted triangle sits between the shoulder blades.
  const contour = [[-.139, -.004], [.139, -.004], [.198, .081], [.055, .369], [-.055, .369], [-.198, .081]];
  const bezel = (scale, h) => contour.map(([x, t]) => {
    const y = .144+(t-.144)*scale;
    return pos(x*scale, y, .213+h+.047*y);
  });
  coat.grid([bezel(1.27, -.094), bezel(1.14, .012), bezel(1.03, .029)], alloy, true);
  lights.grid([bezel(1.03, .029), bezel(.92, .029)], undefined, true);
  coat.grid([bezel(.92, .029), bezel(.75, .014), bezel(.68, .027)], plate, true);
  lights.grid([bezel(.68, .027), bezel(.62, .027)], undefined, true);
  coat.grid([bezel(.62, .027), bezel(.54, .006)], alloy, true);
  matte.face(bezel(.54, .006), seal);
  both(s => {
    // Each transverse section runs from the sternum to the armpit.
    const breast = [[-.064, .216, -.154, .304], [.022, .186, -.197, .337], [.155, .089, -.232, .352],
      [.313, .082, -.218, .303], [.355, .08, -.206, .281], [.535, .077, -.18, .227],
      [.578, .076, -.174, .218], [.749, .076, -.166, .221]];
    const rows = breast.map(([t, a, r, w]) => [
      pos(.003*s, t, r-.008), pos(a*s, t, r), pos(s*(a+w)*.54, t, .92*r), pos(s*w, t, .43*r), pos(s*w*.966, t, .01)
    ]);
    for (const [i, j] of [[0, 4], [4, 6], [6, 8]]) {
      coat.grid(rows.slice(i, j), i ? plate:alloy);
      lights.grid([-.017, .017].map(dx => breast.slice(i, j).map(([t, a, r]) => pos((a+dx)*s, t, r-.006))));
    }
    // Overlapping scapular plates carry the load from the collar to the spine.
    coat.grid([
      [pos(s*.115, -.06, .13), pos(s*.197, .002, .196), pos(s*.144, .262, .202), pos(s*.087, .411, .191)],
      [pos(s*.246, -.033, .148), pos(s*.294, .093, .144), pos(s*.27, .25, .149), pos(s*.22, .422, .115)],
      [pos(s*.29, .01, .086), pos(s*.334, .112, .077), pos(s*.308, .25, .067), pos(s*.251, .407, .05)]
    ], alloy);
    lights.grid([-.011, .011].map(dx => [pos(s*(.231+dx), -.03, .164), pos(s*(.28+dx), .09, .161),
      pos(s*(.258+dx), .216, .168)]));
    // Twin lumbar channels curve out under the rear module.
    const spine = [[.297, .053, .218, .24], [.437, .062, .214, .245], [.528, .128, .19, .224],
      [.702, .146, .163, .213], [.814, .167, .163, .226]];
    coat.grid(spine.map(([t, a, h, w]) => [pos(.006*s, t, h+.017), pos(a*s, t, h), pos(w*s, t, .076),
      pos(w*s, t, .016)]), plate);
    lights.grid([-.012, .012].map(dx => spine.slice(1).map(([t, a, h]) => pos((a+dx)*s, t, h+.01))));
  });
  lights.face([pos(-.045, .395, .239), pos(.045, .395, .239), pos(.031, .419, .235), pos(-.031, .419, .235)]);
}

// Armour with twin chest lines and a glowing triangle between the shoulder blades.
export function pulse(parts) {
  const collar = [[0, 1.628, -.606, .136], [0, 1.584, -.48, .168], [0, 1.507, -.303, .197]];
  parts.matte.tube(collar, weave, 10);
  parts.coat.tube(collar.slice(1).map(([x, y, z, r]) => [x, y+.014, z, r+.012]), alloy, 10, [1, 0, 0], 'start');
  torso(parts);
  both(s => limbs(parts, s));
}
