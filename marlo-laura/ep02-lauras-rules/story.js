// Ep. 2 timeline. Narration starts (s); the voice lengths are in voice/en/dur.json.
export const FULL = 69.5;
export const VO = [
  { id: 'a1', t: 0.4 }, { id: 'a2', t: 2.5 }, { id: 'a3', t: 5.9 }, { id: 'a4', t: 10.7 },
  { id: 'b1', t: 16.8 }, { id: 'b2', t: 20.0 }, { id: 'b3', t: 23.3 }, { id: 'b4', t: 25.0 }, { id: 'b5', t: 28.6 },
  { id: 'c1', t: 35.6 }, { id: 'c2', t: 39.2 }, { id: 'c3', t: 42.1 }, { id: 'c4', t: 46.4 },
  { id: 'd1', t: 49.2 }, { id: 'd2', t: 53.5 }, { id: 'd3', t: 57.3 }, { id: 'd4', t: 60.5 },
  { id: 'e1', t: 63.0 }, { id: 'e2', t: 66.2 },
];
// the four stories and the ending
export const SEG = { A: 0, B: 16.6, C: 35.4, D: 49.0, E: 64.4 };
export const CUE = {
  fire: 1.2, glass: 2.7, lid: 4.2, throw: 6.05, hit: 6.45, spread: 7.0, noWater: 10.8, knob: 12.6, cover: 13.8, out: 14.3, noAir: 14.6,
  alarm: 16.7, run: 20.9, crawl: 23.4, smokeDia: 25.0, door: 29.4, hot: 31.0, turn: 33.6,
  flash: 36.0, snap: 37.1, landed: 37.8, reach: 39.4, grab: 40.6, live: 42.6, noStep: 44.6, call: 46.6,
  stop: 52.4, rule: 55.6, ruler: 57.4, enter: 60.4, float: 61.2, uturn: 63.0,
  ticks: [64.9, 65.3, 65.7, 66.1], end: 69.5,
};
