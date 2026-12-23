import * as THREE from "./three.js";
import { RETICLE_Y } from "../../config.js";
import { createSky } from "./sky.js";
import { createLunarBase } from "./lunar-base.js";
import { createRocks, createDebris } from "./rocks.js";
import { createPlasma } from "./meteor-plasma.js";
import { createProjector } from "./projector.js";
import { drawCinematicHud } from "./cinematic-hud.js";

export function createWebGLView(world, hud) {
  const renderer = new THREE.WebGLRenderer({
    canvas: world, antialias: true, powerPreference: "high-performance", alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.07, 110);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight("#9cc7ff", "#17243b", 1.35));
  const sunlight = new THREE.DirectionalLight("#ffe4c6", 2.65);
  sunlight.position.set(-12, 16, 8);
  scene.add(sunlight);
  createSky(scene);
  createLunarBase(scene);
  const rocks = createRocks(scene);
  const debris = createDebris(scene);
  const plasma = createPlasma(scene);
  const projector = createProjector(camera);
  const context = hud.getContext("2d");
  let lastWidth = 0, lastHeight = 0;

  function size(width, height) {
    if (width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;
    renderer.setSize(width, height, false);

    const focal = Math.min(width, height) * 0.82;
    camera.fov = 2 * Math.atan(height / 2 / focal) * 180 / Math.PI;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, 0, height * (0.5 - RETICLE_Y), width, height);
    camera.updateProjectionMatrix();

    const density = Math.min(window.devicePixelRatio || 1, 2);
    hud.width = Math.round(width * density);
    hud.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
  }

  function frame(mission, aim) {
    const width = hud.clientWidth, height = hud.clientHeight;
    if (!width || !height) return;
    size(width, height);
    const pitchCos = Math.cos(aim.pitch);
    camera.lookAt(Math.sin(aim.yaw) * pitchCos, Math.sin(aim.pitch), -Math.cos(aim.yaw) * pitchCos);

    rocks.update(mission);
    plasma.update(mission);
    debris.update(mission);
    projector.update(mission, width, height);
    renderer.render(scene, camera);
    context.clearRect(0, 0, width, height);
    drawCinematicHud(context, width, height, mission, aim);
  }

  return { frame };
}
