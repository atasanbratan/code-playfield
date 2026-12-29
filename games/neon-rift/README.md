# Neon Rift

An original 3D light-trail survival game. Use arrow keys or A/D; on a phone use the left/right buttons.
P or Escape pauses/resumes. Change the camera and sound using the top controls.
Choose Rookie, Pro or Elite. Last rider standing wins each round, first to three wins the match.

The fixed-grid simulation is independent from input, rendering and audio. Rivals use bounded flood fill
to evaluate connected space. All riders move simultaneously, so head-on collisions eliminate all involved.
The procedural geometry and city are original. Rendering uses the hub's shared Three.js 0.188.0 (MIT).
Original user-provided Wet Asphalt soundtrack from Pixel Relax, included here as night-drive.txt (lossless base64 transport, decoded to original Ogg bytes in memory).
No external movie soundtrack, branding or assets are used.

The hub owns installation, verified offline downloads, cache sharing and recently played.
There is no independent service worker. Run the hub's npm start and npm run check.
