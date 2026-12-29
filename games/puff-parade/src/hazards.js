export const colors = { jump: "#ffbd24", duck: "#60e4ff" };

export function pathY(x) {
  return 733 - (x - 200) * 0.348 - 0.000038 * (x - 790) ** 2;
}

export function oval(ctx, x, y, rx, ry, color, tilt = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  ctx.fill();
}

function burr(ctx) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#492038";
  const skin = ctx.createLinearGradient(0, -63, 0, 0);
  skin.addColorStop(0, "#ff9198");
  skin.addColorStop(0.45, "#c23955");
  skin.addColorStop(1, "#66173f");
  ctx.fillStyle = skin;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const angle = Math.PI * i / 12;
    const radius = i % 2 ? 29 : 45;
    ctx.lineTo(radius * Math.cos(angle), radius * Math.sin(angle) - 27);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  oval(ctx, -10, -29, 6, 9, "#46172b");
  oval(ctx, 9, -29, 6, 9, "#46172b");
  oval(ctx, -12, -33, 2, 3, "white");
  oval(ctx, 7, -33, 2, 3, "white");
}

function bee(ctx, time) {
  ctx.translate(0, -83 + Math.sin(time * 9) * 5);
  const wing = 0.6 + Math.sin(time * 38) * 0.5;
  oval(ctx, 10, -37, 12, 28, "#e1ffffda", -wing);
  oval(ctx, 22, -33, 12, 30, "#ffffffed", wing);
  oval(ctx, 0, 0, 49, 37, "#432137");
  oval(ctx, -17, -1, 29, 32, "#ffc432");
  oval(ctx, 21, 0, 8, 30, "#ffb227", 0.1);
  oval(ctx, -31, -4, 6, 9, "#3a1a20");
  oval(ctx, -10, -4, 6, 9, "#3a1a20");
  oval(ctx, -31, -8, 2, 3, "#fff7cf");
  oval(ctx, -10, -8, 2, 3, "#fff7cf");
  oval(ctx, -7, 11, 7, 4, "#ff855a");
}

export function patch(ctx, { x, call }, active) {
  ctx.save();
  ctx.translate(x - 80, pathY(x - 80));
  ctx.transform(1, -0.35, 1, 0.38, 0, 0);
  ctx.fillStyle = colors[call] + (active ? "fe" : "ad");
  ctx.strokeStyle = active ? "#ffffdc" : "#fff3cdcf";
  ctx.lineWidth = active ? 8 : 4;
  ctx.shadowColor = colors[call];
  ctx.shadowBlur = active ? 32 : 8;
  ctx.beginPath();
  ctx.roundRect(-38, -73, 76, 146, 9);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function gate(ctx, { x, call }, time) {
  ctx.save();
  ctx.translate(x, pathY(x));
  oval(ctx, 0, 4, 41, 11, "#3b15147a", -0.2);
  if (call === "jump") burr(ctx);
  else bee(ctx, time);
  ctx.restore();
}
