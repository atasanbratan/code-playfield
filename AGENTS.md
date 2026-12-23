# Code Playfield project rules

- Every source file must stay at or below 100 physical lines; aim for 75.
- Use normal formatting, meaningful names and clear small functions.
- Keep game state and the fixed-step simulation independent from rendering,
  browser input and audio. Put each game's source under its own folder.
- Do not introduce a framework or shared abstraction without a concrete need.
- Keep the user's existing gameplay, controls and public URLs working.
- Add tests for new behavior and run npm run check before commit.
- Verify browser keyboard/touch behavior, then verify the deployed Pages URL.
- Do not include secrets, production media, or unrelated local project files
  in this public repository.
