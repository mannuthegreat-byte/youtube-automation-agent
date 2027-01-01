# Marlo & Laura

A Shorts series: narrated 3D cartoon stories about why everyday engineering is the way it is. Marlo has a confident plan;
the plan is wrong; the narrator explains the real reason. Laura (bridge inspector, engineer) knows why. Neither speaks:
the narrator tells the story while they act.

- `kit/` · shared by every episode, so the characters stay the same: `chars.js` (Marlo and Laura: looks, rig, poses,
  expressions, `track()` and `animate()`), `toon.js` (cel shading, outlines, sky, set pieces), `captions.js` (word-by-word
  captions), `voice.py` (narrator with word timings), `voice_chatterbox.py` (Chatterbox narrator fitted to the
  `voice.py` timings; used by every episode), fonts.
- `characters/` · the character sheet (`characters.jpg`), the reference for every episode.
- `ep01-bridge-gap/` · Ep. 1 "Why Bridges Have Gaps" (45 s): `ep01-bridge-gap.mp4`, `poster.jpg`, `subtitles_en.srt`,
  `FACTS.md`, `CREDITS`, `TREATMENT.md`; rebuild with `build.sh`.
- `ep02-lauras-rules/` · Ep. 2 "Laura's Rules" (69.5 s): four emergencies years apart (oil fire, smoke, a power line
  on the car, a flooded road); same files as Ep. 1.
- `ep03-at-home/` · Ep. 3 "Laura's Rules: At Home" (62.5 s): four home mistakes (a gas leak at night, an earthquake, a
  sparking toaster, a carbon monoxide alarm), with a cold-open hook; same files as Ep. 1.
- `ep04-elevator/` · Ep. 4 "The Falling Elevator" (53.5 s): can you jump to survive a falling elevator? (No: speed and
  free fall); why it won't fall (ropes, governor, safety brakes); the real danger is climbing out of a stuck car.
- `ep05-earbuds/` · Ep. 5 "Silence From Sound" (50.5 s): how noise-cancelling earbuds work (anti-noise, two mics,
  why quick high sounds get through, why the tip size matters).
- `ep06-tracker/` · Ep. 6 "The Bag That Called Home" (56.5 s): how a lost-item tag is found with no GPS, SIM or internet
  (Bluetooth "I'm here" pings, passing phones relay locked reports, rotating code, anti-stalking alerts).
- `ep07-microwave/` · Ep. 7 "Lava Outside, Ice Inside" (52 s): why microwaves heat from the outside in (magnetron,
  water molecules flipping, a few cm deep, ice, hot spots and the turntable, the door mesh).
- `ep08-wings/` · Ep. 8 "Held Up by Thin Air" (52 s): how wings make lift (angle of attack, air shoved down, low pressure
  above), engines only push forward, a jet can glide; the paper-plane fix.
- `ep09-face/` · Ep. 9 "The Phone That Knows Your Face" (51.8 s): 3D face unlock (infrared dot projector, dots bend on a
  real face, 3D map, numbers kept on the phone, eyes-open check, the mask test).
- `ep10-ears/` · Ep. 10 "Why Your Ears Pop" (50 s): cabin air presses on the eardrum as a plane comes down; swallowing
  opens the tube to the throat, pressures even out, pop. The sweet trick.
- `ep11-tap/` · Ep. 11 "The Card With No Battery" (54 s): tap-to-pay (the reader's magnetic field powers a wire loop
  and chip in the card, one-time codes, only works a few cm away).
- `ep12-window/` · Ep. 12 "The Tiny Hole in the Plane Window" (53 s): the three panes of a cabin window, the breather
  hole in the middle pane (outer pane takes the pressure, middle pane is the spare, no fog or frost).
- `ep13-jam/` · Ep. 13 "The Traffic Jam From Nowhere" (54 s): phantom traffic jams (the 22-car ring-road test, each
  driver brakes harder, the jam rolls backwards, a big gap and smooth driving soak it up).
- `ep14-ice/` · Ep. 14 "Why Ice Is Slippery" (51 s): not pressure melting (a car on one skate only melts it at −1 °C);
  the loose top layer of molecules rolls like ball bearings; walk like a penguin.
- `ep15-heli/` · Ep. 15 "How a Helicopter Is Built" (74 s, script by the channel owner): Marlo goes from a ceiling fan
  on a garden chair to a helicopter, one problem at a time (torque and tail rotor, collective, cyclic and the swashplate,
  dissymmetry of lift and flapping hinges, autorotation). Laura walks to the pizza place and gets there first.
- `ep16-sub/` · Ep. 16 "How a Submarine Works" (74 s, script by the channel owner): Marlo goes from a sealed steel
  tube (it floats, a seagull moves in) to a submarine (ballast tanks, compressed air, a round hull, batteries or a reactor,
  sonar, oxygen from water). Laura went snorkelling; the octopus lives under the dock.
- `ep17-fridge/` · Ep. 17 "The Heater in Your Fridge" (78 s, script by the channel owner, informative cut): Marlo builds
  a fridge from a box of ice to the full loop (refrigerant, compressor, condenser coils, capillary tube) with temperatures,
  pressures and a colour key on screen, then frost and the defrost heater. Leaving the door open only heats the kitchen.

A new episode: copy an episode folder, link `kit -> ../kit`, write `voice/lines_en.json`, `story.js` and `main.js`.
