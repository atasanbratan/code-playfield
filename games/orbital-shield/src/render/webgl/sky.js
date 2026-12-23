import * as THREE from "./three.js";
import { random } from "./mesh.js";
import { createNebula } from "./nebula.js";

function starField(scene) {
  const next = random(604);
  const positions = [], colors = [];
  for (let index = 0; index < 1300; index++) {
    const longitude = next() * Math.PI * 2;
    const latitude = Math.acos(2 * next() - 1);
    const distance = 70 + next() * 12;
    positions.push(distance * Math.sin(latitude) * Math.cos(longitude),
      distance * Math.cos(latitude), distance * Math.sin(latitude) * Math.sin(longitude));
    const brightness = 0.35 + next() * 0.65;
    colors.push(brightness * 0.83, brightness * 0.93, brightness);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({
    size: 0.12, vertexColors: true, sizeAttenuation: true, depthWrite: false,
  })));
}

function planetTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  const pixels = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const wave = Math.sin(y * 0.065 + Math.sin(x * 0.018) * 2.4);
      const clouds = Math.sin(x * 0.027 + y * 0.039) * Math.sin(y * 0.088 - x * 0.01);
      const detail = Math.sin(x * 0.16 + y * 0.14) * 0.09;
      const value = Math.max(0, Math.min(1, 0.52 + wave * 0.23 + clouds * 0.17 + detail));
      const offset = (y * canvas.width + x) * 4;
      pixels.data[offset] = 26 + 125 * value;
      pixels.data[offset + 1] = 57 + 135 * value;
      pixels.data[offset + 2] = 91 + 135 * value;
      pixels.data[offset + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSky(scene) {
  scene.background = new THREE.Color("#030915");
  starField(scene);
  createNebula(scene);

  const planet = new THREE.Mesh(new THREE.SphereGeometry(8.4, 48, 32),
    new THREE.MeshStandardMaterial({ map: planetTexture(), roughness: 0.93 }));
  planet.position.set(17, 10, -48);
  planet.rotation.z = -0.32;
  scene.add(planet);

  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(8.55, 48, 32),
    new THREE.MeshBasicMaterial({ color: "#6fbdff", transparent: true, opacity: 0.1, side: THREE.BackSide }));
  atmosphere.position.copy(planet.position);
  scene.add(atmosphere);
}
