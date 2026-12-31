import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { GARAGE } from '../garage.js';
import { dressBike, makeBike } from './bike.js';

const WIDTH = 240, HEIGHT = 132, NOVA = 4;
// Where the camera stands, what it looks at and how many units fit across. People are shown on NOVA, close up.
const VIEWS = {
  bike: { look: {}, from: [6, 1.06, 0], at: [0, 1.06, 0], span: 3.9 },
  suit: { look: { bike: NOVA }, from: [2.2, 3.6, 3.4], at: [0, 1.5, -.2], span: 2.4 },
  helmet: { look: { bike: NOVA }, from: [4, 2.3, -4], at: [0, 1.7, -.66], span: 1.3 }
};

// Small pictures for every choice in the garage, drawn once from the real models.
export function portraits(renderer, environment) {
  const scene = new T.Scene(), rider = makeBike(), light = new T.DirectionalLight(0xbfe2ff, 2.4);
  scene.background = new T.Color(0x0a121b);
  scene.environment = environment;
  scene.environmentIntensity = 2.4;
  light.position.set(4, 6, -2);
  rider.userData.glow.color.set(0x7fe9ff);
  scene.add(rider, light);
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT);
  return Object.fromEntries(Object.entries(VIEWS).map(([kind, { look, from, at, span }]) => {
    const tall = span * HEIGHT / WIDTH;
    const camera = new T.OrthographicCamera(-span / 2, span / 2, tall / 2, -tall / 2, .1, 20);
    camera.position.set(...from);
    camera.lookAt(...at);
    return [kind, GARAGE[kind].map((_, index) => {
      dressBike(rider, { bike: 0, suit: 0, helmet: 0, ...look, [kind]: index });
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL();
    })];
  }));
}
