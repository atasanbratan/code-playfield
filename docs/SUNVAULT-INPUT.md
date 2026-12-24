# SUNVAULT: responsive matches and victory

- The deterministic model resolves each move and all cascades synchronously. The UI immediately paints the settled board and saves progress.
- Shatter particles and spark bursts are drawn over the board on non-interactive layers. No delayed animation can repaint older game state or prevent the next input.
- Rejected moves consume no turn. Pause cancels cosmetic effects without changing the board or stored progress.
- A victory fades all 64 tile contents in a staggered wave and breaks them into textured shards. They rotate, fall, bounce and fade before the completion dialog opens. Reduced-motion settings skip the celebration delay.
- The canvas uses a capped device-pixel ratio and a bounded particle count. It reuses existing gemstone assets; no additional download beyond a small script.

## Regression checks (2026-12-24)

Mobile-emulated Chrome: 13 legal rapid matches (alternating actual swipes and taps), with 11 of the first 12 moves starting while previous spark effects were still present. The first 12 moves produced 23 cascade waves. After each move, the visible tiles and complete saved game were compared with the model outcome. Invalid swap, pause/resume and reload retained exact state; no JavaScript exceptions.

A fresh chamber-one win also showed actual nontransparent pixels on the shard canvas with the completion dialog still closed. The result opened after about 1.77 seconds, following the victory shatter. The original 10-chamber deterministic routes are unchanged.
