const keys = new Set();
export function setupInput() {
  const stick = document.getElementById("stick");
  const joystick = document.getElementById("joystick");
  const input = { x: 0, y: 0, flash: false };
  let pointer = null;
  let touch = { x: 0, y: 0 };
  const controls = ["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"];
  function read() {
    input.x = touch.x + Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft"));
    input.y = touch.y + Number(keys.has("s") || keys.has("arrowdown")) -
      Number(keys.has("w") || keys.has("arrowup"));
  }
  function reset() {
    keys.clear();
    pointer = null;
    touch = { x: 0, y: 0 };
    stick.style.transform = "";
    input.flash = false;
    read();
  }
  function aim(event) {
    const rect = joystick.getBoundingClientRect();
    const radius = rect.width * .33;
    const x = (event.clientX - rect.x - rect.width / 2) / radius;
    const y = (event.clientY - rect.y - rect.height / 2) / radius;
    const norm = Math.max(1, Math.hypot(x, y));
    touch = { x: x / norm, y: y / norm };
    stick.style.transform = `translate(${touch.x * radius}px, ${touch.y * radius}px)`;
    read();
  }
  joystick.addEventListener("pointerdown", event => {
    if (pointer !== null) return;
    pointer = event.pointerId;
    joystick.setPointerCapture(pointer);
    aim(event);
  });
  joystick.addEventListener("pointermove", event => { if (pointer === event.pointerId) aim(event); });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    joystick.addEventListener(type, event => { if (pointer === event.pointerId) reset(); });
  }
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (controls.includes(key)) {
      event.preventDefault();
      keys.add(key);
      read();
    }
    if (key === "f" && !event.repeat) input.flash = true;
  });
  window.addEventListener("keyup", event => {
    keys.delete(event.key.toLowerCase());
    read();
  });
  window.addEventListener("blur", reset);
  document.getElementById("flash").addEventListener("click", () => { input.flash = true; });
  return { input, reset };
}
