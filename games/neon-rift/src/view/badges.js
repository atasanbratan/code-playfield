import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { POWER_STYLE, css } from '../ui/icons.js';
import { clamp } from '../sim/rules.js';

const TILE = 72;
const plates = new Map();

// One picture per set of powers, drawn the first time a rival carries that set.
function plate(powers) {
  const key = powers.join();
  if (plates.has(key)) return plates.get(key);
  const canvas = document.createElement('canvas'), context = canvas.getContext('2d');
  canvas.width = TILE * powers.length;
  canvas.height = TILE;
  powers.forEach((kind, i) => {
    const { color, icon } = POWER_STYLE[kind];
    context.setTransform(1, 0, 0, 1, i * TILE, 0);
    context.fillStyle = '#04080ed9';
    context.strokeStyle = css(color);
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(4, 4, TILE - 8, TILE - 8, 10);
    context.fill();
    context.stroke();
    context.setTransform(2, 0, 0, 2, i * TILE + 12, 12);
    context.fillStyle = css(color);
    context.fill(new Path2D(icon));
  });
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  plates.set(key, texture);
  return texture;
}

// Plates grow with distance, so a far rival's powers can still be read; small screens get larger ones.
export const plateSize = (distance, screen) => clamp(distance * .034, .62, 8) * (screen < 560 ? 1.45 : 1);

// The powers each rival carries, shown above the rider's head.
export class Badges {
  constructor(poses) {
    this.poses = poses;
    this.group = new T.Group();
    this.plates = poses.slice(1).map(() => {
      const sprite = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }));
      sprite.material.color.setScalar(1.35);
      sprite.center.set(.5, 0);
      return sprite;
    });
    this.group.add(...this.plates);
  }

  update(riders, eye, shown) {
    this.plates.forEach((sprite, i) => {
      const rider = riders[i + 1], pose = this.poses[i + 1];
      sprite.visible = Boolean(shown && rider?.alive && rider.powers.length);
      if (!sprite.visible) return;
      const picture = plate(rider.powers);
      const size = plateSize(Math.hypot(pose.x - eye.x, eye.y, pose.z - eye.z), innerHeight);
      if (sprite.material.map !== picture) {
        sprite.material.map = picture;
        sprite.material.needsUpdate = true;
      }
      sprite.position.set(pose.x, pose.y + 2.35, pose.z);
      sprite.scale.set(size * rider.powers.length, size, 1);
    });
  }
}
