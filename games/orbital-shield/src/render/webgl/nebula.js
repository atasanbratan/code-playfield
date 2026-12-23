import * as THREE from "./three.js";
import { random } from "./mesh.js";

export function createNebula(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  const next = random(188);

  for (let index = 0; index < 45; index++) {
    const x = 140 + index * 17.6;
    const y = 256 + Math.sin(index / 7) * 80 + (next() - 0.5) * 68;
    const radius = 35 + next() * 88;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, index % 3 ? "#466cc03a" : "#99518c38");
    gradient.addColorStop(0.4, "#395b9d19");
    gradient.addColorStop(1, "#00000000");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mist = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    opacity: 0.57, toneMapped: false,
  }));
  mist.position.set(-15, 11, -56);
  mist.scale.set(60, 32, 1);
  scene.add(mist);
}
