import { DOWN, STATUS, clamp } from "../config.js";
import { SPEED_LIMIT } from "../level/endless-rules.js";
import { difficultyAtDistance } from "../level/endless-difficulty.js";

function drawTopBar(context, draw, frame) {
  const { player, width } = frame;
  const { text, rect } = draw;
  const { level } = player;
  rect(0, 0, width, 75, "#091823ee");
  rect(0, 72, width, 3, level.accent);
  const difficulty = difficultyAtDistance(player.x);
  const levelNumber = level.mode === "endless"
    ? "TIER " + difficulty.stage + " / 5 · " + difficulty.name.toUpperCase()
    : "LEVEL " + String(level.id).padStart(2, "0");
  text(levelNumber, 24, 22, 24, 850, level.accent);
  text(level.name.toUpperCase(), 24, 53, 35, 900, "#ecf7f7");

  const barStart = width * 0.34, barWidth = width * 0.32;
  const endless = level.mode === "endless";
  const meter = endless ? player.speed / SPEED_LIMIT : clamp(player.x / level.exitX, 0, 1);
  const speedLabel = "SPEED " + Math.floor(player.speed) + " / " + SPEED_LIMIT;
  const caption = endless ? speedLabel + (player.speed === SPEED_LIMIT ? " MAX" : "") : level.mechanic;
  text(caption, width / 2, 21, 22, 800, "#b5c9cc", "center");
  rect(barStart, 43, barWidth, 9, "#34505b");
  rect(barStart, 43, barWidth * meter, 9, level.accent);
  const scoreLabel = "CRYSTALS " + player.score + (endless ? "" : "/" + level.crystals.length);
  text(scoreLabel, width - 24, endless ? 21 : 32, 30, 900,
    "#ffdc87", "right");
  if (endless) text("DISTANCE " + Math.max(0, Math.floor(player.x)), width - 24, 51, 20, 800,
    "#8cceba", "right");
}

function drawBottomBar(draw, { player, accent, direction, width, height }) {
  const { text, rect, chevron } = draw;
  rect(0, height - 71, width, 71, "#091823ed");
  chevron(421, height - 35, 21, direction, accent);
  text(direction === DOWN ? "DOWN" : "UP", 460, height - 35, 29, 900, accent);

  let hint = "Reverse gravity before the blocks.";
  if (player.level.id === 2) hint = "Watch the pistons extend and retract.";
  if (player.level.id === 3) hint = "Land on either face of a floating shelf.";
  if (player.level.id === 4) hint = "Avoid the rotating cutters and their sweep.";
  if (player.level.mode === "endless") hint = "Alternate rails. Watch for faster transitions.";
  text(hint, width / 2, height - 35, 26, 800, "#dceee9", "center");
  text("SPACE / TAP TO FLIP", width - 185, height - 35, 25, 900, accent, "right");
}

function drawRunOverlay(context, draw, frame) {
  const { player, width, height } = frame;
  if (player.status === STATUS.RUNNING) return;
  const crashed = player.status === STATUS.HIT;
  const ready = player.status === STATUS.READY;
  const endless = player.level.mode === "endless";
  const title = ready ? "TAP TO BEGIN"
    : crashed ? (endless ? "RUN OVER" : "CRASHED - TRY AGAIN") : "LEVEL COMPLETE";
  const subtitle = ready ? "Watch the corridor ahead." : crashed
    ? (endless ? player.score + " crystals. Tap to retry this seed." : "Tap or press R for another run.")
    : player.score + " / " + player.level.crystals.length + " crystals. Tap for the level map.";
  const x = width / 2, y = height / 2;

  draw.roundedRect(x - 430, y - 94, 860, 188, 18);
  context.fillStyle = "#071520f0";
  context.fill();
  context.strokeStyle = crashed ? "#ff8454" : player.level.accent;
  context.lineWidth = 4;
  context.stroke();
  draw.text(title, x, y - 33, 54, 900, crashed ? "#ff9975" : "#b2fff2", "center");
  draw.text(subtitle, x, y + 45, 27, 600, "#e0eeee", "center");
}

export function drawLiveHud(context, draw, frame) {
  drawTopBar(context, draw, frame);
  drawBottomBar(draw, frame);
  drawRunOverlay(context, draw, frame);
}
