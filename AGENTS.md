# Code Playfield project rules

- Aim for 75 lines; 100 physical lines is the default, not a reason to
  fragment cohesive code. A larger file is appropriate when splitting it
  would harm readability (e.g. level data, a cohesive renderer, or test fixture).
- For a justified exception, record the exact file path, maxLines and reason
  in tools/line-limit-exceptions.json. No blanket exceptions or compressed code.
- Use normal formatting, meaningful names and clear small functions.
- Keep game state and the fixed-step simulation independent from rendering,
  browser input and audio. Put each game's source under its own folder.
- Do not introduce a framework or shared abstraction without a concrete need.
- Keep the user's existing gameplay, controls and public URLs working.
- Add tests for new behavior and run npm run check before commit.
- Verify browser keyboard/touch behavior, then verify the deployed Pages URL.
- Do not include secrets, production media, or unrelated local project files
  in this public repository.
- Keep any upstream browser library byte-for-byte in a dedicated vendor folder.
  Record its version, license and SHA-256 in tools/vendor-manifest.json.
  Only these exact files are exempt from authored-code formatting checks.

- After modifying browser assets or adding a game, run npm run precache.
  It generates a content-versioned offline inventory; npm run check rejects stale versions.

- Every game must load pwa/game-interaction.css to disable accidental text
  selection and long-press callouts. Keep real editable fields usable.
