// One timeline for "How a drone holds still" (56.5 s, vertical). Picture, sound events and subtitles all read these numbers.
// Music: 90 bpm, beat 0.667 s. The machine is shown 40× slower than real time throughout (props at 6,000 rpm would alias),
// and 2,000× slower for the motor close-up. Speed changes are smooth; machine time is the integral of the speed curve.
export const FULL = 56.5;
export const BPM = 90, BEAT = 60 / BPM;

export const VO = [
  { id: 's1', t: 0.5,  en: 'This drone is hovering perfectly still. Inside it, nothing is still.' },
  { id: 's2', t: 6.6,  en: 'Cut it open, and every part belongs to one of three systems.' },
  { id: 's3', t: 11.2, en: 'Yellow is energy. One battery feeds everything on board.' },
  { id: 's4', t: 16.2, en: 'Green turns that energy into thrust. Current runs out along each arm to a speed controller,' },
  { id: 's5', t: 21.7, en: "which switches the motor's coils in turn, so its magnets chase them round, thousands of times a minute." },
  { id: 's6', t: 28.4, en: 'Two propellers spin clockwise, two counter-clockwise, so their twisting cancels out.' },
  { id: 's7', t: 35.8, en: 'Violet is control. A gyroscope feels every tilt, thousands of times a second.' },
  { id: 's8', t: 42.3, en: 'When a gust lifts one side, the flight controller speeds up the motor on the low side, and the drone levels out.' },
  { id: 's9', t: 50.0, en: 'Energy, thrust, control. Three colours, one steady hover.' },
];

export const SLOW = 1 / 40, DEEP = 1 / 2000;
// [film t, fraction of real time]
export const SPEED = [[0, SLOW], [21.6, SLOW], [22.9, DEEP], [26.6, DEEP], [27.9, SLOW], [FULL, SLOW]];

export const CUE = {
  cut: 4.8,            // the section plane sweeps through the shell (to 6.3)
  three: 7.3,          // "Three systems." + the colour key
  energy: 11.8,        // yellow from the battery connector
  pdb: 12.5,           // the power board and leads
  thrust: 16.4,        // headline "Thrust."
  wire: 17.0,          // green runs out along the hero arm
  esc: 17.6,
  motor: 18.5,
  prop: 19.1,
  others: 19.4,        // the other three arms
  bellCut: 21.9,       // the hero motor's bell is cut open (to 22.6)
  coils: 23.0,         // coil switching readable (deep slow motion)
  bellClose: 27.6,
  over: 28.0,          // locked overhead
  allCW: 33.0,         // "what if all four spun clockwise?"
  back: 35.0,
  control: 35.9,       // violet from the gyro chip
  gyro: 37.4,
  hush: 41.0,          // music out
  gust: 41.8,          // the gust arrives (first sound after the silence)
  react: 42.4,         // the low-side motor speeds up
  level: 46.4,
  settled: 48.2,
  rise: 49.0,
  credit: 53.0,
};

// dye groups: origin key, start, duration, system
export const DYE = [
  { g: 'battery', from: 'conn',  t0: CUE.energy, dur: 0.9 },
  { g: 'pdb',     from: 'pdbIn', t0: CUE.pdb,    dur: 0.8 },
  { g: 'arm0',    from: 'root0', t0: CUE.wire,   dur: 2.6 },   // wires, ESC, motor, prop of the hero arm (the front travels out)
  { g: 'arm1',    from: 'root1', t0: CUE.others, dur: 1.6 },
  { g: 'arm2',    from: 'root2', t0: CUE.others + .25, dur: 1.6 },
  { g: 'arm3',    from: 'root3', t0: CUE.others + .5, dur: 1.6 },
  { g: 'ctrl',    from: 'gyro',  t0: CUE.control, dur: 1.4 },
];
