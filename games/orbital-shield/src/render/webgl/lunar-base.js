import * as THREE from "./three.js";
import { box, cylinder, material, emissive, random } from "./mesh.js";
import { terrainTexture } from "./terrain-texture.js";

function terrain(scene) {
  const next = random(25);
  const geometry = new THREE.PlaneGeometry(100, 100, 44, 44);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  const colors = [];
  const color = new THREE.Color();
  for (let index = 0; index < vertices.count; index++) {
    const x = vertices.getX(index), z = vertices.getZ(index);
    const ridge = Math.sin(x * 0.31) * 0.44 + Math.cos(z * 0.37 + x * 0.13) * 0.55;
    const elevation = Math.min(2.5, Math.abs(z) * 0.028) * (0.7 + ridge) + next() * 0.65;
    vertices.setY(index, elevation);
    color.setHSL(0.59, 0.13 + next() * 0.08, 0.12 + next() * 0.10);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const surface = terrainTexture();
  const land = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true, map: surface, bumpMap: surface, bumpScale: 0.12, roughness: 1, flatShading: true,
  }));
  land.position.set(0, -7.1, -30);
  scene.add(land);
}

function habitat(group, x, z, size) {
  const shell = material("#6d838a", 0.45, 0.7);
  const dark = material("#203949", 0.35, 0.8);
  const lit = emissive("#74dfde", 0.7);
  box(group, [size * 1.8, size * 0.65, size], shell, [x, -4.3, z]);
  box(group, [size * 1.45, size * 0.30, size * 1.1], dark, [x, -3.9, z]);

  for (let panel = -2; panel <= 2; panel++) {
    box(group, [size * 0.16, 0.12, 0.025], lit, [x + panel * size * 0.25, -4.1, z + size / 2]);
  }
  cylinder(group, 0.22, 0.22, size * 0.7, dark, [x, -3.65, z - size * 0.2], 8);
  box(group, [0.08, size * 0.9, 0.08], shell, [x, -3.2, z]);
  box(group, [0.16, 0.15, 0.16], lit, [x, -2.7, z]);
}

export function createLunarBase(scene) {
  terrain(scene);
  const structures = new THREE.Group();
  for (let index = -4; index <= 4; index++) {
    habitat(structures, index * 5.8, -22 - Math.abs(index) * 2.5, 1.7 + Math.abs(index) * 0.11);
  }

  const runway = material("#122735", 0.24, 0.9);
  const light = emissive("#f5b86a", 1.4);
  box(structures, [6, 0.08, 20], runway, [0, -4.05, -16]);
  for (let index = 0; index < 10; index++) {
    for (const side of [-1, 1]) {
      box(structures, [0.18, 0.09, 0.5], light, [side * 2.85, -3.99, -7 - index * 1.9]);
    }
  }
  structures.position.y = -1.7;
  scene.add(structures);
}
