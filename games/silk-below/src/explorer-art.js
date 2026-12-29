// Two-resolution pixel art: 2x source pixels for helmet, mask and equipment.
function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function helmet(ctx, front) {
  block(ctx, -7, -14, 14, 10, "#151719");
  block(ctx, -5, -16, 10, 2, "#a77436");
  block(ctx, -7, -14, 14, 5, "#b88742");
  block(ctx, -5, -14, 10, 2, "#efc77b");
  block(ctx, -6, -12, 2, 3, "#d5a65b");
  block(ctx, 4, -12, 2, 3, "#70532e");
  block(ctx, -8, -10, 16, 2, "#e2b56d");
  block(ctx, -2, -11, 4, 3, "#6a6654");
  block(ctx, -1, -11, 2, 2, "#fff2c8");
  block(ctx, -5, -8, 10, 5, front ? "#67574d" : "#786042");
  if (front) {
    block(ctx, -5, -7, 4, 2, "#171a1c");
    block(ctx, 1, -7, 4, 2, "#171a1c");
    block(ctx, -4, -7, 2, 1, "#b4c3aa");
    block(ctx, 2, -7, 2, 1, "#b4c3aa");
    block(ctx, -3, -5, 6, 4, "#343b3b");
    block(ctx, -1, -4, 2, 2, "#7c8074");
  }
}

function suit(ctx, foot, back) {
  block(ctx, -6, 5 + foot, 5, 8, "#1a1d23");
  block(ctx, 1, 5 - foot, 5, 8, "#1a1d23");
  block(ctx, -5, 6 + foot, 3, 4, "#505651");
  block(ctx, 2, 6 - foot, 3, 4, "#505651");
  block(ctx, -7, 11 + foot, 6, 3, "#65645a");
  block(ctx, 1, 11 - foot, 6, 3, "#65645a");
  block(ctx, -9, -4, 18, 11, "#211b19");
  block(ctx, -7, -3, 14, 9, "#b27635");
  block(ctx, -7, -3, 14, 2, "#e8ae60");
  block(ctx, -9, -1, 3, 6, "#70533b");
  block(ctx, 6, -1, 3, 6, "#70533b");
  block(ctx, -8, 4, 3, 2, "#b4a088");
  block(ctx, 5, 4, 3, 2, "#b4a088");
  if (back) {
    block(ctx, -5, -4, 10, 9, "#3f514e");
    block(ctx, -4, -3, 8, 2, "#82958b");
    block(ctx, -3, 0, 6, 4, "#536763");
  } else {
    block(ctx, -5, -2, 2, 8, "#514438");
    block(ctx, 3, -2, 2, 8, "#514438");
    block(ctx, -1, -1, 2, 6, "#70512e");
    block(ctx, -5, 3, 4, 2, "#d2a15c");
    block(ctx, 1, 3, 4, 2, "#d2a15c");
  }
  block(ctx, -7, 5, 14, 2, "#292b29");
  block(ctx, -1, 5, 2, 2, "#b3b7a1");
}

export function drawPlayer(ctx, player, grace, time) {
  const foot = Math.round(Math.sin(player.travel * .7) * 2);
  const back = Math.sin(player.angle) < -.5;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  ctx.fillStyle = "#08070b9b";
  ctx.beginPath();
  ctx.ellipse(0, 6, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.scale(.5, .5);
  if (grace > 0 && Math.floor(time * 6) % 2) ctx.globalAlpha = .95;
  suit(ctx, foot, back);
  helmet(ctx, !back);
  ctx.restore();
  ctx.rotate(player.angle);
  block(ctx, 4, -1.5, 3, 3, "#25292b");
  block(ctx, 5.5, -1.5, 1, 3, "#787a67");
  block(ctx, 7, -1.5, 1, 3, "#fff2b8");
  ctx.restore();
}
