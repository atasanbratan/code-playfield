import * as THREE from "./three.js";
import { random } from "./mesh.js";

// Procedural rock grain and crater texture; no external or licensed media.
export function terrainTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const next = random(60493);
  const pixels = ctx.createImageData(512, 512);

  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const offset = (y * 512 + x) * 4;
      const noise = next() * 0.43 + Math.sin(x * 0.027 + y * 0.018) * 0.14;
      const tone = 130 + noise * 135;
      pixels.data[offset] = tone;
      pixels.data[offset + 1] = tone;
      pixels.data[offset + 2] = tone;
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);

  for (let crater = 0; crater < 18; crater++) {
    const x = next() * 512, y = next() * 512, radius = 12 + next() * 35;
    const shading = ctx.createRadialGradient(x - radius * 0.22, y - radius * 0.15, 0, x, y, radius);
    shading.addColorStop(0, "#272d37ac");
    shading.addColorStop(0.68, "#3d44505b");
    shading.addColorStop(0.84, "#eff5ff52");
    shading.addColorStop(1, "#9d9d9d00");
    ctx.fillStyle = shading;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  return texture;
}
