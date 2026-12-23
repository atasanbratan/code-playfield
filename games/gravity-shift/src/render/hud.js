import { DOWN, EXIT_X, STATUS, clamp } from "../config.js";
import { crystals } from "../level/level-one.js";

function drawHeadline(draw, { time, direction, accent, player }) {
  const { text, rect } = draw;
  text("< ? >  CODE PLAYFIELD", 68, 118, 29, 800, "#b9d5d4");
  text(time >= 10.6 ? "COMMENT A OR B" : "GRAVITY SHIFT", 68, 188, 30, 800, "#87a6aa");

  let headline;
  if (time < 3.2) headline = "I made a game where";
  else if (time < 8.5) headline = "One tap. Reverse gravity.";
  else if (time < 10.6) headline = "Don't touch the traps.";
  else headline = "What should I add next?";
  text(headline, 68, 289, time < 3.2 ? 57 : 48, 900, "#eef6f6");

  if (time < 3.2) text("you flip gravity.", 68, 361, 74, 900, accent);
  else if (time < 8.5) text(direction === DOWN ? "FLOOR" : "CEILING", 68, 361, 69, 900, accent);
  else if (time < 10.6) text("Grab the crystals.", 68, 361, 65, 900, "#ffdb81");
  else {
    text("A  REWIND TIME", 68, 350, 49, 900, "#e4f7f7");
    text("B  TELEPORT DASH", 68, 411, 46, 900, "#90f5e9");
  }

  const barWidth = 944;
  rect(68, 450, barWidth, 4, "#34505b");
  rect(68, 450, barWidth * clamp(player.x / EXIT_X, 0, 1), 4, accent);
}

function drawStatus(context, draw, frame) {
  const { time, direction, accent, player, capture } = frame;
  const { text, chevron, roundedRect } = draw;
  text("GRAVITY", 67, 1431, 26, 800, "#89acb0");
  chevron(94, 1505, 22, direction, accent);
  text(direction === DOWN ? "DOWN" : "UP", 130, 1508, 48, 900, accent);
  text("CRYSTALS", 624, 1431, 26, 800, "#89acb0");
  text(String(player.score).padStart(2, "0") + " / " + crystals.length,
    624, 1507, 48, 900, "#ffdc87");

  if (time >= 10.6) {
    text("YOUR CHOICE BUILDS LEVEL 2", 68, 1630, 32, 800, "#dceee9");
    text("A / B", 68, 1705, 62, 900, accent);
    text("Vote A or B on TikTok.", 68, 1787, 32, 600, "#adbec0");
    return;
  }

  roundedRect(68, 1604, 700, 86, 16);
  context.fillStyle = "#132c39";
  context.fill();
  context.strokeStyle = "#3e6570";
  context.lineWidth = 2;
  context.stroke();
  text(capture ? "TAP TO FLIP" : "SPACE / TAP - FLIP", 100, 1647, 40, 800, "#d8f4f1");
  if (!capture) text("R = restart | M = mute", 68, 1743, 28, 500, "#9bb6b7");
}

function drawOverlay(context, draw, { player }) {
  if (player.status === STATUS.RUNNING) return;

  const crashed = player.status === STATUS.HIT;
  const ready = player.status === STATUS.READY;
  const label = ready ? "TAP TO BEGIN" : crashed ? "CRASHED - TRY AGAIN" : "RUN COMPLETE";
  const subtitle = ready ? "Flip before the first trap." : crashed
    ? "Tap or press R to restart." : player.score + " / " + crystals.length + " crystals recovered";

  draw.roundedRect(110, 835, 860, 168, 18);
  context.fillStyle = "#071520ec";
  context.fill();
  context.strokeStyle = crashed ? "#ff8454" : "#63e7d5";
  context.lineWidth = 4;
  context.stroke();
  draw.text(label, 540, 892, 51, 900, crashed ? "#ff9975" : "#b2fff2", "center");
  draw.text(subtitle, 540, 960, 29, 500, "#e0eeee", "center");
}

export function drawHud(context, draw, frame) {
  drawHeadline(draw, frame);
  drawStatus(context, draw, frame);
  drawOverlay(context, draw, frame);
}
