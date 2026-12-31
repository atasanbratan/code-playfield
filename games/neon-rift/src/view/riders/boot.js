// Local foot coordinates are measured from the ankle. The toe points down and
// forward (-Z). Both the boot and the bike use the same sole contact point.
const ankleY = .63, ankleZ = .548, sole = .114;
const forward = .66, down = Math.sqrt(1-forward**2);
export const pegAxis = [0, forward, -down];
function profile(along, depth) {
  return [ankleY - down*along - forward*depth, ankleZ - forward*along + down*depth];
}

export const ankle = [.413, ankleY, ankleZ];
export const pegRadius = .034;
export const peg = profile(.204, sole + pegRadius);

export function boot({ matte, coat, lights }, s, pulse = false) {
  // Sections run from a cupped heel through the arch to a rounded toe box.
  const sections = [
    [-.109, .054, -.018, .063], [-.08, .075, -.097, .11],
    [.012, .081, -.145, sole], [.12, .076, -.054, .097],
    [.19, .086, -.011, sole], [.255, .096, -.019, sole], [.315, .076, -.005, .094], [.33, .048, .022, .072]
  ];
  const at = (x, t, d) => [s*(.413+x), ...profile(t, d)];
  const rows = sections.map(([t, w, top, bottom]) => {
    const rim = bottom-.026;
    return [[-w, rim], [-w*.91, top+.036], [-w*.55, top], [w*.55, top],
      [w*.91, top+.036], [w, rim], [w*.82, bottom], [-w*.82, bottom]].map(([x, d]) => at(x, t, d));
  });
  matte.grid(rows, 0x101720, true);
  matte.face(rows[0], 0x101720);
  matte.face(rows.at(-1), 0x101720);
  // A separate bevel gives the outsole a readable edge against the bodywork.
  coat.grid(sections.map(([t, w,, bottom]) =>
    [at(w+.004, t, bottom-.031), at(w+.004, t, bottom-.008)]), 0x637080);
  coat.grid([
    [at(.062, -.099, .061), at(.086, .008, .087), at(.081, .115, .061)],
    [at(.079, -.081, -.031), at(.099, .002, -.02), at(.081, .09, -.015)],
    [at(.066, -.06, -.094), at(.089, 0, -.108), at(.074, .055, -.088)]
  ], 0x374354);
  coat.grid(sections.slice(5).map(([t, w, top]) => [at(w*.54, t, top-.003), at(w*.96, t, top+.032),
    at(w+.003, t, .055)]), 0x273444);
  if (pulse) {
    lights.grid([.275, .289].map(t => [at(-.069, t, .021), at(-.041, t, -.02), at(.041, t, -.02),
      at(.069, t, .021)]));
    lights.grid([-.012, .012].map(d => [at(-.051, -.112, .018+d), at(.051, -.112, .018+d),
      at(.085, -.077, .03+d), at(.094, .018, .06+d)]));
    lights.grid([-.008, .008].map(d => [at(.088, .194+d, .036), at(.083, .204+d, -.006), at(.044, .208+d, -.019)]));
  }
  lights.grid([-.004, .004].map(d => [at(.084, -.078, d-.019), at(.102, 0, d-.013), at(.088, .065, d+.009)]));
}
