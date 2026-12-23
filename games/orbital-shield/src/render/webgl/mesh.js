import * as THREE from "./three.js";

export function material(color, metalness = 0.2, roughness = 0.65) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

export function emissive(color, intensity = 1.8) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity, metalness: 0.25, roughness: 0.4,
  });
}

export function mesh(group, geometry, surface, position) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(...position);
  group.add(object);
  return object;
}

export function box(group, size, surface, position) {
  return mesh(group, new THREE.BoxGeometry(...size), surface, position);
}

// A cylinder oriented along the scene's depth axis, used for fictional spacecraft art.
export function cylinder(group, radiusTop, radiusBottom, length, surface, position, sides = 12) {
  const object = mesh(group, new THREE.CylinderGeometry(radiusTop, radiusBottom, length, sides),
    surface, position);
  object.rotation.x = Math.PI / 2;
  return object;
}

export function ring(group, radius, thickness, surface, position) {
  return mesh(group, new THREE.TorusGeometry(radius, thickness, 8, 32), surface, position);
}

export function random(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function beveledBox(group, size, surface, position, bevel = 0.025) {
  const [width, height, depth] = size;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -height / 2);
  shape.lineTo(width / 2, -height / 2);
  shape.lineTo(width / 2, height / 2);
  shape.lineTo(-width / 2, height / 2);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel,
    bevelSize: bevel, bevelSegments: 2, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return mesh(group, geometry, surface, position);
}
