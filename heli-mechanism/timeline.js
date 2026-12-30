// One timeline for "How a helicopter is built" (vertical). Picture, sound events and subtitles all read these numbers.
// The rotors are shown 15× slower than real time (a 400 rpm main rotor would alias); everything else runs at real speed.
export const FULL = 68.5;
export const SLOW = 1 / 15;

export const VO = [
  { id: 's1',  t: 0.4,  en: "Put a giant fan on top of a cabin, and you've got a helicopter." },
  { id: 's2',  t: 4.2,  en: 'Until you take off, and the cabin starts spinning like a fidget toy.' },
  { id: 's3',  t: 8.2,  en: 'The engine turns the blades one way, so the body twists the other way.' },
  { id: 's4',  t: 12.4, en: 'The fix? A small fan on the tail, pushing sideways to hold you straight.' },
  { id: 's5',  t: 17.4, en: "Now you want to climb. Spin the blades faster? Too slow. They're huge and heavy." },
  { id: 's6',  t: 23.0, en: 'So you keep the speed steady and tilt every blade a little steeper. More bite, more lift. Up you go.' },
  { id: 's7',  t: 29.8, en: "But you're only going up. To move forward, each blade has to tilt more at the back of the circle and less at the front. Every single spin." },
  { id: 's8',  t: 37.4, en: 'A tilting disc under the blades does exactly that.' },
  { id: 's9',  t: 40.9, en: "Now you're flying forward, and suddenly you're rolling over!" },
  { id: 's10', t: 44.2, en: "One side's blades are rushing into the wind, so they lift more." },
  { id: 's11', t: 47.9, en: 'So you let the blades flap up and down, and the lift evens out.' },
  { id: 's12', t: 52.2, en: 'Then the engine dies.' },
  { id: 's13', t: 54.4, en: "But you don't just drop. Air rushing up through the blades keeps them spinning, and the pilot uses that spin to land softly." },
  { id: 's14', t: 61.6, en: "The fall itself powers your landing. And that's a helicopter." },
];

export const CUE = {
  rotorIn: 0.9,      // the rotor lowers onto the mast (lands 1.9)
  land: 1.9,
  engine: 2.1,       // yellow from the engine
  lift: 2.5,         // green from the gearbox up the mast and out the blades
  spinUp: 2.6,       // rotor starts (full speed 4.4)
  takeoff: 4.6,
  spin: 5.9,         // the cabin starts to turn the other way
  over: 8.0,         // locked overhead
  bladesWay: 8.5,    // "the engine turns the blades one way"
  bodyWay: 10.1,     // "the body twists the other way"
  fix1: 12.4,
  tailIn: 13.0,      // the tail boom slides in (to 13.9)
  tail: 13.9,        // green out along the tail shaft to the tail rotor
  push: 14.8,        // sideways push; the spin dies (stopped 16.6)
  climbQ: 17.4,
  faster: 19.0,      // the rotor tries to speed up
  tooSlow: 20.3,
  steady: 23.0,
  steeper: 24.9,     // collective: every blade steeper (to 26.1)
  bite: 26.6,
  upYouGo: 28.2,     // climb (to 30.0)
  only: 29.8,
  forward: 31.2,
  cyclic: 32.2,      // pitch more at the back, less at the front (full 33.6)
  every: 35.6,
  nose: 34.8,        // the nose tips down and it moves forward
  swash: 37.9,       // violet from the swashplate
  fly: 40.9,
  roll: 42.3,        // the roll starts (full 43.6)
  adv: 44.6,         // "rushing into the wind"
  more: 46.1,
  hinge: 48.3,       // the hinges show; the blades start to flap (full 49.5)
  even: 50.3,        // lift evens out, roll back to level (51.6)
  hush: 51.7,        // music out
  dies: 52.7,        // the engine stops (the first sound after the hush)
  drain: 52.9,       // yellow drains from the engine
  fall: 54.4,        // descent (touchdown 60.4)
  updraft: 55.9,
  keeps: 57.4,
  flare: 58.6,       // nose up, blades steeper, descent slows
  touch: 60.4,
  end: 61.6,
  credit: 64.4,
};

// camera cut times (shots)
export const CUTS = [8.0, 17.0, 23.0, 29.6, 37.2, 40.6, 44.0, 51.8, 54.2, 61.2];
