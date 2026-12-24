# SUNVAULT: physical turn playback and recorded feedback

Implemented using the supplied GAME_FEEL.md, TURN.html and data/feedback.json as timing references.

The simulation commits and saves the complete turn immediately. Presentation has its own elapsed-time clock and actual trace: before/swapped boards, piece IDs, damaged blocks, fresh and existing gem origins, clipped gravity segments, and real per-wave HUD deltas. The prototype's fixed replay refills are not used in campaign gameplay. A new pointer gesture or keyboard selection finalizes the preceding visual turn synchronously, then accepts input against the exact settled board; no animation gate blocks a player. Pause, retry and hiding the page cancel effects and sample voices cleanly.

Default play shows 140 ms swaps, 60 ms anticipation (140 ms for spells), 150 ms clear, acceleration over 120–290 ms gravity, 55 ms landing, plus a 320 ms portal transfer. Selection lifts and follows the finger a little without moving the hit grid. Rune target highlights mark actual model-selected cells; glyphs travel to the HUD; normal cascades progressively pitch the match sample. A victory completes the real match, then plays the all-tile shard celebration before the reward. A saved pending victory opens its reward once after interruption.

Original match.wav, portal.wav and eclipse.wav were encoded from the user's source recordings without composing or inventing additional audio. The three .bin runtime assets contain compressed MP3 bytes decoded into WebAudio buffers; this avoids browser media-request cache handling problems while keeping bytes hash-verified and offline available. They total 86,580 bytes and preserve measured onsets. Eight-voice cap, eclipse ducking, optional haptics and missing-cue silence follow the guide. No generated score or absent sound effects are included.

## Verification

- 103 automated tests pass, including all 30 chamber routes, exact trace paths across 300 turns, and timeline dispatch tests at 30, 60 and 120 FPS.
- Comparison with the prior model: 599 turns and 1,171 waves produce identical saved gameplay states and original wave outcomes.
- Actual mobile-emulated Chrome: two-wave normal turn showed real swap, anticipation and clipped gravity; both supplied match samples started with 60 ms offset, playback rates 1.0 and 1.04. All three clips returned HTTP 200 and decoded to 0.6, 1.3, and 2.6 seconds.
- Twelve consecutive actual touches/swipes made during playback (11 overlapping preceding visuals), verified exact committed boards, pause/reload, and no JS exceptions. Victory reward after about 3.61 seconds for the tested chamber; saved pending reward cleared. Full 79-file 1.47 MB offline package verified and reopened without local server.
- Dynamic boss attack mechanics, unique recorded elemental/reward/ambient cues and additional guardian character artwork remain future items; physical-device FPS and output latency require phone testing.
