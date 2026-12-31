import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { angleBetween, clamp } from '../sim/rules.js';
import { SECTORS } from '../sim/sectors.js';
import { applyTheme, riderColor, theme } from './theme.js';
import { makeSky } from './sky.js';
import { makeFloor } from './floor.js';
import { makeTowers, skyline } from './towers.js';
import { GARAGE } from '../garage.js';
import { dressBike, makeBike } from './bike.js';
import { portraits } from './portraits.js';
import { Ribbon } from './ribbon.js';
import { Shards } from './shards.js';
import { Badges } from './badges.js';
import { ArenaModel } from './barrier.js';
import { POWER_GLOW, PowerModels } from './powers.js';
import { CameraRig } from './camera.js';
import { Post } from './post.js';
import { aimBlur, motion } from './finish.js';
import { studioLight } from './studio.js';
import { Quality } from './quality.js';

const mix = (a, b, t) => a + (b - a) * t;

export class View {
  constructor(container) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.renderer = new T.WebGLRenderer({ powerPreference: 'high-performance' });
    container.append(this.renderer.domElement);
    this.calm = calm;
    this.scene = new T.Scene();
    this.mirror = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter });
    this.floor = makeFloor(this.mirror.texture);
    // Everything that reflects lives on the stage, which is flipped upside down for the mirror pass.
    this.stage = new T.Group();
    this.sky = makeSky();
    this.shards = new Shards();
    this.bikes = Array.from({ length: 6 }, makeBike);
    this.ribbons = this.bikes.map(() => new Ribbon());
    this.poses = this.bikes.map(() => ({ x: 0, y: 0, z: 0, heading: 0, lean: 0 }));
    this.colors = [];
    this.powers = new PowerModels(this.bikes, this.shards);
    this.badges = new Badges(this.poses);
    this.stage.add(this.sky, this.powers.group, makeTowers(skyline(), 2.6), this.shards.mesh, ...this.bikes,
      ...this.ribbons.map(ribbon => ribbon.mesh));
    studioLight(this.renderer, this.scene, this.stage);
    this.portraits = portraits(this.renderer, this.scene.environment);
    this.scene.add(this.floor, this.stage, this.badges.group);
    this.rig = new CameraRig(calm);
    this.post = new Post(this.renderer);
    this.quality = new Quality(() => this.resize(), matchMedia('(pointer: coarse)').matches ? 1 : 0);
    this.hurt = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const { ratio, mirror, samples } = this.quality.level;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, ratio));
    this.renderer.setSize(innerWidth, innerHeight);
    const size = this.renderer.getDrawingBufferSize(new T.Vector2());
    this.post.resize(size.x, size.y, samples);
    this.mirror.setSize(Math.max(2, size.x * mirror | 0), Math.max(2, size.y * mirror | 0));
    this.floor.material.uniforms.screen.value.copy(size);
    this.floor.material.uniforms.mirror.value = mirror ? 1 : 0;
    this.rig.resize(innerWidth / innerHeight);
  }

  // Rivals take the next designs in each list, so your own bike stands out.
  dress(choice) {
    this.bikes.forEach((bike, id) => dressBike(bike, Object.fromEntries(Object.entries(GARAGE)
      .map(([kind, { length }]) => [kind, (choice[kind] + id) % length]))));
  }

  setSector(index) {
    const sector = SECTORS[index];
    applyTheme(sector);
    if (this.model) {
      this.stage.remove(this.model.group);
      this.model.dispose();
    }
    this.model = new ArenaModel(sector);
    this.stage.add(this.model.group);
    this.colors = this.bikes.map((bike, id) => {
      const color = riderColor(sector, id), glow = color.clone().multiplyScalar(2.4);
      bike.userData.glow.color.copy(glow);
      this.ribbons[id].uniforms.tint.value.copy(color);
      this.floor.material.uniforms.lampColor.value[id].copy(color);
      return glow;
    });
    this.reset();
  }

  reset() {
    this.shards.reset();
    this.hurt = 0;
  }

  crash(event, rider) {
    this.shards.crumble(rider.trail, this.colors[event.rider]);
    this.shards.burst(event, this.colors[event.rider]);
    const player = this.poses[0], distance = Math.hypot(event.x - player.x, event.z - player.z);
    this.rig.jolt(event.rider ? clamp(1.4 - distance / 60, .15, 1.2) : 1.8);
  }

  // Powers: a hole in a wall, a pulse, a blocked blow or damage taken.
  power(event) {
    const { type, kind, rider, points } = event, color = POWER_GLOW[kind] || POWER_GLOW.shield;
    if (type === 'burn') this.shards.crumble(points, this.colors[rider]);
    if (type === 'power' && kind === 'pulse') this.powers.ring(event.x, event.z);
    if (type !== 'hit' && type !== 'block') return;
    for (const side of [-1, 1]) this.shards.sparks(this.poses[rider], side, color, 22);
    if (rider) return;
    this.rig.jolt(1);
    if (type === 'hit') this.hurt = 1;
  }

  scrape(id) {
    this.shards.sparks(this.poses[id], Math.random() < .5 ? 1 : -1, this.colors[id], 26);
    if (id) return;
    this.hurt = 1;
    this.rig.jolt(.7);
  }

  placeRiders(arena, alpha, dt) {
    const lamps = this.floor.material.uniforms.lampAt.value;
    this.bikes.forEach((bike, id) => {
      const rider = arena.riders[id], pose = this.poses[id];
      bike.visible = Boolean(rider?.alive);
      this.ribbons[id].mesh.visible = Boolean(rider);
      lamps[id].y = bike.visible ? 1 : 0;
      if (!rider) return;
      pose.x = mix(rider.prevX, rider.x, alpha);
      pose.y = mix(rider.prevY, rider.y, alpha);
      pose.z = mix(rider.prevZ, rider.z, alpha);
      pose.heading = rider.prevHeading + angleBetween(rider.prevHeading, rider.heading) * alpha;
      pose.lean = rider.steer * .62;
      bike.position.set(pose.x, pose.y, pose.z);
      bike.rotation.set(rider.lift * .018, -pose.heading, -pose.lean);
      lamps[id].set(pose.x, lamps[id].y, pose.z);
      this.ribbons[id].update(rider, pose, dt);
      if (rider.alive && rider.grind > .4 && dt) {
        this.shards.sparks(pose, rider.grindSide, this.colors[id], Math.random() < rider.grind ? 1 : 0);
      }
    });
  }

  draw(arena, alpha, dt, shot, intro = null) {
    theme.time.value += dt;
    const player = arena.riders[0], pose = this.poses[0];
    this.placeRiders(arena, alpha, dt);
    this.model.update(arena);
    this.powers.update(arena, alpha, dt);
    this.shards.update(dt, this.rig.camera.position);
    theme.hero.value.set(pose.x, 0, pose.z);
    theme.danger.value += ((arena.collapsing ? 1 : 0) - theme.danger.value) * Math.min(1, dt * 2);
    // Lightning stays soft, local and rare: bright full-screen flashes can harm sensitive players.
    theme.flash.value = !this.calm && Math.random() < dt * .1 ? .5 : theme.flash.value * Math.exp(-dt * 3);
    this.rig.update({ shot, pose, rider: player, apothem: arena.apothem, intro }, dt);
    this.badges.update(arena.riders, this.rig.camera.position, shot === 'ride' && intro === null);
    this.sky.position.set(this.rig.camera.position.x, 0, this.rig.camera.position.z);
    this.hurt *= Math.exp(-dt * 3);
    const { uniforms } = this.post.finish, still = this.calm || shot !== 'ride' || this.rig.mode === 'tactical';
    aimBlur(uniforms, this.rig.camera, pose, motion(player.speed, this.rig.swing, still));
    uniforms.time.value = theme.time.value;
    uniforms.hurt.value = this.hurt;
    this.paint();
  }

  paint() {
    const { renderer, scene, stage, floor, rig } = this, badges = this.badges.group;
    if (this.quality.level.mirror) {
      stage.scale.y = -1;
      floor.visible = badges.visible = false;
      renderer.setRenderTarget(this.mirror);
      renderer.render(scene, rig.camera);
      stage.scale.y = 1;
      floor.visible = badges.visible = true;
    }
    renderer.setRenderTarget(this.post.scene);
    renderer.render(scene, rig.camera);
    this.post.render();
  }
}
