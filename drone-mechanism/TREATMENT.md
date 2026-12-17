# How a Drone Holds Still (English): treatment

Style: **Color-Coded Mechanism** (`styles/precise-mechanism`). Vertical 1080×1920, 24 fps, 56 s. English voice
(`en-US-AndrewNeural`, even and measured), English subtitles. Same subject as our Urdu isometric drone video, rebuilt for this
style: one machine, three systems, coloured as the energy flows.

## 1. Three candidate structures

1. **Fault hunt**: a drone wobbles; remove systems until the culprit shows. Rejected: needs a fault story, too long for 56 s.
2. **Comparison**: a toy helicopter next to a quadcopter, same colour roles. Rejected: two machines split a vertical frame.
3. **Follow the energy (chosen).** A grey drone hovers; a section plane cuts its shell; the three systems take their colours in the
   order energy flows (battery → arms → speed controllers → motors → props), then control (gyro + flight controller) closes the
   loop. Climax: a gust and the one correction that matters, in true slow motion. Ending: the camera rises until the drone is small
   over the ground, still cut open and coloured.

## 2. Logline and arc

*A hovering drone looks still. Inside, three systems never stop.*
Still outside → cut open → energy (yellow) → thrust (green), following the current out along an arm → why props spin both ways →
control (violet) → a gust, slowed: one motor in the accent speeds up and the drone levels → rise away.

## 3. Benchmark

- **Learn from** anatomy plates and section drawings: colour as the legend, hatched cut faces, leaders from dots on parts.
- **Don't take:** any real drone's shape, brand, or proportions; the Instagram reference's script or build-from-a-plank spine.

## 4. The machine (fictional, engineered)

A quadcopter in X layout, ~250 mm motor to motor. Centre body: a shell (neutral) over a stack: battery pack under the body
(energy, yellow), power board with leads, flight-controller board on top (control, violet) with a gyro chip and a GPS puck on a
mast (violet). Four tube arms (neutral) carrying wiring runs (green when dyed); an ESC pod at each arm root (green); four
outrunner motors (stator with 12 coils, bell with 14 magnets, green) and two-blade props (green). Props: front-left and rear-right
spin clockwise, the other two counter-clockwise. Accent red-orange for one thing at a time: the coil being switched (s5), the
motor on the low side (s8).

True numbers (FACTS.md): hover around 6,000 RPM on screen as a computed readout; props shown slowed and labelled; gyro loop "1–8
kHz" stated as "THOUSANDS / SECOND"; nothing is shown at real speed that would alias.

## 5. Shots

| # | Time | Line | Picture | Camera |
|---|---|---|---|---|
| 1 | 0–6.5 | s1 | all-neutral drone hovering, a slight bob; props blurred discs (slowed tag later) | slow orbit at 3/4 height |
| 2 | 4.8–6.5 | — | a section plane sweeps through the shell and arms' top: cut faces hatch in world space | orbit continues |
| 3 | 6.5–11 | s2 | inside revealed, all grey; three colour chips draw on as a key, top third | push in slightly |
| 4 | 11–16 | s3 | dye spreads from the battery connector across the pack: **BATTERY** label | crane down to the body |
| 5 | 16–21.5 | s4 | dye travels from the power board out along one arm's wires to its ESC: **SPEED CONTROLLER** | low tracking along the arm (signature) |
| 6 | 21.5–28 | s5 | motor bell lifts (explode one motor): 12 coils, one at a time in the accent, the magnet bell turning after them; readout RPM | push-in to the motor, slow motion stated |
| 7 | 28–35.5 | s6 | locked overhead; props slowed ×1/80, CW/CCW arrows, twist arrows on the body cancel; 33–35 all set clockwise: the body starts to turn (red arc), then snaps back | locked overhead |
| 8 | 35.5–41 | s7 | violet dye from the gyro chip across the flight controller and GPS mast: **GYROSCOPE**, "SENSES TILT · THOUSANDS/SEC" | orbit down to the stack |
| 9 | 41–49 | s8 | 0.8 s of silence; a gust (air lines) rolls the drone; still at 40× slower, so 6 s of film is 0.155 s of real time (a live readout says so, with gyro readings and tilt); low-side motor in the accent, its RPM readout climbs; drone levels | side view, locked |
| 10 | 49–56 | s9 | everything running coloured, cut kept; title block draws | crane up and away until the drone is small over the ground |

## 6. Beats and cue map (90 BPM, beat 0.667 s)

Section cut on a downbeat (4.8); each dye starts on a beat; the coil sequence in s5 steps on eighth notes; music drops out for the
gust (41.0–41.8) and the first sound after the silence is the gust; the levelling lands on a downbeat with one held note.

## 7. Sound design

Score: plucked and struck (harp-like pluck, marimba, glockenspiel, pizzicato bass), light, building as each system joins. Energy =
low pluck, thrust = marimba figure, control = glock. Foley: a thin metallic swish for the cut; a tooth-rate motor hum following
each motor's speed (drops in pitch with the slow-motion); soft electrical ticks for coil switching; air for the gust; a click when
each label draws. Music ducked ~10 dB under the voice, −14 LUFS, peak ≤ −1 dB.

## 8. Type and subtitles

Inter 600 for labels and the title block, IBM Plex Mono caps for readings (`RPM`, `×1/20 SLOWED`, `FIG.`). One primary label at a
time; earlier ones go grey. Subtitles bottom-left, no plate, English, sized for a phone (~44 px), held ≥ speech + 0.6 s; nothing
important composed in that corner. End: a drawing title block (ink rules, mono field names).

## 9. Not the demo (checked after reading DEMO.md)

See section 10, written after reading it.

## 10. Compared with the demo (after reading DEMO.md)

| | Demo (watch) | This film | Differs |
|---|---|---|---|
| Structure | dye → comparison frame → remove a layer → slow tick | dye by energy flow → one motor's commutation → spin directions (gag) → control loop → gust correction | yes |
| Opening | fast pull-back from a ticking dial | slow orbit of a hovering object, a section plane sweeping through it | yes |
| Signature shot | the 4,800× overhead comparison | low tracking shot along one arm, then the motor bell lifting to show its coils switching | yes |
| Camera path | landscape, crane through a wedge cut | vertical, orbit → crane → arm-skim → overhead → side → rise away | yes |
| Score | 150 bpm, D major, harp-led | 90 bpm, G major, marimba-led, pizzicato bass, glock for control | yes |
| Climax | one tick at 1/40 | the gust correction at 1/20 | **same move** (true slow motion), different contact |
| Ending | dial and case return, cut kept | camera rises away; drone small and coloured over the ground; own title block | yes |

## 11. Changes while building

- One speed for the whole film (40× slower, stated in every figure line) except the motor close-up (2,000× slower, so the coil
  switching can be read). The climax stays at 40×: the correction takes 0.155 s of real time, which is the number on screen.
- In the motor shot the hero prop lifts off (explode) so the cut bell, coils and magnets are not hidden behind it.
- The accent in the climax covers the hero motor and the speed controller that drives it (STYLE.md §3: the protagonist and the
  control that drives it).
