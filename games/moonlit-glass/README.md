# Moonlit Glass

Reconstruct twelve stained-glass paintings, from five missing panes in the
opening window to twenty-one rotated panes in the final 5x5 mosaic. The
existing artwork is cropped live, with no new bitmap downloads.

Pick a pane, rotate as needed, then tap the empty space whose picture and
lead seams align. Every wrong placement counts; only a fully restored window
enters the gallery. Hints explicitly align and highlight one selected pane.
No timer, so careful observation remains more valuable than quick guessing.

- `src/mosaic.js`: progressive puzzle designs, shuffle, rotations, exact fits.
- `src/model.js`: save validation, legacy migration, campaign and gallery.
- `src/mosaic-board.js`, `src/mosaic-tray.js`: responsive touch targets.
- `src/puzzle.js`: coordination, feedback, saving and final reveal.
- `styles/mosaic.css`: full-screen, scroll-free mosaic and paged pane tray.

Previous completed windows and settings remain intact. An unfinished old
shape puzzle starts its mosaic equivalent at the same campaign position.
Replaying a painting shuffles and rotates the panes again.
Run `npm run check` from the project root.
