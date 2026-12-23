# Infinity Mode: constructive passability proof

Infinity Mode generates obstacles by seed. Retry repeats that seed; choosing
Infinity again creates a new course. Every obstacle is certified before it is
inserted, and the generator retains only nearby objects.

## Physics

- Fixed simulation: 120 steps per second.
- Rail center distance: 762 game pixels (corridor minus the player diameter).
- Original starting speed: 478 pixels/s.
- Endless acceleration: 9 pixels/s per second.
- Speed limit: 820 pixels/s (maximum movement per step: 6.833 pixels).
- Full rail-to-rail reversal takes 56 simulation steps, or 0.4667 s.
- Flip cooldown: 0.12 s.
- Additional reaction allowance: 0.16 s.

## Certificate

For each upcoming obstacle, its maximum possible height (including piston
movement) must leave a clear opposite rail. Every adjacent pair must leave
at least this horizontal gap:

```text
ceil(2 * player radius
     + 2 * max movement per step
     + speed limit * (rail travel time + cooldown + reaction allowance))
= 712 pixels
```

The two extra simulation steps cover the position overshoot when a flip is
issued between discrete steps. A constructive route begins by choosing the
rail opposite the first obstacle. After fully clearing each obstacle, it
either stays on the same rail or flips to the next certified safe rail.

The block widths, heights, sides and the extra gap above 712 vary randomly.
Moving pistons have a bounded actual height. Since the opposite-rail corridor
is always free and the transfer gap is computed at maximum speed, no random
sequence can force an impossible transition under these modeled controls.
Players can still fail by late or unnecessary input; solvability does not mean
the game plays itself. The offline route verifier is not used for player inputs.

## Verification

- 1,000 seeds x 100 generated obstacles = 100,000 certified placements.
- 128 distinct seeds x 60 crystals = 7,680 crystals reached via constructive
  gameplay routes while already traveling at the maximum speed.
- A separate 180-crystal run included normal acceleration and the speed limit.
  It remained alive at 181,959.925 game pixels; at most seven obstacles and
  423 events remained in memory.
- A deliberately undersized gap and oversized hazard both fail certification.
- All original Level 1 events remain identical and all campaign routes pass.
