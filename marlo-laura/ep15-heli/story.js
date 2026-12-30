// Ep. 15 timing (s). Narration starts from the voice/ref timing guide (dur.json).
export const FULL = 76.5;
export const VO = [ { id: 'h0', t: 0.2 }, { id: 'a1', t: 4.6 }, { id: 'a2', t: 6.9 }, { id: 'a3', t: 11.8 },
  { id: 'b1', t: 15.3 }, { id: 'b2', t: 18.9 }, { id: 'b3', t: 23.6 }, { id: 'b4', t: 28.9 },
  { id: 'c1', t: 35.0 }, { id: 'c2', t: 38.3 }, { id: 'c3', t: 44.0 }, { id: 'c4', t: 46.9 }, { id: 'c5', t: 49.8 }, { id: 'c6', t: 53.1 },
  { id: 'e1', t: 56.4 }, { id: 'e2', t: 59.6 }, { id: 'e3', t: 66.0 }, { id: 'e4', t: 69.8 } ];
export const SEG = { A: 0, B: 15.3, C: 35.0, E: 56.4 };
export const CUE = {
  sit: 2.7, fanOn: 3.7, nothing: 4.6, bigger: 6.9,
  tub: 8.0, engine: 8.5, mast: 8.9, rotor: 9.3, heli: 10.4,
  spinUp: 11.0, takeoff: 12.0, spin: 13.3, blades: 15.6, body: 17.0,
  fix: 18.9, tailIn: 19.8, push: 21.3, still: 22.8,
  climb: 23.6, faster: 25.0, tooSlow: 25.8, heavy: 27.0, steady: 28.9, tilt: 30.4, bite: 32.0, up: 33.4,
  only: 35.0, pizza: 36.3, cyclic: 39.0, back: 40.6, front: 41.8, every: 42.6,
  disc: 44.3, go: 45.3, fly: 46.9, roll: 48.3, adv: 50.0, more: 51.6,
  hinge: 53.4, flap: 53.8, even: 55.0,
  sight: 56.4, sputter: 57.5, dies: 58.2, fall: 59.6, updraft: 61.0, keeps: 62.3, flare: 64.3, touch: 65.6,
  auto: 66.2, heliLine: 68.0, out: 67.0, reveal: 69.6, walked: 69.9, first: 70.9, munch: 72.2, chomp: 73.0, end: 76.5,
};
