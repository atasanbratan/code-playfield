// The sensor frame is tied to the phone's natural orientation, not the UI.
export function getScreenAngle() {
  return screen.orientation?.angle ?? window.orientation ?? 0;
}

export function screenBasis(basis, angle) {
  const radians = angle * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);

  // Remap screen X/Y by the current display rotation; forward is unchanged.
  return {
    right: basis.right.map((value, index) => value * cosine - basis.up[index] * sine),
    up: basis.right.map((value, index) => value * sine + basis.up[index] * cosine),
    forward: basis.forward,
  };
}
