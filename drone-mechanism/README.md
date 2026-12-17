# How a Drone Holds Still (English, 56.5 s, 9:16)

Color-Coded Mechanism style: a fictional quadcopter is cut open and coloured by system as the energy flows: yellow energy
(battery), green thrust (wires, speed controllers, motors, props), violet control (flight controller, gyroscope, GPS). One motor
is cut open to show its coils switching; a gust shows the control loop correcting in 0.155 s of real time.

- `drone-en.mp4`: the finished video (1080×1920, 24 fps, −14 LUFS). `poster.jpg`, `subtitles_en.srt`.
- `TREATMENT.md` (plan), `FACTS.md` (what each line and number rests on), `CREDITS`.
- `build.sh` rebuilds it. Source: `timeline.js` (every time), `drone.js` (geometry, shader, motion, camera), `overlay.js` (text),
  `mix.py` (score, foley, voice), `voice/lines_en.json` (script).
