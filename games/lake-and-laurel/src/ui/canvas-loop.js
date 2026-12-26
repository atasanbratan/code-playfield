// A full-screen canvas that only runs while it has something to draw.
export function createCanvasLoop(canvas, draw) {
  const context = canvas.getContext("2d");
  let frame = 0, last = 0, width = 0, height = 0;

  function fit() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function tick(now) {
    // A long pause must not make everything jump.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    context.clearRect(0, 0, width, height);
    const busy = !document.hidden && draw(context, seconds, now / 1000, width, height);
    if (!busy) context.clearRect(0, 0, width, height);
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function start() {
    if (frame || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener("resize", fit);
  fit();
  return { start };
}
