// Ep. 1 timeline: every time the picture, sound and captions use. Narration starts (s) from voice/en/dur.json-fitted gaps.
export const FULL = 45.0;
export const VO = [
  { id: 's1', t: 0.4 }, { id: 's2', t: 3.1 }, { id: 's3', t: 5.9 }, { id: 's4', t: 8.9 }, { id: 's5', t: 10.9 },
  { id: 's6', t: 17.0 }, { id: 's7', t: 18.3 }, { id: 's8', t: 24.0 }, { id: 's9', t: 28.2 }, { id: 's10', t: 32.0 }, { id: 's11', t: 39.0 },
];
// shot boundaries (hard cuts)
export const CUTS = [3.0, 5.8, 8.8, 10.8, 16.6, 18.2, 24.0, 28.2, 31.6, 38.6, 41.4];
export const CUE = {
  arrive: 2.4, reach: 3.4, handIn: 3.9, wow: 4.4, smug: 6.0,
  pour0: 9.15, pour1: 10.4, laura: 10.8, point: 12.1, board: 14.2, crossed: 15.6,
  summer0: 16.8, summer1: 18.0, arrows: 19.1, growLabel: 20.2,
  rumble: 24.3, creak: [25.4, 26.6, 27.5], hump0: 28.75, hump1: 29.45, launch: 29.3, land: 30.25, facepalm: 30.5,
  diagram: 31.6, ejLabel: 32.5, summerDia: 33.1, winterDia: 35.0,
  hammer0: 38.8, hammer1: 41.2, walk0: 41.6, hop: 42.55, thumbs: 43.55, end: 45.0,
};
