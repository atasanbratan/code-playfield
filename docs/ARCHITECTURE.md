# Architecture: Gravity Shift

## Reading the code

1. `main.js` creates the Game, game audio and renderer.
2. `input.js` calls Game.input or Game.restart; it never moves the player.
3. `loop.js` accumulates elapsed time and calls Game.step at 120 Hz.
4. `game.js` coordinates movement, collisions, pickups and exit.
5. `physics/` contains reusable, named geometry and movement operations.
6. `render/renderer.js` paints the current frame in back-to-front order.
7. `render/` divides visuals into background, rails, hazards, crystals, runner
   and HUD. Visuals have no authority over collision or game movement.

## State flow

```text
Keyboard / touch
        |
        v
     Game.input()
        |
        v
Fixed-step loop -> Game.step() -> movement -> collisions -> collect -> exit
                       |                     |
                       |                     +--> event log / synthesized audio
                       v
                    Renderer -> canvas
```

All coordinates are measured in game pixels. Time is seconds. Gravity has
direction +1 (down) or -1 (up); velocity is in pixels per second.
A flip changes the sign and resets vertical velocity.

The simulation advances by 1/120 seconds regardless of screen refresh rate.
Rendering follows requestAnimationFrame, so visuals can run at the display
refresh rate without changing game speed.

## How to change something

- Tune physics or canvas size: `src/config.js`.
- Design a level: `src/level/level-one.js`.
- Change how the player hits a block: `src/physics/collision.js`.
- Change the robot's appearance: `src/render/runner.js`.
- Change the control keys: `src/input.js`.
- Change the sound: `src/effects/audio.js`.
- Add a test: `tests/game.test.js` or `tests/collision.test.js`.

Each new game should have its own folder below `games/` and its own entry page.
Extract shared code only once two or more games genuinely need it.

## Debug and replay

The browser exposes `window.gameAPI.report()` for inspection.
`?capture=1` enables manual replay capture for the Film Lab workflow.
Normal gameplay and automated replay use the same simulation.
The replay is not a second game implementation.

## Non-goals

No framework, entity-component system, bundler or backend is needed yet.
A simple module structure is intentionally easier to learn and maintain.
