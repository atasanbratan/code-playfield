// Mobile games use a landscape viewport. Never try to override an OS setting
// or force a physical screen change; let the player rotate the phone.
export function createRotationGate() {
  const overlay = document.getElementById("rotate-screen");

  function update() {
    const phone = navigator.maxTouchPoints > 0;
    overlay.hidden = !phone || window.innerWidth >= window.innerHeight;
  }

  window.addEventListener("resize", update);
  screen.orientation?.addEventListener("change", update);
  update();

  return {
    get blocked() { return !overlay.hidden; },
  };
}
