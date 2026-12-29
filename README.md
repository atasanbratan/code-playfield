# Code Playfield

Play real games and explore the programming, algorithms and physics behind them.

- [Live hub](https://atasanbratan.github.io/code-playfield/)
- [Play Gravity Shift](https://atasanbratan.github.io/code-playfield/games/gravity-shift/)
- [Play Lake & Laurel](https://atasanbratan.github.io/code-playfield/games/lake-and-laurel/)

## Run locally

Install Node.js 22 or newer. No packages or framework installation is required.

```sh
npm start
npm run check
```

Open http://127.0.0.1:8080/ in your browser. Use the local server rather than
double-clicking the HTML, because browser JavaScript modules need HTTP.

## Project map

```text
index.html                  Game hub
assets/hub/                 Hub styles and cover illustration
games/
  gravity-shift/
    index.html, game.css    Game page and responsive styles
    src/
      main.js               Entry point: connects everything
      config.js             Named game constants
      game.js               State, commands, fixed simulation step
      input.js              Keyboard and touch events
      loop.js               Real-time fixed-step loop
      level/                Obstacle and crystal positions
      physics/              Movement, collision, level events
      effects/              Particles, trails and synthesized sound
      render/               Canvas drawing and HUD
      replay/               Deterministic input replay and diagnostics
tests/                      Simulation and collision regression tests
tools/                      Local server and code-size checker
docs/                       Architecture and audit
```

## Puff Parade

[Play Puff Parade](https://atasanbratan.github.io/code-playfield/games/puff-parade/).

Guide all 20 babies across the bridge. Whistle on the gold planks with Space or Up
to jump over burrs. Hush on the blue planks with Down to duck under bees.
On touchscreens use the matching buttons. One call moves everyone. Each missed
group costs one heart. Keep all three and land at least 70% perfect calls to earn
three stars. Esc or P pauses, M toggles sound and R restarts the current trail.

Each [trail](games/puff-parade/src/trails.js) spaces the babies and obstacles in strides.
The [simulation](games/puff-parade/src/game.js) advances at 120 Hz and resolves babies
reaching obstacles together as a group. [Tests](tests/puff-parade.test.js) check every group
for conflicting instructions and replay a perfect crossing on all eight trails.

## Pipp & Popp

[Play Pipp & Popp](https://atasanbratan.github.io/code-playfield/games/pipp-and-popp/).

Tap or press Space to launch Popp on the forward swing. Tap again for one midair flap.
Catch the grassy top of the island to reunite the pair. Each crossing has three optional
stars and three hearts. Pick a completed crossing from the level menu to improve its score.
Esc or P pauses, R restarts the current crossing and M toggles sound.

The [fixed-step simulation](games/pipp-and-popp/src/game.js) runs at 120 Hz.
The swing sets the release position and tangent velocity. The aiming dots use the
same gravity and wind equations as the flight. Moving landings use the relative
vertical gap to interpolate where Popp crosses the grass between two steps.
[Regression tests](tests/pipp-and-popp.test.js) replay all eight perfect routes.

## Gravity Shift

Space, Up/Down or tap reverses gravity. Recover the twelve crystals and avoid
hazards. R restarts and M toggles sound. Tap after a crash to restart with extra approach distance.
A flip changes gravity's direction and clears vertical velocity.

Start with [the architecture guide](docs/ARCHITECTURE.md), then read
[game.js](games/gravity-shift/src/game.js). The game is independent of the hub.
No accounts, telemetry, downloads or third-party runtime dependencies.

## Coding rules

- Aim for 75 lines per file; 100 physical lines is the default, not an absolute.
- Keep cohesive modules together if splitting would reduce clarity.
- Document a justified exception by exact file path, maxLines and reason in
  `tools/line-limit-exceptions.json` (no blanket overrides).
- Use meaningful names, one responsibility per module and small functions.
- Don't squeeze several statements onto one line to meet the limit.
- Keep input, simulation, effects and rendering separate.
- Add regression tests when changing game logic.
- Run `npm run check` before committing. The check includes file/line width limits.

GitHub Pages publishes the root of the main branch.

## Orbital Shield

[Play the motion-controlled beta](https://atasanbratan.github.io/code-playfield/games/orbital-shield/).
Hold a compatible smartphone in portrait or landscape, calibrate, and aim
using its orientation sensors. A controlled forward/back gesture sends a
virtual energy pulse. Adjust sensitivity and vibration before starting.

The browser uses WebGL 3D when available, with a Canvas fallback.
See [the game README](games/orbital-shield/README.md) for controls and design.
The locally vendored Three.js browser distribution is MIT-licensed and
checksum-verified; the project's authored source still follows the line limits.

## Install Code Playfield

Visit the [hub](https://atasanbratan.github.io/code-playfield/) on your phone and
tap **Install Code Playfield**. In browsers that do not provide an install
prompt, follow the displayed Add to Home Screen instructions. One installation contains the lightweight hub. Playing or selecting Save offline downloads only that game. Remove offline frees its files without deleting scores. Updates are offered per game. Recently played games appear above the library, newest first.
History is stored locally on that device, separately from downloaded game files.

Run `npm run precache` after adding or changing runtime assets, then
`npm run check`. The generated inventory includes every game entry, code, style,
icon and local library, and the checks reject a stale inventory. See [offline packages](docs/OFFLINE-PACKAGES.md).

## Gravity Shift: campaign

The live game is a native full-width landscape experience. On a smartphone, rotate
the phone sideways before selecting a level. Turning it upright pauses
the simulation until landscape returns. The original vertical capture mode
(`?capture=1`) is still available for Film Lab production.

| Level | Name | New mechanic |
| --- | --- | --- |
| 1 | Gravity Shift | Original rail blocks, 12 crystals |
| 2 | Pulse Foundry | Extending/retracting pistons, 10 crystals |
| 3 | Skybridge | Two-sided floating platforms, 9 crystals |
| 4 | Rotor Vault | Rotating cutters with real changing collision geometry, 10 crystals |

All maps can be selected immediately; completed scores are stored locally.
New mechanics generate distinct synthesized sound cues and motion-linked
particles. Each map has a verified deterministic all-crystals solution
in `src/replay/level-routes.js` and `tests/gravity-levels.test.js`.

### Infinity Mode

A fifth node introduces seeded, endless, random obstacle courses. It starts
at the original 478 px/s, accelerates by 2 px/s each second and stops increasing
at 720 px/s after 121 seconds. Five tiers mix rail crossings, pistons, needle
banks and rotating cutters with moving lifts. Follow the arrows to flip back
or ride off the edge. Expert adds short, four-flip combinations. The generator
replays each transition and all 21 permitted input frames per flip before
adding a section. Retry preserves the seed and hazard timing. Choosing Infinity
again generates a fresh course. Best crystal scores persist locally.
See [the proof and test results](docs/INFINITY-PROOF.md).

## Lake & Laurel

A relaxing Lake Como matching garden with no countdown, 30 Classic Match
and 30 Memory Garden levels, a daily puzzle archive, collectible artwork,
four garden restoration milestones, and accessible settings. The artwork is
from the owner's supplied illustration pack; the optimized offline game is
independently downloadable. See [the game README](games/lake-and-laurel/README.md).
