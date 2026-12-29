import { rockContact } from "./rock.js";
import { levels, island, hazards } from "./levels.js";
import { step, fly, swing, lands, radius } from "./physics.js";

export function createGame(index = 0, hearts = 3) {
  const level = levels[index];
  return {
    level, index, hearts, bump: false, time: 0, age: 0, mode: "swing", flap: true,
    ball: swing(0), target: island(level, 0), spikes: hazards(level, 0),
    stars: level.stars.map(([x, y]) => ({ x, y, taken: false })),
    score: 0, events: []
  };
}

function enter(game, mode) {
  game.age = 0;
  game.mode = mode;
  game.events.push(mode);
}

export function action(game) {
  if (game.mode === "swing") {
    enter(game, "flight");
  } else if (game.mode === "flight" && game.flap) {
    game.ball.vy = Math.max(-990, game.ball.vy - 335);
    game.flap = false;
    game.events.push("flap");
  }
}

function collect(game) {
  for (const star of game.stars) {
    if (star.taken || Math.hypot(star.x - game.ball.x, star.y - game.ball.y) > radius + 29) continue;
    star.taken = true;
    game.score++;
    game.events.push("star");
  }
}

function advanceFlight(game, previous) {
  const { ball, target, level, spikes } = game;
  const before = { ...ball };
  fly(ball, level, step);
  const hit = spikes.some(s => Math.hypot(s.x - ball.x, s.y - ball.y) < radius * 0.83 + s.radius);
  const landed = lands(ball, before, target, previous);
  game.bump = !landed && rockContact(ball, target);
  if (hit || game.bump || ball.y > 810 - radius || ball.x > 1600 + radius) {
    game.hearts--;
    enter(game, "miss");
    return;
  }
  collect(game);
  if (landed) {
    ball.y = target.y - radius;
    game.landing = ball.x;
    enter(game, "hug");
  }
}

export function tick(game) {
  if (game.mode === "won" || game.mode === "lost") return;
  game.age += step;
  if (game.mode === "miss") {
    if (game.bump && game.ball.y < 810 - radius) fly(game.ball, {}, step);
    if (game.age >= 0.95) {
      if (game.hearts) Object.assign(game, createGame(game.index, game.hearts));
      else enter(game, "lost");
    }
  } else if (game.mode === "hug") {
    game.ball.x = game.target.x + 45 + (game.landing - game.target.x - 45) * Math.exp(-game.age * 7);
    if (game.age >= 1.3) enter(game, "won");
  } else {
    const previous = game.target;
    game.time += step;
    game.target = island(game.level, game.time);
    game.spikes = hazards(game.level, game.time);
    if (game.mode === "swing") game.ball = swing(game.time);
    else advanceFlight(game, previous);
  }
}
