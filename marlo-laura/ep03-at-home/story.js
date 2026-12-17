// Ep. 3 timeline. Narration starts (s); voice lengths in voice/en/dur.json.
export const FULL = 62.5;
export const VO = [
  { id: 'h0', t: 0.2 },
  { id: 'a1', t: 3.2 }, { id: 'a2', t: 6.1 }, { id: 'a3', t: 9.2 }, { id: 'a4', t: 13.1 },
  { id: 'b1', t: 17.6 }, { id: 'b2', t: 20.3 }, { id: 'b3', t: 23.5 }, { id: 'b4', t: 27.6 },
  { id: 'c1', t: 31.4 }, { id: 'c2', t: 34.8 }, { id: 'c3', t: 38.5 },
  { id: 'd1', t: 43.1 }, { id: 'd2', t: 46.3 }, { id: 'd3', t: 48.6 }, { id: 'd4', t: 50.4 },
  { id: 'e1', t: 56.8 }, { id: 'e2', t: 58.9 },
];
// stories: A gas (bedroom, night), B earthquake (living room), C sparking toaster (kitchen), D CO alarm (bedroom, night), E end
export const SEG = { A: 0, B: 17.4, C: 31.2, D: 42.9, E: 56.6 };
export const CUE = {
  hookEnd: 3.2, sniff: 4.4, walk: 6.2, reach: 7.4, grab: 8.15, spark: 10.0, boom: 11.6, tiptoe: 13.2, outside: 15.4,
  shake0: 17.7, shake1: 30.4, run: 20.4, duck: 21.6, fall: 23.9, stop: 24.3, cover: 27.6,
  smoke: 31.6, cup: 34.9, off: 36.6, arc: 39.4, cut: 40.9,
  alarm: 43.2, window: 46.4, bed: 47.4, wake: 48.6, outside2: 49.9, noSmell: 50.6, notEnough: 52.6, call: 54.8,
  ticks: [57.3, 57.7, 58.1, 58.5], end: 62.5,
};
