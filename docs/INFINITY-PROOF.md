# Infinity Mode playability and difficulty

## What changed

The earlier generator alternated one exposed rail per section and always
left at least 636 px between sections. A single flip after each trailing
edge was enough. Replaying seeds 0–19 for 140 crystals at commit `74d0747`
gave median intervals of 2.242, 2.067, 1.808, 1.583 and 1.392 seconds.
Expert averaged 44.4 flips/min. The gap formula made every player wait out
a full crossing, cooldown and reaction time, even when they could already
start the next crossing.

The speed curve is unchanged. The run starts at 478 px/s, gains 2 px/s
each second and caps at 720 after 121 seconds. The 120 Hz simulation moves
at most 6 px horizontally per step. A radius-43 runner travels 762 px
between rails in 56 steps from rest under 6,900 px/s² gravity. Flipping
resets vertical velocity and has a 120 ms cooldown.

Each tier shuffles combinations and varies their height, timing, position
and motion. Sections contain one to four flips. The HUD uses the runner's
distance. A section already in progress completes its pattern at a tier boundary.

| Tier | Starts at (px) | What to read |
| --- | ---: | --- |
| Warm-up | 0 | Separate blocks, needles and introductory pistons |
| Pulse | 7,000 | Paired threats and rotating cutters on solid mounts |
| Rush | 18,000 | Both rails close. Land on the moving lift and flip back |
| Overdrive | 33,000 | Read the lift arrows. Sometimes ride off and fall instead |
| Expert | 52,000 | Short double reversals, four-flip bursts, delayed drops and staggered blade sweeps |

## How a section earns its certificate

1. The planner starts at the last certified rail contact, with the exact
   position, time and frame. It predicts x using the same fixed-step speed
   ramp. It uses travel time to propose geometry. Nothing is inserted yet.
2. The verifier combines the previous and proposed shapes. Each proposal
   begins beyond the runner's leading edge. All older sections must already
   be behind the runner. It simulates the approach and the previous trailing
   hazards again, including an early departure before a blade clears.
3. For each decision, try every integer input frame in a 20-step span
   (21 choices, 166.7 ms from first to last). The start tap is frame zero.
   Subsequent choices include ±83.3 ms around the midpoint. This is the
   guaranteed timing tolerance. Obstacles and directional arrows are
   visible farther ahead. There is no automatic input or timing correction.
4. Every branch runs the same flip, movement and hazard functions as
   gameplay. They include cooldown, semi-implicit Euler integration,
   moving platform crossings and riding, circle/rectangle tests at current
   piston extension, triangle edges and interiors, and three rotating
   blade capsules. The artwork and contact surfaces use the same poses.
5. Every choice must reach the same x, y, gravity, zero vertical velocity
   and rail or lift contact at the designated frame, with cooldown over.
   Every crystal sits at that contact and lift pickups move with it.
   The remaining differences in last flip time and effects cannot change
   the next move. This lets the next window start from one state and
   proves that early and late inputs can be combined independently.
6. Simulate any untapped descent, require a settled rail exit, and continue
   until the runner's back clears the final hazard. Keep the earlier rail
   state to check the next overlap. A failed proposal consumes seeded
   randomness and is replaced. After nine failures, try a single block
   with a 60-step wait. It must pass the same verifier. The previous sweep
   reaches at most 170 px beyond its checkpoint. Even at starting speed
   60 steps clear that distance plus the player's radius. The recovery
   block is 495 px tall. The checkpoint is 31 steps past the latest
   possible rail landing. Even at starting speed, that adds 123 px,
   exceeding the maximum 72 px overhang plus the 43 px player radius.

Retry keeps the 160 px approach and counts back to the original start
clock, preserving hazard phases and positions. Selecting Infinity anew
draws a new seed. Objects retire 1,500 px behind the player and generation
stays at least 3,400 px ahead. No campaign course data changed.

## Measurements

Run `node tools/infinity-pace.js 20` with Node 24 from the repository root.
Rows 0–4 are the tiers, 5 is the first minute and 6 is the capped stretch.
Seeds 0–19 run to at least 190 planned flips each. Tier samples use the
destination gate's x. The initial start and last unsampled decision are
excluded. Rates aggregate by elapsed time. All timing columns are milliseconds.

