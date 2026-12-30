import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { BIKES } from '../garage.js';
import { dressBike, makeBike } from './bike.js';

const WIDTH = 240, HEIGHT = 132, SPAN = 3.9;

// Small side pictures of every design for the picker, drawn once from the real bikes.
export function portraits(renderer, environment) {
  const scene = new T.Scene(), bike = makeBike(), light = new T.DirectionalLight(0xbfe2ff, 2.4);
  const tall = SPAN * HEIGHT / WIDTH;
  const camera = new T.OrthographicCamera(-SPAN / 2, SPAN / 2, tall / 2, -tall / 2, .1, 20);
  scene.background = new T.Color(0x0a121b);
  scene.environment = environment;
  scene.environmentIntensity = 2.4;
  light.position.set(4, 6, -2);
  camera.position.set(6, 1.06, 0);
  camera.lookAt(0, 1.06, 0);
  bike.userData.glow.color.set(0x7fe9ff);
  scene.add(bike, light);
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT);
  return BIKES.map((_, index) => {
    dressBike(bike, index);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL();
  });
}
