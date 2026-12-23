export function polygon(ctx, points, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    if (index === 0) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function gradient(ctx, x1, y1, x2, y2, stops) {
  const color = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const stop of stops) color.addColorStop(...stop);
  return color;
}

export function glow(ctx, x, y, radius, color) {
  if (radius < 1) return;
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, "#00000000");
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function label(ctx, text, x, y, size, color, align = "left") {
  ctx.font = "700 " + size + "px system-ui, sans-serif";
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
