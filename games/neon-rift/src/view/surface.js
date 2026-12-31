import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

export const both = fn => { fn(1); fn(-1); };
export const circle = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 2 * Math.PI / n, i));
const vector = ([x, y, z]) => new T.Vector3(x, y, z);
// Dark paint uses all eight bits up to PAINT; the material scales it back.
export const PAINT = .25;

// Collects the hard-edged parts of one finish. Corners are shared within a part and split at creases.
export class Surface {
  positions = [];
  colors = [];
  indices = [];

  row(points, color) {
    const start = this.positions.length / 3;
    const rgb = new T.Color(color).toArray().map(c => Math.min(255, Math.round(c * 255 / PAINT)));
    for (const point of points) {
      this.positions.push(...point);
      this.colors.push(...rgb);
    }
    return start;
  }

  grid(rows, color, closed = false, skip) {
    const n = rows[0].length;
    let prev;
    for (const [row, points] of rows.entries()) {
      const at = this.row(points, color);
      if (prev !== undefined) {
        for (let j = 0; j < (closed ? n : n - 1); j++) {
          if (skip?.(row-1, j)) continue;
          const k = (j + 1) % n;
          this.indices.push(prev+j, prev+k, at+k, prev+j, at+k, at+j);
        }
      }
      prev = at;
    }
  }

  // Close the final ring with a smooth pole, preserving the shared rim normals.
  pole(point, count, color) {
    const tip = this.row([point], color);
    for (let i = 0; i < count; i++) this.indices.push(tip-count+i, tip-count+(i+1)%count, tip);
  }

  face(points, color) {
    const a = this.row(points, color);
    for (let j = 2; j < points.length; j++) this.indices.push(a, a+j-1, a+j);
  }

  // Elliptical sections [x,y,z,radius,optional depth] perpendicular to a centreline.
  tube(sections, color, sides = 8, axis = [1, 0, 0], caps = false) {
    const path = sections.map(vector);
    const rows = path.map((p, i) => {
      const along = path[Math.min(i+1, path.length-1)].clone().sub(path[Math.max(i-1, 0)]).normalize();
      const v = along.clone().cross(vector(axis)).normalize(), u = v.clone().cross(along);
      const [,,, w, h = w] = sections[i];
      return circle(sides, a => p.clone().addScaledVector(u, w*Math.cos(a))
        .addScaledVector(v, h*Math.sin(a)).toArray());
    });
    this.grid(rows, color, true);
    if (caps === true || caps === 'start') this.face(rows[0].toReversed(), color);
    if (caps === true || caps === 'end') this.face(rows.at(-1), color);
    return rows;
  }

  // Open at the back where this trim sits on the fairing.
  trim(points, width) {
    const path = points.map(vector);
    const rows = path.map((p, i) => {
      const delta = path[Math.min(i+1, path.length-1)].clone().sub(path[Math.max(0, i-1)]);
      const offset = new T.Vector3(0, delta.z, -delta.y).setLength(width);
      const ridge = p.clone();
      ridge.x += Math.sign(p.x)*width*.65;
      return [p.clone().sub(offset).toArray(), ridge.toArray(), p.clone().add(offset).toArray()];
    });
    this.grid(rows);
  }

  // Project a line onto a tube edge, with a small offset to keep it visible.
  stripe(rows, index, width = .13) {
    this.grid([-1, 1].map(dir => rows.map(row => {
      const n = row.length, i = (index+n)%n;
      const next = row[(i+dir+n)%n], opposite = row[(i+n/2)%n];
      return row[i].map((x, k) => x + width*(next[k]-x) + .04*(x-opposite[k]));
    })));
  }
}
