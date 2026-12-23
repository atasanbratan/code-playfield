// Small Canvas helpers used by the visual modules, never by physics.
export function createDrawing(context) {
  function roundedRect(x, y, width, height, radius = 18) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
  }

  function rect(x, y, width, height, fill) {
    context.fillStyle = fill;
    context.fillRect(x, y, width, height);
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  }

  function gradient(x1, y1, x2, y2, stops) {
    const result = context.createLinearGradient(x1, y1, x2, y2);
    for (const stop of stops) result.addColorStop(...stop);
    return result;
  }

  function text(value, x, y, size, weight = 700, color = "#f4f7f8", align = "left") {
    context.font = weight + " " + size + "px Arial";
    context.textBaseline = "middle";
    context.textAlign = align;
    context.fillStyle = color;
    context.fillText(value, x, y);
  }

  function glow(x, y, radius, color, alpha = 0.2) {
    const halo = context.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, "#00000000");
    context.globalAlpha = alpha;
    context.fillStyle = halo;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.globalAlpha = 1;
  }

  function polygon(points, fill, stroke = null, width = 2) {
    context.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.stroke();
    }
  }

  function chevron(x, y, size, direction, color) {
    polygon([
      [x - size, y - direction * size * 0.35],
      [x, y + direction * size * 0.7],
      [x + size, y - direction * size * 0.35],
      [x + size * 0.64, y - direction * size * 0.65],
      [x, y + direction * size * 0.1],
      [x - size * 0.64, y - direction * size * 0.65],
    ], color);
  }

  return { roundedRect, rect, line, gradient, text, glow, polygon, chevron };
}
