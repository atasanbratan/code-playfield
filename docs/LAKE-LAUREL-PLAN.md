# Lake & Laurel: Lake Como release plan

Goal: the garden becomes the player's own, and there is a small, kind reason
to open it every day. One finished destination, no locked or fake menus.

## Order of work

1. Fix defects in the shipped prototype.
2. Levels 31-50 and 20 garden upgrades (the first four keep their levels).
3. Garden choices: rose colour, fountain, cat coat and name, light, melody.
4. Feel: card deal and flip, petals, butterflies, a real melody per puzzle.
5. Daily: a gift on the path, an illustrated archive, a project that never expires.
6. Replay on phone, small landscape and desktop sizes; old saves; offline.

## Garden upgrades

| Level | Upgrade | Level | Upgrade |
|---:|---|---:|---|
| 1 | First roses | 20 | Iris border |
| 3 | Garden bench | 23 | Seashells |
| 4 | Garden companion | 25 | Fountain goldfish |
| 5 | Marble fountain | 28 | Tea on the bench |
| 7 | Blue butterflies | 30 | Evening lanterns |
| 9 | Watering can | 33 | Cherry tree |
| 11 | Sunflower row | 36 | Violin and serenade |
| 13 | Robin | 40 | Sailboat |
| 15 | Lemon tree | 45 | Lighthouse |
| 18 | Bicycle | 50 | Villa in bloom |

## Asset inventory

Everything derives from the owner's supplied illustrations; nothing was bought
or downloaded. `tools/lake-laurel-art.py` rebuilds each file from the source PNGs:
cut-outs of the matching faces, colour variants of roses, fountain and cat, and
two trees and a garland composed from the same flowers and fruit.
Lanterns, light, water, particles, music and sound are drawn or synthesized in code.

## Rules kept

Matches commit synchronously and never wait for animation. Existing saves,
daily boards and rewards stay valid. No streak loss, timers, ads, accounts,
telemetry or purchases. Every view fits the screen without scrolling.

## Later

Provence (needs its own painted scenery), the hidden-object scene, seasonal
gardens, translations, and play sessions with people aged 55 and over.
