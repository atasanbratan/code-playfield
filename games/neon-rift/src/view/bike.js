import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { join, limb, ring, tube } from './geometry.js';

const WHEEL = .66, AXLE = 1.08;

// Side profile, nose to the right; it is extruded across and turned to face -z.
function shell() {
  const shape = new T.Shape();
  shape.moveTo(-1.72, .98);
  shape.quadraticCurveTo(-1.45, 1.42, -.98, 1.42);
  shape.quadraticCurveTo(-.5, 1.3, -.2, 1.06);
  shape.quadraticCurveTo(.2, 1.08, .52, 1.28);
  shape.quadraticCurveTo(1, 1.56, 1.42, 1.3);
  shape.quadraticCurveTo(1.74, 1.08, 1.78, .8);
  shape.quadraticCurveTo(1.5, 1.24, 1.02, 1.2);
  shape.quadraticCurveTo(.5, 1.08, .4, .52);
  shape.lineTo(.2, .3);
  shape.lineTo(-.22, .3);
  shape.lineTo(-.4, .54);
  shape.quadraticCurveTo(-.5, 1.12, -1.05, 1.2);
  shape.quadraticCurveTo(-1.5, 1.2, -1.72, .98);
  const options = { depth: .26, bevelEnabled: true, bevelSize: .06, bevelThickness: .09, bevelSegments: 3,
    curveSegments: 10 };
  return new T.ExtrudeGeometry(shape, options).translate(0, 0, -.13).rotateY(Math.PI / 2);
}

function darkParts() {
  const parts = [shell()];
  for (const z of [-AXLE, AXLE]) {
    parts.push(ring(WHEEL - .16, .17, 0, WHEEL, z).scale(1.25, 1, 1));
    parts.push(new T.CylinderGeometry(.3, .3, .2, 28).rotateZ(Math.PI / 2).translate(0, WHEEL, z));
  }
  // The rider lies along the tank, hands low on the front wheel.
  parts.push(limb([0, 1.5, .5], [0, 1.68, -.28], .2), limb([0, 1.42, .62], [0, 1.46, .8], .19));
  parts.push(new T.SphereGeometry(.2, 22, 16).scale(.9, .95, 1.2).translate(0, 1.84, -.66));
  for (const x of [-1, 1]) {
    parts.push(limb([x * .22, 1.66, -.3], [x * .36, 1.38, -.62], .075));
    parts.push(limb([x * .36, 1.38, -.62], [x * .25, 1.2, -1.02], .062));
    parts.push(limb([x * .16, 1.4, .68], [x * .33, 1.02, .2], .105));
    parts.push(limb([x * .33, 1.02, .2], [x * .27, .66, .72], .08));
  }
  parts.push(new T.CylinderGeometry(.2, .2, .05, 28).rotateX(-.24).translate(0, 1.84, .06));
  return join(parts);
}

function lightParts() {
  const parts = [];
  for (const x of [-1, 1]) {
    for (const z of [-AXLE, AXLE]) {
      parts.push(ring(WHEEL - .13, .034, x * .2, WHEEL, z), ring(.24, .02, x * .115, WHEEL, z));
    }
    parts.push(tube([[x * .225, 1.02, 1.6], [x * .235, 1.31, 1], [x * .235, 1.02, .2],
      [x * .235, 1.2, -.55], [x * .235, 1.38, -1.05], [x * .2, 1.05, -1.72]], .021));
    parts.push(tube([[x * .23, .46, .24], [x * .235, .42, 0], [x * .23, .46, -.24]], .026));
    parts.push(tube([[x * .2, 1.62, .5], [x * .2, 1.76, .1], [x * .22, 1.76, -.3]], .013));
    parts.push(tube([[x * .19, 1.86, -.55], [x * .13, 1.88, -.82], [x * .02, 1.88, -.9]], .016));
  }
  const disc = new T.TorusGeometry(.17, .019, 8, 32).rotateX(Math.PI / 2 - .24).translate(0, 1.88, .06);
  const tail = new T.BoxGeometry(.3, .05, .04).translate(0, 1.12, 1.72);
  const nose = new T.BoxGeometry(.3, .035, .04).translate(0, .98, -1.82);
  return join([...parts, disc, tail, nose]);
}

let shapes;

export function makeBike() {
  shapes ||= { dark: darkParts(), light: lightParts(),
    coat: new T.MeshStandardMaterial({ color: 0x0b0f15, metalness: .72, roughness: .24 }) };
  const group = new T.Group();
  const glow = new T.MeshBasicMaterial();
  group.add(new T.Mesh(shapes.dark, shapes.coat), new T.Mesh(shapes.light, glow));
  group.rotation.order = 'YXZ';
  group.userData.glow = glow;
  return group;
}
