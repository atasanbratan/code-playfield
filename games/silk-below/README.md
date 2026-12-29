# SILK BELOW

An original 8-bit survival-horror game. Descend through three dark maze chambers,
retrieve three power fuses and escape. A rechargeable flash stuns nearby spiders;
three hearts per attempt. Spiders pursue with shortest-path search rather than
moving through walls. The legs use alternating four-leg groups with grounded
stance and a lifted recovery. This is a stylized gait, not a biological model.

Controls: WASD / arrow keys or the touch joystick; F or FLASH to use the lamp.
Escape / pause; sound toggle. Fullscreen is optional where supported.

The score and six cues are original WebAudio synthesis (no network assets).
The world uses a fixed 120Hz simulation with a low-resolution pixel renderer.
The seeded maze is connected, with extra loops for evasion. This establishes
reachability. A fixed-step route witness also completes the entire campaign
with actual movement, pursuit, flash timing and remaining lives. It is not
a guarantee that every possible player route is survivable.

Code Playfield's first-launch loader and selective offline cache are used.


## Horror art and readability pass

The miner now wears a bright helmet, canvas jacket, backpack and boots; an
independent flashlight follows aim. Eight articulated spider legs, fangs and
eye clusters remain legible at phone scale. Ray-cast lighting hides the eyes
behind rock, the lit corridors are readable, and the camera uses the entire
viewport. Close spiders tint the edges and add subtle scuttling to the
existing original synth score. The maze, collision radii and campaign
difficulty are unchanged. No external visual or sound assets were added.

## Deep horror art pass

Original detailed miner equipment and distinct creature colors, segmented
bodies and eye clusters. The abandoned pump station, egg-filled nest and
cocoon-lined final depth have different décor and stone palettes. The warm
occluded lamp, dust motes, focus camera, heartbeat, stereo scuttles, distant
water drops, objective ripples, chapter captions, and danger meter are driven
by actual game state. Reduced-motion settings disable extra motion. The
campaign rules, collision model, controls and seeded maze paths are retained.
No external assets. Browser verification uses fresh profiles and actual
keyboard/flash input; the user can judge subjective horror feel by playing.
