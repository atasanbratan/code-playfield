import * as THREE from "./three.js";
import { random } from "./mesh.js";

function rockGeometry() {
  const geometry = new THREE.IcosahedronGeometry(1, 2);
  const vertices = geometry.attributes.position;
  const colors = [];
  const color = new THREE.Color();
  for (let index = 0; index < vertices.count; index++) {
    const x = vertices.getX(index), y = vertices.getY(index), z = vertices.getZ(index);
    const jagged = 0.79 + Math.sin(x * 12 + y * 5) * 0.12 + Math.cos(z * 17 - y * 9) * 0.09;
    vertices.setXYZ(index, x * jagged, y * jagged, z * jagged);
    const patch = (Math.sin(x * 7 + z * 5) + 1) / 2;
    color.setHSL(0.075 + patch * 0.025, 0.20, 0.27 + patch * 0.13);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createRocks(scene) {
  const geometry = rockGeometry();
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true, roughness: 0.98, metalness: 0.03,
  });
  const active = new Map();
  function update(mission) {
    const ids = new Set();
    for (const rock of mission.asteroids) {
      ids.add(rock.id);
      if (!active.has(rock.id)) {
        const object = new THREE.Mesh(geometry, material.clone());
        scene.add(object);
        active.set(rock.id, object);
      }
      const object = active.get(rock.id);
      object.position.set(rock.x, rock.y, -rock.z);
      object.scale.setScalar(rock.radius);
      const damage = 1 - rock.durability / rock.maxDurability;
      const flash = Math.max(0, 1 - (mission.time - rock.hitAt) / 0.2);
      object.material.emissive.set("#f96b32");
      object.material.emissiveIntensity = 0.12 + damage * 0.43 + flash * 0.9;
      object.material.color.setRGB(1, 1 - damage * 0.24, 1 - damage * 0.42);
      object.rotation.set(rock.spin * 0.47, rock.spin * 0.83, rock.spin * 0.31);
    }

    for (const [id, object] of active) {
      if (!ids.has(id)) {
        scene.remove(object);
        object.material.dispose();
        active.delete(id);
      }
    }
  }
  return { update };
}

export function createDebris(scene) {
  const next = random(44);
  const pieces = Array.from({ length: 28 }, () => {
    const geometry = new THREE.TetrahedronGeometry(0.09 + next() * 0.11);
    const material = new THREE.MeshBasicMaterial({ color: next() > 0.5 ? "#ffbe69" : "#83f5ec" });
    const piece = new THREE.Mesh(geometry, material);
    piece.visible = false;
    scene.add(piece);
    return { piece, direction: new THREE.Vector3(next() - 0.5, next() - 0.5, next() - 0.5) };
  });

  return {
    update(mission) {
      const impact = mission.impacts.at(-1);
      const age = impact ? mission.time - impact.created : 1;
      for (const { piece, direction } of pieces) {
        piece.visible = Boolean(impact && age < 0.7);
        if (!piece.visible) continue;
        piece.position.set(impact.x, impact.y, -impact.z).addScaledVector(direction, age * 8);
        piece.scale.setScalar(Math.max(0.04, 1 - age / 0.7));
        piece.rotation.set(age * 7, age * 3, age * 5);
      }
    },
  };
}
