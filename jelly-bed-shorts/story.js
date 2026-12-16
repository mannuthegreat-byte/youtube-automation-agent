// One timeline for picture, score, foley and captions. 120 BPM: 1 beat = 0.5 s, 1 bar = 2 s.
export const BPM = 120, BEAT = 60 / BPM;

// Shots: [t0, t1, name, accent]
export const SHOTS = [
  [0.0, 3.0, 'hook', '#ff3b5c'],
  [3.0, 9.0, 'straw', '#ff3b5c'],
  [9.0, 14.5, 'mango', '#ffa424'],
  [14.5, 20.5, 'mint', '#5fe3ff'],
  [20.5, 26.0, 'rainbow', '#b48cff'],
  [26.0, 31.5, 'mess', '#ff4f9a'],
  [31.5, 36.0, 'lineup', '#ffffff'],
];
export const DUR = 36.0;
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

// Voice line starts (one line per shot)
export const VO = [
  { id: 's1', t: 0.15 }, { id: 's2', t: 3.25 }, { id: 's3', t: 9.25 }, { id: 's4', t: 14.75 },
  { id: 's5', t: 20.75 }, { id: 's6', t: 26.8 }, { id: 's7', t: 31.75 },
];

// Key actions
export const T = {
  sweep: [0.1, 2.6],
  glowOn: 1.4,
  drop: 5.5, impact: 6.0,                 // Level 1: ball falls, lands on the downbeat
  rocks: [10.5, 11.5, 12.5, 13.5],        // Level 2: turn-over hits
  frost: [15.6, 18.4],                    // Level 3: frost lifts
  rings3: [16.5, 18.5],
  apart: [20.5, 22.8], snap: 24.5,        // Level 4: exploded view → snap on a downbeat
  silence: [26.0, 26.8],
  dripStart: 27.4, dripFall: 28.6, splat: 29.0,
  nums: [32.2, 32.7, 33.2, 33.7],         // line-up numbers
};

// Titles drawn in the picture (language-independent)
export const TITLES = [
  { t0: 3.0, t1: 9.0, big: 'LEVEL 1', small: 'STRAWBERRY' },
  { t0: 9.0, t1: 14.5, big: 'LEVEL 2', small: 'MANGO' },
  { t0: 14.5, t1: 20.5, big: 'LEVEL 3', small: 'BLUE MINT' },
  { t0: 20.5, t1: 26.0, big: 'LEVEL 4', small: 'RAINBOW' },
];

// Sound events (read by mix.py through events.json)
export const SFX = [
  { t: 0.1, type: 'sweep', d: 2.5 },
  { t: 2.4, type: 'riser', d: 0.6 },
  { t: 5.5, type: 'fall', d: 0.5 },
  { t: 6.0, type: 'squish', big: 1 },
  { t: 6.0, type: 'impact' },
  { t: 6.35, type: 'wobble', d: 1.6 },
  ...[10.5, 11.5, 12.5, 13.5].map((t, i) => ({ t, type: 'slosh', pan: i % 2 ? .5 : -.5 })),
  { t: 15.6, type: 'frost', d: 2.8 },
  { t: 16.5, type: 'ding', f: 1568 }, { t: 18.5, type: 'ding', f: 2093 },
  ...[0, 1, 2, 3, 4, 5, 6].map(i => ({ t: 20.6 + i * 0.22, type: 'puff', pan: (i - 3) / 4 })),
  { t: 24.0, type: 'riser', d: 0.5 },
  { t: 24.5, type: 'snap' },
  { t: 27.4, type: 'stretch', d: 1.2 },
  { t: 29.0, type: 'splat' },
  ...[32.2, 32.7, 33.2, 33.7].map((t, i) => ({ t, type: 'ding', f: [1319, 1568, 1760, 2093][i] })),
];
