# Offline game packages

The service worker installs a small hub, not the game collection. A game page
requests its complete package in the background; the hub can also save it
explicitly. No server or account is needed.

## Releases and storage

- `tools/game-dependencies.json` lists each game and its shared dependency folders.
- `npm run precache` scans runtime files, adds normalized content hashes and sizes,
  and generates a small hub catalog plus independently fetched game manifests. Every game must be declared.
- The hub has its own release cache. Game files use content-addressed keys in one
  object cache. Identical assets, including shared Three.js, are saved once.
- A small metadata cache points to each complete game version. Download each
  required object, verify its hash, then commit the manifest. Previous versions
  remain playable if a download fails. Updates are explicit through the hub.
- Removal drops only the selected manifest, then collects unused objects. Scores
  are localStorage data and are not removed. Shared assets remain while referenced.
- The previous all-games PWA is migrated before activation; new users get no games
  until they play or save one. Browser storage eviction may remove downloads.
- Game files retain their requested URL when served, including relative imports.
  Use versioned shared library folders when upgrading external dependencies.

The displayed sizes are uncompressed package estimates, not exact device disk
usage; repeated shared files need not be fetched again. Save offline asks for
persistent browser storage when available, but the browser may decline.

## Adding a game

Put runtime assets in `games/my-game/`. Add its dependency folders to the JSON
even if empty. Put reusable libraries in versioned `shared/vendor/` folders.
Use the game card markup in the hub and import `../../pwa/register.js` on the
game page. Run precache and check, then test online and offline navigation.
