import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

// Long softboxes, seen only as highlights sliding over the black bodywork.
export function studioLight(renderer, scene, stage) {
  const room = new T.Scene();
  room.background = new T.Color(0x05090f);
  for (const [x, y, z, w, h, d, power] of [[0, 9, 0, 3, .2, 16, 9], [-9, 3, 0, .2, 1, 16, 7],
    [9, 3, 0, .2, 1, 16, 7], [0, 2, -10, 14, 1.4, .2, 5], [0, 5, 10, 10, .8, .2, 6]]) {
    const strip = new T.Mesh(new T.BoxGeometry(w, h, d),
      new T.MeshBasicMaterial({ color: new T.Color(.7, .88, 1).multiplyScalar(power) }));
    strip.position.set(x, y, z);
    room.add(strip);
  }
  const baker = new T.PMREMGenerator(renderer);
  scene.environment = baker.fromScene(room, .02).texture;
  scene.environmentIntensity = 1.7;
  baker.dispose();
  const key = new T.DirectionalLight(0xbfe2ff, 1.6);
  key.position.set(-20, 40, 25);
  stage.add(key);
}
