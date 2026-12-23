// Ep. 12 timing (s). Narration starts from the voice/ref timing guide (dur.json), ~0.35 s apart.
export const FULL = 52.7;
export const VO = [ { id: 'h0', t: 0.2 }, { id: 'a1', t: 3.95 }, { id: 'a2', t: 7.3 },
  { id: 'b1', t: 11.8 }, { id: 'b2', t: 14.75 }, { id: 'b3', t: 17.2 }, { id: 'b4', t: 20.1 }, { id: 'b5', t: 24.6 },
  { id: 'c1', t: 29.1 }, { id: 'c2', t: 33.8 },
  { id: 'e1', t: 37.9 }, { id: 'e2', t: 40.3 }, { id: 'e3', t: 41.6 }, { id: 'e4', t: 45.2 } ];
export const SEG = { A: 3.8, B: 11.6, C: 28.9, E: 37.7 };
export const CUE = { hole: 1.2, hookEnd: 3.8, spot: 4.0, tape: 6.5, leak: 7.3, safe: 9.6,
  three: 11.8, scratch: 14.75, two: 17.2, gapB: 18.6, push: 20.1, thin: 22.6, flow: 24.6, gap: 26.4, outer: 27.0, take: 28.3,
  spare: 30.0, crack: 31.7, hold: 32.5, damp: 34.4, fog: 36.0,
  tape2: 38.3, nothing: 40.3, behind: 42.1, crew: 45.2, seats: 47.0, card: 48.5,
  ticks: [49.1, 49.6, 50.1, 50.6], sting: 51.2, end: 52.7 };
