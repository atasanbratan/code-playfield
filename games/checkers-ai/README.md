# Checkers AI
A bilingual mobile checkers game using the user's existing neural network engine, not a replacement bot.

- English and Russian draughts; both original quantized NNUE weights included. In Vs AI, choose White or Black. White opens in Russian rules and Black in English, regardless of who controls that color. The selected side faces you and is retained for new matches, restarts and saved games.
- Level 1 picks any legal move; levels 2-10 use the original neural search in a worker.
- Only if a bot plays the first move of the entire match, closely rated openings may be varied.
  The opening table is checked against both shipped networks. Normal difficulty settings still
  apply after that, including level 2-9 scoring noise. Replays use the actual recorded moves.
- Select a legal piece, then each highlighted landing square. Multi-jump paths are distinguished; the Russian preview retains captured blockers until the complete move commits.
- The existing engine declares a draw after 80 quiet plies. It does not implement every tournament draw rule.
- Upstream browser distribution copied verbatim from Checkers AI commit 181d8dc (2026-12-29). Russian flying kings must continue a capture when an available landing permits it; choosing between different capture directions remains free regardless of capture count. The Russian NNUE was retrained under the corrected rules. English weights and worker are byte-identical to the previous release. Source parity: 400 positions per rule set and seven perft depths. No training checkpoint or unrelated files included. Saved historical games are retained as recorded; resumed play uses the updated rules.

## Licensing

Copyright (c) 2026 atasanbratan.

- The game interface (index.html, src/, styles/, logo.svg) and the two Checkers-specific hub artwork
  files are covered by [MIT](LICENSE-MIT.txt).
- The four distributed engine, worker and trained NNUE weight JavaScript files under vendor/
  are covered separately by [PolyForm Noncommercial 1.0.0](vendor/LICENSE-NONCOMMERCIAL.txt).
  The AI component is source-available, not OSI open source.
  Personal and educational use are permitted as specified in that license; separate permission
  from the rights holder is required for commercial use outside its terms.
- No repository-wide license is granted by these notices. Third-party dependencies retain
  their own licenses. All rights not granted are retained by their respective holders.
- For commercial licensing, contact the rights holder through the atasanbratan GitHub profile.

The supplied networks were trained by heuristic bootstrap and iterative self-play, not an
imported third-party dataset, according to the original trainer and its documentation.

## Game feel

- A bounded, independent overlay animates every hop. Bot search starts while the human piece travels.
- Valid next input settles current motion; restart cancels overlays and worker. Reduced-motion follows OS preference.

## Main menu

- The game starts at a dedicated setup screen. Choose AI, local two-player, or AI vs AI, then English or Russian rules.
- AI vs AI lets independently selected levels 1–10 play the same rule set. Both sides use the real search engine (level 1 is random legal moves).
- Pause at a turn boundary, step backward or forward through the exact played positions, resume, or adjust playback speed (0.5×–4×). The next move at the end of history is calculated by the current bot. Replay does not reroll searched moves. Speed changes the move interval and movement animation; a stronger bot may still take time to calculate. The completed contest remains available in Saved games.
- AI difficulty, selected modes, language and sound persist on the device. Every newly started match is stored on this device, with one snapshot per completed turn. Resume match restores the latest incomplete match after a reload. New match starts a separate archive record without deleting the old one.
- An AI search already in progress may complete silently while the menu is open. A not-yet-started search waits for Resume; replacing the game cancels the old worker.

## Saved games and mandatory-capture guidance

- Required captures show only legal landing markers, without changing the
  capturing piece's normal finish or its board square. A single eligible piece is automatically
  selected. Multiple eligible pieces show all legal first-hop landings until one is selected;
  shared landings require a choice. During a multi-jump, the guidance follows the same piece.
  Rules remain unchanged.
- Saved games lists past and current matches across all three modes. Playback starts from the
  original board, supports previous/next, pause/resume, 0.5x-4x and From start, and never runs AI.
  A partial match stops at its last saved turn. Multi-jumps are recorded after the complete turn.
- Games are local to this browser/device and origin. Clearing browser storage erases them; quota
  failures display a warning. No match history existed in older versions and cannot be reconstructed.

## Play online and watch live

Choose **Play online**, pick your rules and color, then create a room. Send the ten-character player code,
invitation link or QR code to one opponent. The first opponent reserves that seat in their browser tab.
A reload in that tab can reclaim the seat. Keep the host tab open and awake. Leaving ends the session.
After a win or draw, the host can start a rematch with colors reversed.

The host can choose **Share live** in any game, including AI matches and saved replays.
Share the separate six-character viewer code with up to five people. On a compatible TV browser,
choose **Watch live** from the hub, enter the code and select full screen. Viewers receive the current
position immediately and follow completed turns and replay steps. Stop sharing closes only the viewer room.
Older offline installs can use the Checkers card's download menu on the hub to update.

The host saves the match as local two-player history. Returning to an unfinished game through Resume
allows local play. It does not reopen an online room. Guest and viewer sessions do not overwrite local history.

### Connectivity and privacy

PeerJS Cloud introduces browsers. Online rooms keep the PeerJS defaults and add Metered STUN and
global TURN over UDP (80 and 443), TCP (80) and TLS (443). Some networks still block WebRTC.
Use a trusted group, since peers
may learn network addresses and anyone with a valid watch code can view the board and display names.
There is no account system or competitive anti-cheat. No video, microphone or screen capture is used.
Offline play makes no PeerJS or Metered connections.

The public browser key in `shared/rooms/ice.js` retrieves only the Code Playfield relay credential.
Anyone can use it against the shared trial quota. Monitor usage in Metered and disable or rotate
that credential if needed. Never publish the workspace secret. The browser keeps TURN passwords
in memory. If lookup fails or exceeds 3.5 seconds, the usual PeerJS routes remain available.

### Code layout

- `shared/rooms/` owns invitation codes, signaling, capacity, reconnects and data channels.
- `src/online/protocol.js` reads public board snapshots and matches input against the host's legal moves.
- `src/online/broadcast.js` publishes one committed position at a time. The round and turn index prevent
  delayed moves from applying to another turn or rematch.
- `src/online/remote.js` uses the existing board and animation code. A viewer has no input channel
  to the rules engine. The player sends only a move path with its round and turn.
- `src/online/controller.js` connects the room lifecycle to the match and invitation UI.
- The MIT-licensed PeerJS and QR Code Generator distributions are pinned in `tools/vendor-manifest.json`.
