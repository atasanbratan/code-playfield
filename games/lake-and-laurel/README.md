# Lake & Laurel — Match. Relax. Bloom.

A first playable Lake Como chapter based on the supplied Lake & Laurel
design brief and illustration pack. 30 levels for Classic Match and 30
for Memory Garden. Six to sixteen tiles per board, independently saved
mode progress, no countdown or hint cost.

## How to play

- Tap matching illustrations; in Memory Garden reveal two porcelain cards.
- Correct matches score immediately; their independent animations never lock other cards.
- Hint reveals a pair for two seconds and never scores. A new tap can dismiss it or a mismatch.
- Pause, visit your garden, then resume exactly where you left off.
- Finish levels 1, 3, 4 and 5 to restore roses, bench, companion and fountain.
- Collect all twenty illustrations in the five-page album.
- Daily Puzzle uses a deterministic date seed, with past puzzles available.
  Rewards are awarded once per mode/level or daily date.
- All views fit the viewport. Settings, album and levels use pages; eight pairs use a 4 × 4 grid.
- On supported browsers enter Full screen from home and leave it from pause to hide Android system bars.
- Settings cover text and tile size, reduced motion, original synthesized
  music and sound, optional device speech, and difficulty for new boards.
- The broader multi-destination, additional garden-upgrade, hidden-object
  and commercial roadmap remains a future expansion, not a fake menu.

Progress is device-local and remains when offline game files are removed.
Save offline in the Code Playfield hub for full offline access.

## Structure

- `src/model/`: deterministic board generation, matching, persistence and rewards.
- `src/ui/`: live HTML controls, board timing, garden, album and settings.
- `src/audio.js`: original synthesized musical match feedback and ambient chords.
- `styles/`: independent responsive layout modules.

The owner supplied the generated illustrations at
`ai-video-editor/lake-and-laurel`. Only those game assets have been included:
20 faces, card reverse, two garden backgrounds and four decorative props.
The runtime uses optimized WebP copies. The specified alpha correction was
applied once to the four transparent decorations; RGB is preserved before
WebP encoding. Reference mockups, source PNGs and scripts are not shipped.
No external network media or libraries are needed.
