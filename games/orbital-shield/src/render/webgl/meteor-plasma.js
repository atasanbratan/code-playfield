import * as THREE from "./three.js";

function heatTexture(ring = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
  if (ring) {
    gradient.addColorStop(0, "#ff9a2400");
    gradient.addColorStop(0.35, "#ff9a2400");
    gradient.addColorStop(0.5, "#ffeababb");
    gradient.addColorStop(0.64, "#ff9b26dd");
    gradient.addColorStop(0.82, "#ff441944");
  } else {
    gradient.addColorStop(0, "#fff8e5ff");
    gradient.addColorStop(0.24, "#ffd47fce");
    gradient.addColorStop(0.52, "#ff6a22aa");
    gradient.addColorStop(0.8, "#ff2b1930");
  }
  gradient.addColorStop(1, "#ff4f2100");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createPlasma(scene) {
  const halo = heatTexture(true), flame = heatTexture();
  const active = new Map();

  function sprite(texture) {
    return new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
      toneMapped: false,
    }));
  }

  function update(mission) {
    const ids = new Set();
    for (const asteroid of mission.asteroids) {
      ids.add(asteroid.id);
      if (!active.has(asteroid.id)) {
        const parts = [sprite(halo), ...Array.from({ length: 5 }, () => sprite(flame))];
        parts.forEach(part => scene.add(part));
        active.set(asteroid.id, parts);
      }
      const [front, ...tail] = active.get(asteroid.id);
      const radius = asteroid.radius;
      const flicker = 0.93 + 0.09 * Math.sin(mission.time * 22 + asteroid.id);
      front.position.set(asteroid.x, asteroid.y, -asteroid.z + radius * 0.5);
      front.scale.setScalar(radius * 3.6 * flicker);
      front.material.opacity = 0.58;
      front.material.rotation = asteroid.spin;

      tail.forEach((part, index) => {
        const fraction = (index + 1) / 5;
        const turbulence = Math.sin(mission.time * 13 + index * 2.1 + asteroid.id) * radius * 0.20;
        part.position.set(asteroid.x + asteroid.x * fraction * 0.20 + turbulence,
          asteroid.y + asteroid.y * fraction * 0.2 + radius * fraction * 2.1,
          -asteroid.z - radius * (index + 1) * 0.85);
        const size = radius * (3.0 - fraction * 1.9) * flicker;
        part.scale.set(size * 0.9, size * 1.85, 1);
        part.material.opacity = 0.72 * (1 - fraction * 0.72);
      });
    }

    for (const [id, parts] of active) {
      if (ids.has(id)) continue;
      for (const part of parts) {
        scene.remove(part);
        part.material.dispose();
      }
      active.delete(id);
    }
  }

  return { update };
}
