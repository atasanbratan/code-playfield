# Neon Rift

An original 3D light-wall duel. Your bike draws a solid wall of light; make every rival hit something first.
Win three rounds to clear a sector and open the next. There are five sectors and three difficulties.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Steer | Left / Right or A / D | Turn the phone like a wheel, or slide on the left half |
| Boost | Up, W or Shift | BOOST |
| Brake (turns tighter) | Down or S | BRAKE |
| Leap over a wall | Space | LEAP |
| Use a power | E, or 1 2 3 | Tap its button |

Phones play sideways; an upright phone shows a turn screen and a running round pauses behind it.
P or Escape pauses, C changes the camera and M toggles sound.

The gear opens the settings: sound, volume and, on phones, tilt or thumb steering and tilt strength. Tilt is the first
choice and puts brake and powers on the left, boost and leap on the right. Without a movement sensor, or when the player
refuses it, the thumb steers.

Boosting and leaping use energy. Ride close to any light wall, touch a floor cell or stop a rival to refill it.
A shallow touch scrapes along a wall for energy; a steep one shatters the bike. After 55 seconds the arena closes in.

## Powers

Everyone starts a round with one power. Floor cells give energy and the power they show; you can hold three.
A hit costs energy, and a bike without enough energy shatters. Leaping clears fireballs and seekers.

| Power | Effect |
| --- | --- |
| Fire | A fast straight shot. It also burns a hole in a light wall |
| Shield | Seven seconds. It takes one hit, or breaks you through one wall |
| Seeker | Follows a rival. Walls stop it |
| Pulse | Hits everyone near you and clears the light walls around you |

## Code

- `src/sim` is the fixed-step simulation. It has no rendering, input or audio and runs in the Node tests.
- `src/view` draws it: a mirrored pass for the floor, an HDR pass, then bloom and the film finish.
  `quality.js` lowers resolution when frames are slow.
- `src/garage.js` lists the bikes, riders and helmets. They change looks only and any of them fit together.
- `src/audio` holds the adaptive score, engine and cues. `src/ui` holds the menu, HUD, radar and controls.
- `src/game.js` runs the match flow and `src/save.js` keeps progress on this device.

Rendering uses the hub's shared Three.js 0.188.0 (MIT). Models, shaders, score and effects are original.
The menu plays the user-provided Wet Asphalt track from Pixel Relax, stored as night-drive.txt (lossless base64
transport, decoded to the original Ogg bytes in memory). No film music, branding or assets are used, and no code
from other games.

The hub owns installation, offline downloads and recently played. Run the hub's npm start and npm run check.
