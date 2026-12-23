# Orbital Shield (public beta)

Defend a fictional lunar colony from incoming asteroids. A virtual energy
projector sits in the foreground; the phone is the controller.

## Play

Use a supporting smartphone browser over HTTPS. Hold the phone in portrait or landscape with
both hands. Grant motion permission at the start screen if requested, then
hold still for a moment to calibrate. Turn/tilt to aim; a deliberate
forward-back motion sends one energy pulse. Adjust the motion threshold in the setup screen. Score comes from accuracy,
not from the force of movement. You may play seated. Take breaks as needed.

There are no onscreen control buttons during a mission. Hold the screen for
450 ms to pause. Backgrounding the page or losing sensor data also pauses.

## Implementation

- `input/`: relative orientation and motion gesture detection. No data is sent
  or persisted. Calibration uses the initial orientation, not magnetic north.
- `world/`: 3D positions, camera projection, fixed-step mission simulation.
- `render/`: perspective canvas presentation, original vector art, cockpit HUD.
- `audio.js`: synthesized original energy and impact cues.
- `main.js`: connects browser sensor events, UI, simulation and renderer.

The game has three escalating waves and a 35-second maximum mission length.
It uses real WebGL 3D geometry with a Canvas fallback on older phones.
Physical-device sensor tuning is still required; browser emulation can test
the pipeline but cannot establish real sensor behavior.

## Local development

Run `npm start` from the Code Playfield repository and open
http://127.0.0.1:8080/games/orbital-shield/ for development. A smartphone
needs an HTTPS origin for sensors; the local server is desktop loopback
only. Test the public beta on your phone at [Orbital Shield](https://atasanbratan.github.io/code-playfield/games/orbital-shield/).

Use `npm run check` to run all game and project tests.

## Browser proof (development)

A real Chromium page at 390 x 844 with simulated sensor events confirmed
permission entry, calibration, score +100 from one forward-back pair, hidden
controls during play, a manual hold-to-pause, resume and automatic pause when
sensor events cease. There were no JavaScript exceptions. Sensor injection
is not physical-phone validation. The connected ADB device was unavailable.

## Visual and control upgrade

- Tilt-to-aim works in landscape and portrait. Rotation during a mission
  resizes the scene without resetting the run.
- Motion threshold is adjustable before play; default requires a deliberate
  forward/back gesture. Stronger movements never grant extra points.
- Asteroids require two or three hits. The target lock shows remaining health.
- A fictional atmospheric moon explains the glowing meteor plasma and tails.
- Vibration is optional and depends on phone/browser support. No sensor data
  leaves the device.
- Three.js 0.188.0 is a pinned MIT-licensed upstream browser distribution.
  Vendor files are checksum-verified separately from authored code.
