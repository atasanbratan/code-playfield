import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

// One set of uniforms drives every shader, so changing sector only changes these values.
export const theme = {
  time: { value: 0 },
  accent: { value: new T.Color() },
  horizon: { value: new T.Color() },
  sky: { value: new T.Color() },
  flash: { value: 0 },
  danger: { value: 0 },
  hero: { value: new T.Vector3() }
};

export function applyTheme(sector) {
  for (const key of ['accent', 'horizon', 'sky']) theme[key].value.setHex(sector[key]);
}

// Rivals share one hostile hue with a slight shift, so blue against orange stays readable.
export function riderColor(sector, id) {
  const color = new T.Color(id ? sector.enemy : sector.you);
  return id ? color.offsetHSL((id - 2) * .014, 0, 0) : color;
}
