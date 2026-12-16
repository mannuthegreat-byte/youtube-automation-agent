// One timeline for picture, sound and captions. 100 BPM: beat = 0.6 s.
export const BEAT = 0.6;
export const DUR = 56.0;

// [t0, t1, name]: one spoken line per section
export const SECS = [
  [0.0, 5.5, 'hook'], [5.5, 10.5, 'frame'], [10.5, 17.0, 'motor'], [17.0, 22.5, 'esc'], [22.5, 29.0, 'props'],
  [29.0, 37.0, 'brain'], [37.0, 43.0, 'gyro'], [43.0, 48.0, 'gps'], [48.0, 56.0, 'end'],
];
export const secAt = t => SECS.find(s => t >= s[0] && t < s[1]) || SECS[SECS.length - 1];
export const VO = [
  { id: 's1', t: 0.3 }, { id: 's2', t: 5.7 }, { id: 's3', t: 10.7 }, { id: 's4', t: 17.2 }, { id: 's5', t: 22.7 },
  { id: 's6', t: 29.2 }, { id: 's7', t: 37.2 }, { id: 's8', t: 43.3 }, { id: 's9', t: 48.4 },
];

export const T = {
  burst: [3.0, 4.0],                     // the drone comes apart
  land: {                                // when each part flies back in
    frame: 6.0, motor0: 11.1, motor1: 11.7, motor2: 12.3, motor3: 12.9, esc: 17.6,
    prop0: 23.1, prop1: 23.7, prop2: 24.3, prop3: 24.9, brain: 29.6, gps: 43.6,
  },
  inset3: [13.4, 16.6],                  // motor cutaway inset
  pulses: [18.4, 22.2],                  // ESC feeds the coils one at a time
  wrong: [25.8, 28.2],                   // all props one way → the body spins
  forward: [32.4, 35.8],                 // back motors faster → tilt forward
  gust: [37.6, 39.4], fix: 39.6,         // wind tips it, the gyro corrects
  inset7: [38.0, 42.6],
  sats: [44.2, 44.8, 45.4],              // three satellites
  legend: [49.0, 49.5, 50.0, 50.5, 51.0, 51.5, 52.0],
};

export const SFX = [
  { t: 3.0, type: 'burst' },
  ...['frame', 'motor0', 'motor1', 'motor2', 'motor3', 'esc', 'prop0', 'prop1', 'prop2', 'prop3', 'brain', 'gps']
    .map((k, i) => ({ t: T.land[k], type: 'click', k, n: i })),
  { t: 11.1, type: 'whine' }, { t: 11.7, type: 'whine' }, { t: 12.3, type: 'whine' }, { t: 12.9, type: 'whine' },
  ...Array.from({ length: 13 }, (_, i) => ({ t: 18.4 + i * 0.3, type: 'tick' })),
  { t: 23.1, type: 'whoosh', d: 6.0 },
  { t: 25.8, type: 'spin', d: 2.4 }, { t: 28.2, type: 'fix' },
  { t: 32.4, type: 'rev', d: 3.4 },
  { t: 37.5, type: 'gust', d: 2.2 }, { t: 39.6, type: 'fix' },
  ...[44.2, 44.8, 45.4].map(t => ({ t, type: 'ping' })),
  ...[49.0, 49.5, 50.0, 50.5, 51.0, 51.5, 52.0].map((t, i) => ({ t, type: 'note', n: i })),
];
