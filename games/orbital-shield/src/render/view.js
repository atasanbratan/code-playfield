import { createCanvasView } from "./canvas-view.js";
import { createWebGLView } from "./webgl/webgl-view.js";

export function createView(canvas) {
  const world = document.getElementById("world");
  try {
    const view = createWebGLView(world, canvas);
    document.body.dataset.renderer = "webgl";
    return view;
  } catch {
    // The original Canvas renderer remains playable on older phones.
    world.hidden = true;
    document.body.dataset.renderer = "canvas";
    return createCanvasView(canvas);
  }
}
