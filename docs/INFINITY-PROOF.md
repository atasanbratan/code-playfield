# Infinity Mode: mixed-section passability proof

The endless mode generates seeded, randomized sections on the go. Every
section is certified before insertion; restarting preserves its seed.

## Difficulty and available time

- Fixed simulation: 120 steps per second.
- Rail-to-rail center distance: 762 game pixels.
- Starting speed: 478 px/s; acceleration: 2 px/s per second.
- Speed cap: 720 px/s, reached after 121 seconds instead of 38 seconds.
- Maximum horizontal movement per step: 6 pixels.
- A full rail reversal takes 56 simulation steps, or 0.4667 seconds.
- Flip cooldown: 0.12 seconds; additional reaction allowance: 0.16 seconds.

## Mixed section geometry

A shuffled bag contains six kinds, with no adjacent identical sections:
static block, pulsing piston, needle bank, rotating cutter, floating
platform bridge, and a hybrid piston-and-needle section. After the first
intro block, every six sections include all six kinds.

Each section chooses one threatened rail and leaves the other rail clear.
The platform bridge also offers an alternate landing route; the guaranteed
primary crystal remains on the safe rail. Needles use exact triangle
collision. The rotor uses its actual rotating blade capsules, but safety
certification uses the conservative maximum circular envelope. Pistons
are certified at full extension, not a convenient momentary position.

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

Extra horizontal gap, type, dimensions, phase, and side vary by seed.
The constructive route starts on the rail opposite the first block and,
after clearing each section, either stays on that rail or flips to the
next section's safe rail. The certificate remains valid at the speed cap,
including every possible animated position. Each primary crystal is
reachable on this route. A player can still fail by flipping late or
unnecessarily; solvability is not automatic gameplay.

## Verification

- 1,000 seeds x 100 mixed sections = 100,000 certified placements. Every
  shuffled bag included all six types without adjacent repetition.
- 128 distinct seeds x 60 crystals = 7,680 reached at the maximum speed.
- One 180-crystal run under normal acceleration remained alive at
  181,800.008 game pixels. At most seven sections and 500 events were held.
- Deliberately too-short gaps, oversized hazards and unsafe rotor envelopes
  are rejected. Needle collision is tested against the actual triangle.
- The original Level 1 replay and all three campaign routes still pass.