| Sample | Decisions | Forced/min ≥ | Route/min | Gap p10 / median / p90 | Window min / median / p90 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Warm-up | 158 | 32 | 37 | 1517 / 1625 / 1783 | 967 / 1233 / 1383 |
| Pulse | 311 | 42 | 45 | 1183 / 1308 / 1433 | 600 / 875 / 1042 |
| Rush | 514 | 51 | 58 | 758 / 1058 / 1200 | 317 / 583 / 742 |
| Overdrive | 655 | 59 | 66 | 700 / 892 / 1117 | 192 / 433 / 558 |
| Expert | 2144 | 80 | 83 | 525 / 658 / 917 | 175 / 342 / 408 |
| First minute | 969 | 46 | 49 | 942 / 1192 / 1625 | 317 / 725 / 1208 |
| At 720 px/s | 1287 | 80 | 84 | 525 / 650 / 908 | 175 / 350 / 408 |

**Forced rate** is a conservative lower bound on survival for these sampled
checkpoint intervals, independent of crystals. At each gate, use the widest
possible safe center interval given the solid walls and centered needle
tips. Ignore the blades and intervening hazards. Test whether constant
downward gravity could reach the next interval from the highest legal start,
at zero speed. Relax position and velocity bounds whenever a lift could
catch the player. Mirror the calculation for upward gravity. If staying down
is impossible, some step must be up, and vice versa. A change between
required directions in disjoint successive intervals forces at least one
tap. Ignore inconclusive gaps and round the aggregate rate down. This
doesn't assert that every seed or every individual minute has the same rate.

**Route rate** uses the midpoint inputs. **Window** moves one tap at a time
by single simulation frames in both directions until collision, cooldown
or failure to rejoin the next landing. Adjacent taps stay fixed. These
widths describe contiguous one-tap tolerance on the tested route. Only
the inner 166.7 ms is certified for independent variation across all taps.

## Reproduction and regression coverage

- `npm run check` checks offline inventory, source limits, all games,
  the original Level 1 event hash and every campaign crystal route.
  The steady-input test starts at the first certified section exit after
  121 s on seed 42. Every period of 15–180 steps with every possible
  starting offset was tested. The best of 16,185 schedules lasted 4.375 s.
- `node tools/infinity-stress.js` uses 2,048 reproducible seeds spread
  across the unsigned 32-bit range. It generates 100 sections per seed,
  then regenerates them in the real Game and plays through the last
  checkpoint with timing offsets cycling through all 21 choices. All
  204,800 sections passed and all 399,327 crystals were picked up.
  There were 30,245 rejected proposals and three certified recovery
  blocks. The full sweep is separate from the quick test suite.
- The same command runs three uninterrupted 5,000-crystal replays.
  Seeds 42 and 4294967295 reached 2,594,316 and 2,592,336 px under normal
  acceleration. Seed 124905 started at the cap and reached 2,605,656 px.
  Each lasted over 60 minutes of simulated play. Peak retained counts were
  nine sections, seven special pass keys, eight collected IDs and 500 events.

## Browser verification

Install Chrome and run `npm start` from the repository root. In another
terminal, from the same directory, run the following. The browser driver is
optional and never shipped to players. Screenshots go to the current directory.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tools/infinity-browser.js
```

The optional argument is the game URL. The test opens a fresh 844 × 390
touch context and fixes seed 42. It drives the real game loop with controlled
display timestamps for the first 155 seconds. It then uses live Chrome
animation frames for 14 more taps. Both parts send trusted touchscreen
events through the canvas. No player coordinates or collision outcomes are
overridden. Local Chrome 159 reached 186 crystals on 187 taps after about
166 seconds. The live portion took 10.5 seconds on the test machine.

Compare `infinity-3.png` (spaced rail blocks), `infinity-40.png` (first lift
transfers), `infinity-145.png` (two short lift reversals with intervening
needle banks) and `infinity-155.png` (opposed cutter sweeps). The test also
checks portrait blocking, a deliberate crash, same-seed retry, Space, R,
best score persistence and offline relaunch. This is automated Chrome touch
emulation. Perceived difficulty and device-specific input latency still
depend on the player and hardware.
