import * as THREE from "./three.js";
import { box, cylinder, ring, material, emissive, beveledBox } from "./mesh.js";

// Stylized fictional energy emitter: layered metal, luminous panels and a camera-fixed mount.
export function createProjector(camera) {
  const projector = new THREE.Group();
  const steel = material("#78939f", 0.82, 0.26);
  const body = material("#182b3a", 0.65, 0.36);
  const matte = material("#101d29", 0.15, 0.64);
  const copper = material("#b38459", 0.7, 0.45);
  const teal = emissive("#31ebdf", 2.1);

  beveledBox(projector, [0.49, 0.34, 1.05], body, [0, 0, 0.12], 0.035);
  beveledBox(projector, [0.53, 0.09, 0.78], steel, [0, 0.15, 0.15], 0.02);
  box(projector, [0.38, 0.15, 0.75], matte, [0, -0.19, 0.18]);

  cylinder(projector, 0.18, 0.23, 0.68, steel, [0, 0.05, -0.61], 8);
  cylinder(projector, 0.20, 0.20, 0.23, matte, [0, 0.05, -0.98], 12);
  ring(projector, 0.16, 0.029, teal, [0, 0.05, -1.1]);
  ring(projector, 0.20, 0.026, copper, [0, 0.05, -0.9]);

  // Emissive side strips and mechanical ribs are decorative geometry.
  for (const side of [-1, 1]) {
    box(projector, [0.07, 0.20, 0.78], matte, [side * 0.29, -0.01, 0.11]);
    box(projector, [0.035, 0.035, 0.49], teal, [side * 0.331, 0.035, 0]);
    box(projector, [0.15, 0.14, 0.75], steel, [side * 0.20, 0.10, -0.43]);
    for (let rib = 0; rib < 5; rib++) {
      box(projector, [0.075, 0.12, 0.045], copper, [side * 0.329, -0.04, 0.10 + rib * 0.10]);
    }
  }
  for (let index = -2; index <= 2; index++) {
    box(projector, [0.041, 0.018, 0.12], teal, [index * 0.064, 0.21, 0.12]);
  }
  beveledBox(projector, [0.65, 0.16, 0.45], matte, [0, -0.28, 0.60]);
  for (const side of [-1, 1]) {
    cylinder(projector, 0.062, 0.078, 0.8, copper, [side * 0.24, 0.14, -0.35], 8);
    ring(projector, 0.078, 0.012, teal, [side * 0.24, 0.14, -0.78]);
    beveledBox(projector, [0.12, 0.10, 0.48], matte, [side * 0.29, 0.19, 0.10], 0.01);
  }

  const light = new THREE.PointLight("#6dffff", 0.55, 2.2);
  light.position.set(0, 0.12, -1.12);
  projector.add(light);
  camera.add(projector);
  const fill = new THREE.PointLight("#d2edff", 1.1, 6);
  fill.position.set(0.25, 0.1, -0.5);
  camera.add(fill);

  return {
    update(mission, width, height) {
      const pulse = Math.max(0, 1 - (mission.time - mission.pulseAt) / 0.22);
      const tall = height > width;
      projector.position.set(0, tall ? -1.33 : -0.83, -1.78 + pulse * 0.11);
      projector.rotation.x = tall ? -0.12 : -0.08;
      projector.scale.setScalar(tall ? 1.35 : 1.0);
      teal.emissiveIntensity = 1.9 + pulse * 4;
      light.intensity = 0.55 + pulse * 4;
    },
  };
}
