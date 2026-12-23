# Infinity Mode: progressive mixed-section passability proof

The endless mode generates seeded, randomized sections on the go. Every
section is certified before insertion; restarting preserves its seed.

## Difficulty and available time

- Fixed simulation: 120 steps per second.
- Rail-to-rail center distance: 762 game pixels.
- Starting speed: 478 px/s; acceleration: 2 px/s per second.
- Speed cap: 720 px/s, reached after 121 seconds. Not increased.
- Maximum horizontal movement per step: 6 pixels.
- A full rail reversal takes 56 simulation steps, or 0.4667 seconds.
- Flip cooldown: 0.12 seconds; additional reaction allowance: 0.16 seconds.

The previous random side selection could leave several obstacles on the
same rail, creating long stretches without a tap. Every new section now
switches sides; a rotor has an anchored rail block even between blade sweeps.
Obstacle heights and rotor radii grow with the tier. A seeded variety of
shapes and distances changes the timing of each flip.

| Tier | Distance threshold | Extra gap above certified minimum | Median tap interval |
| --- | ---: | ---: | ---: |
| Warm-up | 0 | 140–250 px | 2.24 s |
| Pulse | 7,000 | 90–170 px | 2.07 s |
| Rush | 18,000 | 45–105 px | 1.81 s |
| Overdrive | 33,000 | 15–55 px | 1.58 s |
| Expert | 52,000 | 0–25 px | 1.39 s |

Measured on 20 deterministic 140-crystal proof routes with the normal speed
ramp. These are simulated recommended tap intervals, not player telemetry.
The longest observed interval was 2.63 seconds; expert minimum 1.09 seconds.
The HUD shows the current tier and a distinct effect signals a tier change.

## Mixed section geometry

A shuffled bag contains six kinds, with no adjacent identical sections:
static block, pulsing piston, needle bank, rotating cutter, floating
platform bridge, and a hybrid piston-and-needle section. After the first
intro block, every six sections include all six kinds.

Each section threatens one rail, alternating between floor and ceiling,
and leaves the other rail clear. The platform bridge also offers an alternate
landing route; the guaranteed primary crystal remains on the safe rail.
Needles use exact triangle collision. Rotors use actual rotating blade
capsules, while the safety certificate uses their maximum circular envelope.
Pistons are certified at full extension, not a convenient momentary position.

## Certificate

Every shape must lie inside the section horizontal bounds, and the maximum
vertical extent (including motion, spike tips and full rotor sweep) must
leave at least the opposite player diameter plus a 60-pixel margin.

The closest allowable gap between the end of one section and the start of
the next uses the worst-case speed:

```text
ceil(2 * player radius
     + 2 * maximum movement per step
     + speed cap * (rail travel time + cooldown + reaction allowance))
= 636 pixels
```

Extra horizontal gap, type, dimensions and phase vary by seed. A constructive
route starts on the rail opposite the first block and flips to the next
safe rail after clearing each section. The certificate remains valid at the
speed cap, including every possible animated position. Each primary crystal
is reachable; the player can fail by flipping late or unnecessarily.

## Verification

- 1,000 seeds x 100 mixed sections = 100,000 certified placements. Every
  shuffled bag includes all six types without adjacent repetition.
- 250 seeds x 119 transitions confirm alternating sides and tier gaps.
- 128 seeds x 60 crystals = 7,680 reached at maximum speed.
- 32 seeds x 100 crystals = 3,200 reached at maximum speed despite delayed
  flips at the certified 160ms allowance.
- A 180-crystal run under normal acceleration remained alive at
  176,112.008 game pixels; at most seven sections and 500 events retained.
- Bad gaps, oversized hazards and unsafe rotor envelopes are rejected.
- Original Level 1 replay and all three campaign routes still pass.
