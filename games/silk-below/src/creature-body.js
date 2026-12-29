const palette = [
  ["#33242d", "#8e665a", "#583a32"],
  ["#55494a", "#b9a79b", "#6b6471"],
  ["#251d2d", "#ad5252", "#57354a"]
];

export function creatureColors(spider) {
  return spider.frozen > 0 ? ["#557080", "#a8d6dc", "#839fb1"] : palette[spider.index % 3 || 0];
}

const tau = Math.PI * 2;

function shape(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

export function body(ctx, spider) {
  const [low, high, mid] = creatureColors(spider);
  const pulse = spider.frozen > 0 ? 1 : .96 + Math.sin(spider.travel * .75) * .045;
  ctx.save();
  ctx.scale(pulse, 1);
  ctx.fillStyle = "#08070b";
  ctx.beginPath();
  ctx.ellipse(-4.4, 0, 6.8, 4.8, 0, 0, tau);
  ctx.ellipse(2.9, 0, 4, 3.5, 0, 0, tau);
  ctx.fill();
  shape(ctx, [[-10,-1],[-8,-3.5],[-4,-4],[-1,-2.8],[0,0],[-2,3.5],[-7,4],[-10,1]], low);
  shape(ctx, [[-9,-1],[-7,-3],[-4,-3],[-5,-1],[-8,1]], mid);
  ctx.fillStyle = high;
  ctx.fillRect(-7.5, -3, 3, .7);
  ctx.fillRect(-8.8, -1.7, .7, 2.4);
  shape(ctx, [[-4,-1],[-2,-2],[-1,0],[-3,2],[-5,1]], "#1d1724");
  ctx.restore();
  shape(ctx, [[0,-2.4],[3,-3],[6,-1.5],[6,1.5],[3,3],[0,2.4]], mid);
  // Eight tiny eyes with a larger front pair. The mouth has two curved fangs.
  ctx.fillStyle = "#c8a494";
  ctx.fillRect(5.7,-2.9,2.2,.8);
  ctx.fillRect(7.3,-2.3,.7,1.4);
  ctx.fillRect(5.7,2.1,2.2,.8);
  ctx.fillRect(7.3,.9,.7,1.4);
  ctx.fillStyle = spider.frozen > 0 ? "#c6fcf4" : "#ff5948";
  for (const [x,y] of [[4,-2],[4,1],[2.8,-2.2],[2.8,1.7],[2,-1],[2,.5],[5,-.8],[5,.3]]) {
    ctx.fillRect(x,y,x === 4 ? 1.5 : .6,x === 4 ? 1 : .6);
  }
}
