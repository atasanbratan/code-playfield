import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { POWER_STYLE } from '../ui/icons.js';
import { theme } from './theme.js';

const textures = {};

function iconTexture(kind) {
  if (textures[kind]) return textures[kind];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  context.setTransform(4.6, 0, 0, 4.6, 9, 9);
  context.fillStyle = '#fff';
  context.fill(new Path2D(POWER_STYLE[kind].icon));
  return textures[kind] = new T.CanvasTexture(canvas);
}

// A floating icon shows which power waits here; it is gone while the cell refills.
export function cellMarker(x, z) {
  const icon = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }));
  icon.scale.setScalar(2.6);
  icon.position.set(x, 2, z);
  icon.userData.update = cell => {
    icon.visible = !cell.wait;
    icon.position.y = 2 + Math.sin(theme.time.value * 3 + x) * .2;
    if (icon.material.map !== iconTexture(cell.kind)) {
      icon.material.map = iconTexture(cell.kind);
      icon.material.needsUpdate = true;
    }
    icon.material.color.setHex(POWER_STYLE[cell.kind].color).multiplyScalar(2);
  };
  return icon;
}
