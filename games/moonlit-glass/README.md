# Moonlit Glass

A finite, untimed collection of twelve stained-glass shape puzzles. The
original design, PNG assets and mockups remain in the supplied moonlit-glass
handoff folder. The runtime uses optimized WebP copies at the original
dimensions, preserving the transparent piece padding and placement geometry.

- `src/levels.js`: source manifest translated to readable JavaScript.
- `src/model.js`: round state, unique restoration, replay and save validation.
- `src/puzzle.js`, `painting.js`: input, hints, 350 ms placement and reveal.
- `src/screens.js`, `settings.js`: home, gallery, admirer and configuration.
- `src/audio.js`: original synthesized music and quiet glass chords.
- `styles/`: responsive portrait/landscape, full screen and reduced motion.

The gallery is paged in sets of four so the game can remain scroll-free.
The app saves before the reveal; a reload always returns to a completed
painting after a correct tap. Gallery replay does not replace the campaign.
The game package is downloaded independently through the main hub.

Run `npm run check` from the project root. The tests validate twelve manifests,
all correct/incorrect choices, replay and saved settings.
