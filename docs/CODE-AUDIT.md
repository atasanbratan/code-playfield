# Code audit and refactor

## Findings in the original release

| Finding | Resolution |
| --- | --- |
| One 149-line game HTML mixed code, CSS and page markup. | Separate page, CSS, source modules. |
| Very long compressed lines hid multiple responsibilities. | Format normally and enforce a 120-character line width. |
| Short names such as G, R, DT, c and obs hid their meaning. | Use GRAVITY, PLAYER_RADIUS, STEP_SECONDS, context and obstacles. |
| Game state, collision, sound and rendering were coupled. | Separate simulation, effects, visuals and browser entry. |
| Collision dimensions were repeated in the renderer. | Share obstacleBounds() and level definitions. |
| Browser-only tests and capture code were interwoven. | Pure Node tests plus a separate replay/diagnostic module. |
| Hub markup, CSS and SVG were combined. | Dedicated hub styles and SVG asset. |

## Regression proof

The original simulation event trace has SHA-256
`1a7dc8c9a7caa31c6480e4097e5f795aa91b15ec3fb9f69bb5bb7a0554065734`.

The refactored simulation produces the same hash for all 37 ordered events.
The complete original and new diagnostic results compare equal.
The perfect run still collects 12/12 crystals and wins at 14.5666667 seconds.
No input still hits the first obstacle at 0.425 seconds.
The code-size checker defaults to 100 physical lines (documented per-file exceptions allowed), rejects lines over 120
characters, and hidden control characters.

## Remaining deliberate limitations

- This is a static Level 1 prototype; no account or persistence.
- Canvas art uses local visual constants; these are not collision dimensions.
- Level 2 mechanics are not implemented. Add features after testing Level 1.
- Keyboard/touch are supported; physical phone testing remains separate from
  simulated mobile-browser testing.

## Browser regression results

The local HTTP hub was verified at a 390 x 844 mobile viewport, including its
styles and navigation. Real Chromium emulated touch started and flipped
gravity. Desktop Space flipped gravity and R restarted the level.
Nine sampled corridor images (frames 0, 4, 32, 60, 120, 360, 600, 840, 899) had
identical raw-pixel hashes against the previous public release. Text outside
the corridor now uses readable separators; gameplay geometry and effects stay
unchanged. Tests and style checks passed before publication.
