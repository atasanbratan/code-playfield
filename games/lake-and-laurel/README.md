# Lake & Laurel — Match. Relax. Bloom.

The complete Lake Como chapter, based on the supplied Lake & Laurel design
brief and illustration pack: 50 levels each for Classic Match and Memory
Garden, twenty garden upgrades, and something small and new every day.
No countdown, lives, hint cost, streak loss, adverts or purchases.

## How to play

- Tap matching illustrations; in Memory Garden reveal two porcelain cards.
- Correct matches score immediately; their independent animations never lock other cards.
- Each match plays the next note of that puzzle's phrase. The last pair resolves it.
- Hint reveals a pair for two seconds and never scores. A new tap can dismiss it or a mismatch.
- Twenty levels between 1 and 50 restore something in the garden, in either mode.
- Every finished puzzle, replays included, also opens one flower of a five-puzzle
  garden project. Projects never expire.
- Decorate: choose roses, fountain, the cat's coat and name, garden light and melody.
- The garden follows your clock: morning, day, golden hour and lamplit evening.
- One small gift waits on the path each day. Missed days cost nothing.
- Daily Puzzle keeps an illustrated archive; every past date stays open.
- Collect all twenty illustrations and tap one in the album to read its note.
- All views fit the viewport. Boards have 6 to 24 cards, up to 20 by level.
- The phone's Back button returns to the garden; board and selection are kept.
- Settings cover text and tile size, reduced motion, music, sound, optional
  device speech, and difficulty for new boards.

Progress is device-local and remains when offline game files are removed.
Save offline in the Code Playfield hub for full offline access.

## Structure

- `src/model/`: boards, matching, saves, the garden catalog and daily content.
- `src/audio/`: synthesized instruments, two original pieces, effects and nature.
- `src/ui/`: live HTML controls, garden scene, companion, particles and views.
- `styles/`: independent responsive layout modules.
- `tools/lake-layout-audit.js`: plays every view at ten screen sizes and reports
  anything cut off, overlapping or too small.
- `tools/lake-laurel-art.py`: rebuilds the garden art from the owner's source PNGs.

To add an upgrade, add it to `REWARDS` in `src/model/garden.js` and place it in
`src/ui/garden-layout.js`. Saves restore upgrades from finished levels, so
existing players receive new ones automatically.

All illustrations derive from the owner's pack at `ai-video-editor/lake-and-laurel`.
Garden pieces are cut-outs, colour variants and compositions of that art; lamps,
light and particles are drawn in code. No external media or libraries are used.
