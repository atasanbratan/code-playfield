import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { clamp, forward } from '../sim/rules.js';

const LIMIT = 900;
const spread = size => (Math.random() - .5) * size;

// Bikes, ribbons and sparks all break into the same pool of glowing cubes.
export class Shards {
  constructor() {
    this.mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), LIMIT);
    this.mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(LIMIT * 3), 3);
    this.mesh.frustumCulled = false;
    this.pieces = [];
    this.object = new T.Object3D();
  }

  add(x, y, z, vx, vy, vz, size, life, color) {
    if (this.pieces.length >= LIMIT) this.pieces.shift();
    this.pieces.push({ x, y, z, vx, vy, vz, size, life, age: 0, color, spin: spread(14) });
  }

  burst(event, color) {
    const [dx, dz] = forward(event.heading), push = event.speed * .55;
    for (let i = 0; i < 170; i++) {
      const along = spread(3.4), out = 5 + Math.random() * 15, angle = Math.random() * Math.PI * 2;
      this.add(event.x + dx * along + spread(.5), .3 + Math.random() * 1.6, event.z + dz * along + spread(.5),
        dx * push * Math.random() + Math.cos(angle) * out, 2 + Math.random() * 15,
        dz * push * Math.random() + Math.sin(angle) * out,
        .06 + Math.random() * .2, .8 + Math.random() * 1.3, color);
    }
  }

  tail(position, color) {
    this.add(position.x, position.y, position.z, spread(6), spread(6), spread(6),
      .16 + Math.random() * .3, .25 + Math.random() * .25, color);
  }

  crumble(trail, color) {
    for (let i = 0; i < trail.length; i += 2) {
      const { x, z } = trail[i];
      this.add(x, Math.random() * 2, z, spread(5), Math.random() * 5, spread(5),
        .08 + Math.random() * .16, .5 + Math.random() * .8, color);
    }
  }

  sparks(pose, side, color, count) {
    const [dx, dz] = forward(pose.heading), x = pose.x - dz * side * .5, z = pose.z + dx * side * .5;
    for (let i = 0; i < count; i++) {
      const out = side * Math.random() * 12;
      this.add(x, .3 + Math.random() * .9, z, dx * 14 + dz * out + spread(5), Math.random() * 9,
        dz * 14 - dx * out + spread(5), .05 + Math.random() * .06, .3 + Math.random() * .3, color);
    }
  }

  // Cubes shrink as they near the lens, so a crash never hides the screen.
  update(dt, lens) {
    this.pieces = this.pieces.filter(piece => (piece.age += dt) < piece.life);
    const { object, mesh } = this;
    this.pieces.forEach((piece, i) => {
      piece.vy -= 26 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.z += piece.vz * dt;
      if (piece.y < .05) {
        piece.y = .05;
        piece.vy *= -.4;
        piece.vx *= .8;
        piece.vz *= .8;
      }
      object.position.set(piece.x, piece.y, piece.z);
      const near = clamp(object.position.distanceTo(lens) / 8 - .2, 0, 1);
      object.rotation.set(piece.age * piece.spin, piece.age * piece.spin * .7, 0);
      object.scale.setScalar(piece.size * (1 - piece.age / piece.life) * near);
      object.updateMatrix();
      mesh.setMatrixAt(i, object.matrix);
      mesh.setColorAt(i, piece.color);
    });
    mesh.count = this.pieces.length;
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  }

  reset() {
    this.pieces = [];
  }
}
