// Marlo & Laura · Ep. 16 · How a Submarine Works. Marlo builds one, one problem at a time: a sealed steel tube (it floats)
// → ballast tanks flooded with seawater (it sinks, and keeps sinking) → compressed air blows the water out (up, a bit too far)
// → deeper, the flat walls buckle → a round hull spreads the squeeze evenly → a propeller and a diesel engine (it needs air:
// smoke) → batteries or a nuclear reactor → it's dark: listen instead (sonar) → oxygen runs low: split water into hydrogen and
// oxygen with electricity. Laura went snorkelling; the octopus lives under the dock.
import * as THREE from 'three';
import { makeStage, toon, tree, cloud, W, H, clamp, seg, ss, eo, lerp, deg } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 40 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(57);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const own = (c, o = {}) => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: toon(c).gradientMap, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d, a = 1, b = 1, c = 1) => new THREE.BoxGeometry(w, h, d, a, b, c);
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const TAU = Math.PI * 2;
const ix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ein = u => u * u * u;

// ── the world: sea (surface at y 0), a dock (x -10..0), a sandy shore with palms further back
const sea = mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), own('#3C9BD6', { transparent: true, opacity: .72, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], scene, false);
mesh(B(60, 2, 30), '#EAD7A0', [-36, -.6, -18]);
for (const [x, z] of [[-14, -8], [-19, -12], [-24, -7], [-12, -14], [-30, -12]]) { const tr = tree(5.5, '#4F9A4A'); tr.position.set(x, .4, z); scene.add(S.outline(tr)); }
const DOCKY = .7;
mesh(B(10, .2, 2.6), '#B8814E', [-5, DOCKY - .1, 0]);
for (let x = -9.5; x <= -.5; x += 1) mesh(B(.06, .21, 2.6), '#8E5F36', [x, DOCKY - .1, 0]);
for (const x of [-9.6, -6.5, -3.4, -.3]) for (const z of [-1.2, 1.2]) mesh(cyl(.13, 6), '#8E5F36', [x, DOCKY - 3, z]);
mesh(cyl(.12, .35, 12, .16), '#3A3F4A', [-.6, DOCKY + .17, -1.0]);
const clouds = []; for (let i = 0; i < 10; i++) { const c = cloud(3 + rnd() * 3); c.position.set(-40 + rnd() * 110, 22 + rnd() * 12, -45 - rnd() * 40); scene.add(c); S.unline(c); clouds.push(c); }
// marine snow (fixed in the water, wraps around the sub)
const snowM = basic('#DDEFF7', { transparent: true, opacity: .7 });
const snow = []; for (let k = 0; k < 90; k++) snow.push({ m: mesh(sph(.05, 6, 4), snowM, [0, 0, 0], scene, false), o: v3((rnd() - .5) * 26, (rnd() - .5) * 22, (rnd() - .5) * 18) });
const wrap = (v, r) => ((v % (2 * r)) + 3 * r) % (2 * r) - r;

// ── the submarine (local: centre of the hull at 0, nose +x)
const Sb = new THREE.Group(); Sb.rotation.order = 'YZX'; scene.add(Sb);
const STEEL = '#8E97A3', TEAL = '#2C8C8A', DARK = '#3A3F4A', YEL = '#FFD23F', RED = '#E5483B';
// v1: the flat-sided steel tube (deformable)
const boxGeo = B(6, 1.8, 1.8, 18, 6, 6), BASE = boxGeo.attributes.position.array.slice();
const box = mesh(boxGeo, STEEL, [0, 0, 0], Sb);
for (const x of [-2.2, -.7, .8, 2.2]) mesh(B(.08, 1.84, 1.84), '#7A828D', [x, 0, 0], box);
for (const z of [-.92, .92]) for (const x of [-1.6, 0, 1.4]) mesh(new THREE.CircleGeometry(.04, 8), DARK, [x, .7, z * 1.002], box).rotation.y = z > 0 ? 0 : Math.PI;
function dent(d) {
  const p = boxGeo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = BASE[i], y = BASE[i + 1], z = BASE[i + 2], bx = Math.max(0, Math.cos(Math.PI * x / 6.4));
    p[i] = x; p[i + 1] = y; p[i + 2] = z;
    if (Math.abs(z) > .89) p[i + 2] = z - Math.sign(z) * d * bx * Math.max(0, Math.cos(Math.PI * y / 2.0));
    if (Math.abs(y) > .89) p[i + 1] = y - Math.sign(y) * d * .8 * bx * Math.max(0, Math.cos(Math.PI * z / 2.0));
  }
  boxGeo.attributes.position.needsUpdate = true; boxGeo.computeVertexNormals();
}
// v2: the round hull
const round = new THREE.Group(); Sb.add(round);
mesh(sph(1, 40, 24).scale(3.6, 1.05, 1.05), TEAL, [0, 0, 0], round);
for (const x of [-1.8, -.6, .6, 1.8]) { const k = Math.sqrt(1 - (x / 3.6) ** 2); mesh(new THREE.TorusGeometry(1.05 * k, .035, 8, 40).rotateY(Math.PI / 2), '#24706E', [x, 0, 0], round); }
mesh(B(1.2, .9, .12), '#24706E', [-3.0, .55, 0], round); mesh(B(1.0, .1, 1.5), '#24706E', [-3.0, 0, 0], round);
// glass dome (Marlo's head sits in it) on a hinge at its back
const domeHinge = new THREE.Group(); domeHinge.position.set(1.05, .98, 0); Sb.add(domeHinge);
const glassM = own('#BFE7F5', { transparent: true, opacity: .28, depthWrite: false });
const dome = mesh(new THREE.SphereGeometry(.58, 28, 16, 0, TAU, 0, Math.PI / 2), glassM, [.55, 0, 0], domeHinge, false);
mesh(new THREE.TorusGeometry(.58, .05, 8, 32).rotateX(Math.PI / 2), DARK, [.55, 0, 0], domeHinge);
mesh(new THREE.TorusGeometry(.6, .06, 8, 32).rotateX(Math.PI / 2), DARK, [1.6, .98, 0], Sb);
const domeSmoke = []; for (let k = 0; k < 7; k++) domeSmoke.push(mesh(sph(.12, 10, 8), own('#55555C', { transparent: true, opacity: .85 }), [1.3 + .15 * Math.cos(k * 2.1), 1.3 + .12 * Math.sin(k * 1.3), (k % 2 ? 1 : -1) * (.25 + .06 * k % .2)], Sb, false));
// ballast tanks: glass, with seawater inside
const tanks = new THREE.Group(); Sb.add(tanks); const fills = [];
for (const z of [-1.08, 1.08]) {
  mesh(cyl(.34, 4.2, 20).rotateZ(Math.PI / 2), own('#D6EEF7', { transparent: true, opacity: .35, depthWrite: false }), [-.2, -.72, z], tanks, false);
  for (const x of [-2.3, 1.9]) mesh(cyl(.36, .08, 20).rotateZ(Math.PI / 2), DARK, [x, -.72, z], tanks);
  const f = mesh(B(4.1, .6, .5), own('#2E7FC1', { transparent: true, opacity: .85 }), [-.2, -.72, z], tanks, false); fills.push(f);
  for (const x of [-1.6, 1.2]) mesh(B(.1, .3, .1), DARK, [x, -.42, z * .93], tanks);
}
// compressed-air bottles
const bottles = new THREE.Group(); Sb.add(bottles);
for (const z of [-.42, 0, .42]) { mesh(cyl(.17, 1.7, 16).rotateZ(Math.PI / 2), '#D9D4CC', [-1.4, 1.12, z], bottles); mesh(sph(.17, 12, 8), RED, [-.55, 1.12, z], bottles); }
// propeller
const prop = new THREE.Group(); prop.position.set(-3.75, 0, 0); Sb.add(prop);
mesh(new THREE.ConeGeometry(.22, .5, 16).rotateZ(Math.PI / 2), DARK, [-.15, 0, 0], prop);
const blades = new THREE.Group(); prop.add(blades);
for (let k = 0; k < 3; k++) { const b = mesh(B(.06, .85, .3), YEL, [0, .42, 0], new THREE.Group()); const g = b.parent; g.rotation.x = k * TAU / 3; b.rotation.y = .5; blades.add(g); }
// diesel engine (then batteries, or a reactor)
const diesel = new THREE.Group(); Sb.add(diesel);
mesh(B(1.1, .6, .8), '#E0882A', [-2.3, 1.08, 0], diesel); mesh(cyl(.09, .9, 12), DARK, [-2.55, 1.6, .2], diesel);
for (const x of [-2.6, -2.3, -2.0]) mesh(B(.06, .62, .82), '#B86A1E', [x, 1.08, 0], diesel);
const EXH = v3(-2.55, 2.05, .2);
const batt = new THREE.Group(); Sb.add(batt);
for (const z of [-.33, .33]) for (const x of [-2.6, -2.05]) { mesh(B(.48, .5, .55), '#4CAF50', [x, 1.03, z], batt); mesh(B(.49, .08, .56), '#F4F1EA', [x, 1.24, z], batt); mesh(cyl(.05, .08, 10), DARK, [x + .12, 1.32, z], batt); }
const reactor = new THREE.Group(); Sb.add(reactor);
const glowM = own('#FFD23F', { emissive: new THREE.Color('#7CFF6B'), emissiveIntensity: 0 });
mesh(cyl(.42, .62, 24), glowM, [-1.35, 1.25, 0], reactor); mesh(cyl(.45, .08, 24), DARK, [-1.35, 1.58, 0], reactor);
const cabinL = new THREE.PointLight(0xffe2b0, 0, 4, 1.5); cabinL.position.set(2.5, 1.35, .3); Sb.add(cabinL);
// headlight
const lamp = new THREE.Group(); Sb.add(lamp);
mesh(cyl(.16, .18, 16).rotateZ(Math.PI / 2), DARK, [3.55, -.3, 0], lamp);
const beamM = basic('#FFF3B0', { transparent: true, opacity: .09, depthWrite: false, blending: THREE.AdditiveBlending });
const beam = mesh(new THREE.ConeGeometry(1.5, 9, 32, 1, true).rotateZ(Math.PI / 2), beamM, [8.1, -.9, 0], lamp, false); beam.rotation.z = -.12;
const spot = new THREE.SpotLight(0xfff3c0, 0, 30, .45, .6, 1); spot.position.set(3.6, -.3, 0); Sb.add(spot); Sb.add(spot.target); spot.target.position.set(12, -1.5, 0);
// sonar dome + rings
mesh(sph(.22, 14, 10), '#24706E', [3.45, -.55, 0], round);
const ringM = [0, 1, 2].map(() => basic('#7FE7FF', { transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
const rings = ringM.map(m => mesh(new THREE.TorusGeometry(1, .012, 6, 64), m, [0, 0, 0], scene, false));
// electrolyser
const elec = new THREE.Group(); Sb.add(elec);
mesh(B(.7, .45, .5), '#F4F1EA', [.3, 1.08, .55], elec);
for (const z of [.42, .68]) mesh(cyl(.07, .5, 10), own('#BFE7F5', { transparent: true, opacity: .55 }), [.3, 1.5, z], elec, false);
mesh(B(.12, .12, .12), YEL, [.05, 1.36, .55], elec);
const elBub = []; for (let k = 0; k < 16; k++) elBub.push({ m: mesh(sph(.06, 8, 6), basic('#FFFFFF', { transparent: true, opacity: .9 }), [0, 0, 0], Sb, false), o2: k % 2 === 0, ph: k / 16 });
// squeeze arrows
const sq = []; for (let k = 0; k < 16; k++) { const a = (k % 8) * TAU / 8, x = k < 8 ? -1.3 : 1.3; const g = new THREE.Group(); Sb.add(g);
  mesh(new THREE.ConeGeometry(.2, .45, 12), toon(YEL), [0, -.22, 0], g); mesh(cyl(.07, .5, 8), toon(YEL), [0, .25, 0], g);
  g.userData = { a, x }; sq.push(g); }
// bubbles (blast), splash puffs, poofs, exhaust
const bubM = basic('#FFFFFF', { transparent: true, opacity: .85 });
const bubs = []; for (let k = 0; k < 40; k++) bubs.push({ m: mesh(sph(.09 + .06 * rnd(), 8, 6), bubM, [0, 0, 0], Sb, false), x: -2 + 3.8 * rnd(), z: (k % 2 ? 1 : -1) * 1.08, ph: rnd() });
const puffM = toon('#FFFFFF');
const POOFS = [[C.tanks, v3(-.2, -.75, 0)], [C.bottles, v3(-1.4, 1.1, 0)], [C.round, v3(0, 0, 0), 2.2], [C.prop, v3(-3.7, 0, 0)], [C.diesel, v3(-2.3, 1.1, 0)], [C.batt, v3(-2.3, 1.1, 0)], [C.reactor, v3(-1.35, 1.3, 0)], [C.lamp - .3, v3(3.5, -.3, 0)], [C.h2o, v3(.3, 1.1, .55)]];
const poofs = POOFS.map(([t, p, s = 1]) => { const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(s); Sb.add(g); const parts = [];
  for (let k = 0; k < 7; k++) { const a = k * TAU / 7; parts.push({ m: mesh(sph(.28, 12, 8), puffM, [0, 0, 0], g), d: v3(Math.cos(a), .4 + .3 * Math.sin(k * 2), Math.sin(a)) }); }
  return { t, g, parts }; });
const SPL = [C.splash, C.launch, C.splash2, C.top];
const splashes = SPL.map(t => { const g = new THREE.Group(); scene.add(g); const parts = []; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; parts.push({ m: mesh(sph(.3, 10, 8), puffM, [0, 0, 0], g), d: v3(Math.cos(a), 1 + .6 * (k % 3), Math.sin(a)) }); } return { t, g, parts }; });
const exh = []; for (let k = 0; k < 10; k++) exh.push({ m: mesh(sph(.2, 10, 8), toon('#4A4A50'), [0, 0, 0], Sb, false), t0: C.go + k * .3 });
// the seagull
const gull = new THREE.Group(); scene.add(gull);
mesh(sph(.22, 14, 10).scale(1.5, .9, .9), '#FFFFFF', [0, .32, 0], gull); mesh(sph(.14, 12, 8), '#FFFFFF', [.3, .5, 0], gull);
mesh(new THREE.ConeGeometry(.05, .18, 8).rotateZ(-Math.PI / 2), '#F2A33A', [.48, .48, 0], gull);
for (const z of [-.07, .07]) mesh(sph(.025, 8, 6), '#221B18', [.38, .55, z], gull);
const wings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, .4, s * .15); gull.add(g); mesh(B(.32, .04, .5), '#B8C0C8', [0, 0, s * .25], g); return g; });
for (const z of [-.06, .06]) mesh(cyl(.015, .2, 6), '#F2A33A', [0, .1, z], gull);
// the whale
const whale = new THREE.Group(); scene.add(whale);
const wM = own('#2B3E5C', { emissive: new THREE.Color('#7FE7FF'), emissiveIntensity: 0, fog: false });
mesh(sph(1, 32, 20).scale(9, 2.6, 2.8), wM, [0, 0, 0], whale); mesh(sph(1, 24, 14).scale(6, 1.4, 2.2), own('#C7D3DB', { emissive: new THREE.Color('#7FE7FF'), emissiveIntensity: 0 }), [1.5, -1.4, 0], whale);
const fluke = new THREE.Group(); fluke.position.set(-8.6, .2, 0); whale.add(fluke);
mesh(B(1.6, .25, 5.5), wM, [-.7, 0, 0], fluke);
mesh(B(2.2, .25, .9), wM, [1.2, -1.6, -2.4], whale).rotation.x = -.6;
const eyeW = mesh(sph(.42, 16, 12), '#FFFFFF', [6.2, .3, -2.25], whale), eyeP = mesh(sph(.2, 12, 10), '#221B18', [6.45, .32, -2.5], whale);
const lid = mesh(sph(.46, 16, 12), wM, [6.2, .3, -2.25], whale);
// octopus (ends up on Laura's head)
const octo = new THREE.Group();
mesh(sph(.2, 18, 14).scale(1, 1.15, 1), '#E86A9A', [0, .14, 0], octo);
for (const z of [-.08, .08]) { mesh(sph(.05, 10, 8), '#FFFFFF', [.15, .12, z], octo); mesh(sph(.025, 8, 6), '#221B18', [.19, .12, z], octo); }
const tent = []; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; const g = new THREE.Group(); g.position.set(.12 * Math.cos(a), 0, .12 * Math.sin(a)); g.rotation.y = -a; octo.add(g);
  const seg1 = new THREE.Group(); g.add(seg1); mesh(new THREE.CapsuleGeometry(.03, .14, 4, 6).rotateZ(Math.PI / 2), '#E86A9A', [.09, 0, 0], seg1);
  const seg2 = new THREE.Group(); seg2.position.x = .18; seg1.add(seg2); mesh(new THREE.CapsuleGeometry(.025, .12, 4, 6).rotateZ(Math.PI / 2), '#E86A9A', [.08, 0, 0], seg2);
  tent.push({ seg1, seg2, k }); }

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
S.outline(M.root); S.outline(La.root); Sb.add(M.root); scene.add(La.root);
La.head.add(octo); octo.position.set(-.02, .3, 0); octo.scale.setScalar(1.25);
const mask = new THREE.Group(); La.head.add(mask);
mesh(B(.3, .14, .06), own('#BFE7F5', { transparent: true, opacity: .55 }), [0, .06, .2], mask, false); mesh(B(.32, .16, .03), '#2C6FB8', [0, .06, .17], mask);
mesh(cyl(.025, .4, 8), '#F2A33A', [.17, .22, .08], mask);
const SEATX = 1.55, SEATY = .06;
const P_ = (dt, P) => P;
const gasp = (dt, P) => { P.headPitch = -.15 + .08 * Math.sin(dt * 9); P.shoulder += .02 * Math.sin(dt * 9); };
const coughF = (dt, P) => { P.headPitch = .15 + .18 * Math.max(0, Math.sin(dt * 11)); P.lean = .2 * Math.max(0, Math.sin(dt * 11)); };
const sitK = (t, expr, fn, look = [0, 0], pose = 'seated') => ({ t, x: SEATX, z: 0, y: SEATY, face: 90, pose, expr, fn, look, fly: 1 });
const mTrack = track([
  { t: 0, x: 0, z: 1.55, y: DOCKY - 1.6, face: 180, pose: 'hammer', expr: 'grin', look: [0, -.4], fly: 1 },
  { t: 2.0, x: 0, z: 1.55, y: DOCKY - 1.6, face: 120, pose: 'thumbsUp', expr: 'grin', look: [.3, 0], fly: 1 },
  { jump: 1, ...sitK(C.hop, 'happy', null, [.3, .2]) },
  sitK(C.kick, 'shocked', null, [0, .3], 'panic'),
  sitK(C.splash + .6, 'dazed', null),
  sitK(C.floats, 'annoyed', null, [0, -.3]),
  sitK(C.gull + .6, 'annoyed', null, [-.4, .6]),
  sitK(C.flood, 'grin', null),
  sitK(C.sink + .8, 'worried', null, [0, -.4]),
  sitK(C.keeps, 'shocked', null, [0, -.5], 'panic'),
  sitK(C.bottles, 'curious', null, [-.5, .2]),
  sitK(C.rise, 'grin', null, [0, .5]),
  sitK(C.launch, 'shocked', null, [0, .3], 'panic'),
  sitK(C.splash2 + .5, 'dazed', null),
  sitK(C.dive, 'grin', null, [0, -.3]),
  sitK(C.crush, 'shocked', null, [.5, 0], 'panic'),
  sitK(C.round + .5, 'happy', null),
  sitK(C.go, 'grin', null, [.4, 0]),
  sitK(C.smoke + .3, 'worried', coughF, [0, -.2], 'cough'),
  sitK(C.batt, 'curious', null, [-.5, 0]),
  sitK(C.go2, 'grin', null, [.4, 0]),
  sitK(C.dark, 'worried', null, [.5, -.1]),
  sitK(C.listen, 'curious', null, [.5, 0], 'phone'),
  sitK(C.whale, 'shocked', null, [.5, -.2]),
  sitK(C.big, 'shocked', null, [-.2, -.4], 'panic'),
  sitK(C.o2 + .6, 'worried', gasp, [0, .3]),
  sitK(C.gasp, 'worried', gasp, [0, .4]),
  sitK(C.look, 'curious', null, [.4, -.3], 'point'),
  sitK(C.breathe, 'happy', null, [0, .2]),
  sitK(C.surf, 'grin', null, [.3, .5]),
  { t: C.open + .4, x: SEATX, z: 0, y: .45, face: 90, pose: 'idle', expr: 'grin', look: [0, .2], fly: 1 },
  { t: C.reveal + .3, x: SEATX, z: 0, y: .45, face: 150, pose: 'idle', expr: 'curious', look: [.5, 0], fly: 1 },
  { t: C.octo, x: SEATX, z: 0, y: .45, face: 150, pose: 'shrug', expr: 'shocked', look: [.5, .1], fly: 1 },
  { t: C.octo + 2.2, x: SEATX, z: 0, y: .45, face: 150, pose: 'facepalm', expr: 'annoyed', look: [0, -.3], fly: 1 },
]);
const lTrack = track([
  { t: 0, x: -4.6, z: .5, y: DOCKY, face: 70, pose: 'clipboard', expr: 'neutral', look: [.4, 0] },
  { t: C.hop + .3, x: -4.6, z: .5, y: DOCKY, face: 90, pose: 'handsHips', expr: 'smug', look: [.4, 0] },
  { t: C.kick - .9, x: -3.9, z: .1, y: DOCKY, face: 90, pose: 'idle', expr: 'grin', look: [.4, 0] },
  { t: C.kick - .1, x: -3.9, z: .1, y: DOCKY, face: 90, pose: 'pour', expr: 'grin', look: [.4, 0] },
  { t: C.splash, x: -3.9, z: .1, y: DOCKY, face: 90, pose: 'idle', expr: 'happy', look: [.4, -.2] },
  { t: C.gull + .4, x: -1.4, z: .4, y: DOCKY, face: 80, pose: 'facepalm', expr: 'annoyed', look: [.4, -.2] },
  { jump: 1, t: C.tanks, x: 300, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.reveal - .3, x: -.55, z: 1.05, y: DOCKY - .05, face: 90, pose: 'sit', expr: 'smug', look: [.3, 0] },
  { t: C.octo, x: -.55, z: 1.05, y: DOCKY - .05, face: 90, pose: 'sit', expr: 'grin', look: [.3, 0], fn: (dt, P) => { P.armFwdR = 2.4 + .25 * Math.sin(dt * 9); P.armOutR = .4; P.elbowR = .3; } },
]);

// ── motion
const YK = [ // [t, y, ease]
  [0, 1.6], [5.6, 1.6], [6.1, -1.2, 'in'], [6.9, .45, 'out'], [C.sink, .45], [C.keeps, -6, 'in'], [18.6, -30, 'lin'], [C.blast, -36, 'out'], [C.rise, -36],
  [C.launch, -1, 'in'], [C.launch + .6, 5.5, 'out'], [C.splash2, -1.5, 'in'], [26.4, .45, 'out'], [C.dive, .45], [C.crush, -22], [33.0, -26], [C.dark, -30], [47.5, -60],
  [C.surf - .001, -60], [C.surf, -14], [C.top, .45, 'out'] ];
const EASE = { ss, in: ein, out: eo, lin: u => u };
function yAt(t) { let i = 0; while (i < YK.length - 1 && t >= YK[i + 1][0]) i++; const a = YK[i], b = YK[Math.min(i + 1, YK.length - 1)]; if (a === b) return a[1]; return lerp(a[1], b[1], EASE[b[2] || 'ss'](seg(t, a[0], b[0]))); }
const xAt = t => t >= C.surf ? 4.0 : t < C.kick + .1 ? -2.8 : t < C.splash ? lerp(-2.8, 3.5, ss(seg(t, C.kick + .1, C.splash))) :
  3.5 + 2 * (clamp(t, C.go, C.stall) - C.go) + 2.6 * (clamp(t, C.go2, C.surf) - C.go2);
const floating = t => (t > 6.5 && t < C.sink + .2) || (t > 26 && t < C.dive + .2) || t > C.top - .5;
const pitchAt = t => deg(-28) * ss(seg(t, 5.55, 6.0)) * (1 - ss(seg(t, 6.1, 6.9))) + deg(-8) * ss(seg(t, C.sink, C.sink + .8)) * (1 - ss(seg(t, C.deep, C.blast)))
  + deg(14) * ss(seg(t, C.rise, C.rise + .8)) * (1 - ss(seg(t, C.launch + .5, C.splash2))) + deg(-10) * ss(seg(t, C.dive, C.dive + .5)) * (1 - ss(seg(t, C.crush - .3, C.crush + .3)))
  + deg(-6) * ss(seg(t, C.dark, C.dark + .8)) * (1 - ss(seg(t, C.lamp, 47.5))) + deg(16) * ss(seg(t, C.surf, C.surf + .6)) * (1 - ss(seg(t, C.top - .5, C.top)));
const dentAt = t => .32 * eo(seg(t, C.crush, C.crush + .5)) + .12 * ss(seg(t, C.crush + 1.2, C.buckle + .3));
const fillAt = t => ss(seg(t, C.flood, C.sink + .6)) * (1 - ss(seg(t, C.blast, C.rise + 1.2))) + .5 * ss(seg(t, C.dive - .3, C.dive + .5));
const built = (t, a) => 1 - eo(seg(t, a - .35, a));

// ── shots ({ rel: 1 }: relative to the sub's position)
const SH = [
  { t0: 0, p0: [3.5, 4.2, 13.5], p1: [3.0, 4.0, 13.0], l0: [-3.2, 1.2, 0], l1: [-3.2, 1.2, 0], fov: 46 },
  { t0: C.hop - .2, p0: [2.2, 3.4, 11], p1: [1.9, 3.3, 10.6], l0: [-2.8, 1.5, .3], l1: [-2.6, 1.5, .3], fov: 44 },
  { t0: C.kick - .3, p0: [8.5, 3.0, 14], p1: [8.8, 2.8, 14.4], l0: [0, .8, 0], l1: [2, .5, 0], fov: 48 },
  { t0: C.floats, rel: 1, p0: [6.5, 2.4, 11], p1: [6.1, 2.3, 10.5], l0: [-1.5, .4, 0], l1: [-1.5, .4, 0], fov: 46 },
  { t0: C.gull - .3, rel: 1, p0: [3.4, 2.2, 5.4], p1: [3.2, 2.15, 5.1], l0: [.4, 1.1, 0], l1: [.4, 1.1, 0], fov: 40 },
  { t0: SEG.B, rel: 1, p0: [6.5, 1.6, 10], p1: [6.1, 1.5, 9.6], l0: [-.2, -.2, 0], l1: [-.2, -.4, 0], fov: 46 },
  { t0: C.sink + .2, rel: 1, p0: [6.5, -1.8, 10], p1: [6.2, -1.3, 9.6], l0: [0, -.3, 0], l1: [0, -.3, 0], fov: 46 },
  { t0: C.keeps, rel: 1, p0: [3.5, 5.0, 7.5], p1: [3.5, 4.6, 7.0], l0: [0, -2, 0], l1: [0, -2, 0], fov: 50 },
  { t0: C.bottles - .3, rel: 1, p0: [4.2, 3.6, 6.6], p1: [3.9, 3.5, 6.3], l0: [-.8, .8, 0], l1: [-.8, .8, 0], fov: 44 },
  { t0: C.blast - .1, rel: 1, p0: [7, -2.8, 10.5], p1: [6.6, -3.2, 10], l0: [0, .2, 0], l1: [0, .6, 0], fov: 46 },
  { t0: C.launch - .45, p0: [16, 2.0, 19], p1: [15.5, 2.2, 18.5], l0: [3.5, 1.2, 0], l1: [3.5, 2.4, 0], fov: 50 },
  { t0: C.dive, rel: 1, p0: [7, 1.8, 10], p1: [6.7, 1.2, 9.6], l0: [0, -.4, 0], l1: [0, -.2, 0], fov: 46 },
  { t0: C.crush - .3, rel: 1, p0: [3.8, 1.2, 6.2], p1: [3.6, 1.15, 5.9], l0: [.2, .3, 0], l1: [.2, .3, 0], fov: 44 },
  { t0: C.buckle - .2, rel: 1, p0: [7.5, 2.0, 11], p1: [7.1, 1.9, 10.6], l0: [0, 0, 0], l1: [0, 0, 0], fov: 46 },
  { t0: SEG.D, rel: 1, p0: [-7.5, 2.6, 8.5], p1: [-7.1, 2.5, 8.2], l0: [-1.8, .6, 0], l1: [-1.8, .6, 0], fov: 46 },
  { t0: C.smoke - .2, rel: 1, p0: [3.5, 1.3, 1.4], p1: [3.35, 1.28, 1.3], l0: [1.55, 1.08, 0], l1: [1.55, 1.08, 0], fov: 40 },
  { t0: C.batt - .3, rel: 1, p0: [-6, 3.3, 7], p1: [-5.6, 3.2, 6.7], l0: [-1.7, .9, 0], l1: [-1.7, .9, 0], fov: 44 },
  { t0: C.go2, rel: 1, p0: [9, 1.6, 12], p1: [8.4, 1.4, 12.2], l0: [0, 0, 0], l1: [0, 0, 0], fov: 46 },
  { t0: C.dark, rel: 1, p0: [7, 1.8, 10], p1: [6.6, 1.6, 9.6], l0: [.6, 0, 0], l1: [.6, 0, 0], fov: 46 },
  { t0: C.lamp - .4, rel: 1, p0: [-4.5, 2.0, 7.5], p1: [-4.1, 1.9, 7.1], l0: [5, -.4, 0], l1: [5, -.4, 0], fov: 46 },
  { t0: C.listen, rel: 1, p0: [-8, 4, 14], p1: [-8.3, 4.2, 14.6], l0: [7, -.8, -3], l1: [7, -.8, -3], fov: 54 },
  { t0: C.whale - .1, rel: 1, p0: [-1.6, 1.8, 2.2], p1: [-1.4, 1.75, 2.1], l0: [10, -.4, -3], l1: [10, -.4, -3], fov: 44 },
  { t0: C.big, rel: 1, p0: [1, 2.0, 13], p1: [.6, 2.3, 14], l0: [11, -1.2, -5], l1: [11, -1.2, -5], fov: 60 },
  { t0: SEG.F, rel: 1, p0: [3.5, 1.3, 1.4], p1: [3.35, 1.28, 1.3], l0: [1.55, 1.08, 0], l1: [1.55, 1.08, 0], fov: 40 },
  { t0: C.h2o - .3, rel: 1, p0: [4.0, 3.2, 5.6], p1: [3.7, 3.1, 5.3], l0: [.8, 1.15, .2], l1: [.8, 1.15, .2], fov: 44 },
  { t0: C.breathe, rel: 1, p0: [3.5, 1.3, 1.4], p1: [3.4, 1.3, 1.35], l0: [1.55, 1.08, 0], l1: [1.55, 1.08, 0], fov: 40 },
  { t0: C.surf, p0: [12, -4.5, 14], p1: [12, -2.4, 13.5], l0: [4, -9, 0], l1: [4, -1.2, 0], fov: 48 },
  { t0: C.top - .4, p0: [9.5, 2.4, 12.5], p1: [9.0, 2.3, 12.0], l0: [2.6, .9, 0], l1: [2.6, .9, 0], fov: 46 },
  { t0: C.reveal, p0: [.8, 2.0, 10.0], p1: [.8, 1.85, 8.6], l0: [.8, 1.3, .5], l1: [.8, 1.3, .5], fov: 46 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}
.o2{position:absolute;left:140px;right:140px;top:1560px;height:64px;border:8px solid #221B18;border-radius:40px;background:#fff;overflow:hidden}
.o2 i{position:absolute;left:0;top:0;bottom:0;background:#4CAF50}.o2 b{position:absolute;left:0;right:0;top:9px;text-align:center;font:400 40px/1 "Lilita";color:#221B18}`;
document.head.appendChild(st);
const big = (s, top = 300, y = false, size = 84) => el('lb' + (y ? ' y' : ''), s, `left:0;right:0;top:${top}px;font-size:${size}px`);
const L = {
  step1: big('STEP 1: A STEEL TUBE', 300, false, 80), floats: big('IT FLOATS 🙄', 300, false, 88), gull: el('tag', '<span>NEW CAPTAIN 🐦</span>'),
  tanks: el('pt', 'TANKS', 'background:#2E7FC1'), flood: el('pt', 'FLOOD THEM 🌊', 'background:#2E7FC1'), sinks: big('IT SINKS ✅', 300, true, 88), still: big('…STILL SINKING 😰', 300, false, 80),
  air: el('pt', 'COMPRESSED AIR', 'background:#5B6575'), out: el('pt', 'WATER PUSHED OUT', 'background:#2E7FC1'), up: big('UP! ⬆', 300, true, 96), far: big('TOO FAR UP! 🚀', 300, false, 88),
  crush: big('CRUSHING! 😱', 300, false, 92), flat: el('tag', '<span>FLAT SIDES BUCKLE</span>'), even: el('pt', 'SQUEEZE SPREAD EVENLY', 'background:#C9A227'),
  propL: el('pt', 'PROPELLER', 'background:#C9A227'), dies: el('pt', 'DIESEL ENGINE', 'background:#E0882A'), needs: big('ENGINES NEED AIR 😷', 300, false, 78),
  battL: el('pt', 'BATTERIES 🔋', 'background:#3E8E41'), reacL: el('pt', 'OR: NUCLEAR REACTOR ⚛', 'background:#C9A227'), noair: big('NO AIR NEEDED ✅', 300, true, 82),
  dark: big("CAN'T SEE 🙈", 300, false, 92), sonar: big('LISTEN: SONAR 👂', 300, true, 84), ping: el('tag', '<span>PING! 📡</span>'), vbig: big('VERY BIG 🐋', 300, false, 96),
  o2: el('o2', '<i></i><b>OXYGEN</b>'), h2o: el('pt', 'H₂O → H₂ + O₂ ⚡', 'background:#2C6FB8'), o2in: el('pt', 'O₂: BREATHE', 'background:#3E8E41'), h2out: el('pt', 'H₂: OUT', 'background:#5B6575'),
  alive: big('THE OCEAN KEEPS YOU ALIVE 🌊', 300, true, 70), that: big("THAT'S A SUBMARINE!", 300, true, 82), snork: el('tag', '<span>LAURA SNORKELED 🤿</span>'),
};
const banners = [[C.tanks, 'BALLAST TANKS'], [C.round - .4, 'ROUND HULL'], [C.listen + .3, 'SONAR'], [C.h2o - .2, 'ELECTROLYSIS']].map(([t, s]) => [t, el('ban', s)]);
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = (o, p) => o.localToWorld(p.clone());
function pin(d, t, a, b, p, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(p); const hw = d.offsetWidth / 2 + 24; d.style.left = clamp(x + dx, hw, W - hw) + 'px'; d.style.top = clamp(y + dy, 470, 1230) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  const under = [[C.sink + .6, C.launch - .2], [C.dive + .4, C.top - .6]];
  add('sea', 0, { d: C.sink + .6 }); add('sea', C.launch - .2, { d: C.dive + .4 - C.launch + .2 }); add('sea', C.top - .6, { d: FULL - C.top + .6 });
  for (const [a, b] of under) add('deep', a, { d: b - a });
  for (const t of [.4, 1.0, 1.6]) add('weld', t);
  add('slide', C.kick + .1); for (const t of SPL) add('splash', t);
  for (const [t] of POOFS) add('poof', t);
  add('gull', C.gull - .6); add('gull', C.gullOff);
  add('glug', C.flood, { d: 1.6 }); add('hiss', C.blast, { d: 1.6 }); add('creak', C.crush); add('creak', C.crush + 1.2); add('clang', C.crush + .1);
  add('diesel', C.go, { d: C.stall - C.go }); add('cough', C.cough); add('cough', C.cough + .7); add('hum', C.go2, { d: C.surf - C.go2 });
  add('ping', C.ping1); add('ping', C.ping2); add('whale', C.whale + .2); add('gasp', C.gasp); add('zap', C.zap); add('bubbles', C.zap + .2, { d: 2.2 });
  add('musicStop', C.dark - .05, { d: C.big + 1.0 - C.dark }); add('musicStop', C.o2 - .05, { d: C.breathe - C.o2 });
  for (const t of [C.flood, C.blast, C.prop, C.diesel, C.batt, C.reactor, C.h2o]) add('pop', t);
  for (const [t] of banners) add('banner', t);
  for (const t of [C.sink + .6, C.rise + .4, C.round + .3, C.go2, C.breathe, C.subLine]) add('ding', t);
  add('sting', C.octo + .1);
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

const cA = new THREE.Color(), cB = new THREE.Color();
const hex = c => '#' + c.getHexString();
function render(t) {
  // sub
  const bob = floating(t) ? .07 * Math.sin(t * 2.2) : 0;
  Sb.position.set(xAt(t), yAt(t) + bob, 0);
  Sb.rotation.set(floating(t) ? .03 * Math.sin(t * 1.7) : 0, t >= C.surf ? Math.PI : 0, pitchAt(t) + (floating(t) ? .02 * Math.sin(t * 1.3) : 0));
  const isRound = t >= C.round;
  box.visible = !isRound; round.visible = isRound; dent(isRound ? 0 : dentAt(t));
  tanks.visible = t >= C.tanks - .35; tanks.position.y = 3 * built(t, C.tanks);
  fills.forEach(f => { const k = Math.max(.02, fillAt(t)); f.scale.y = k; f.position.y = -.72 - .3 + .3 * k; });
  bottles.visible = t >= C.bottles - .35; bottles.position.y = 3 * built(t, C.bottles);
  prop.visible = t >= C.prop - .35; prop.position.y = 3 * built(t, C.prop);
  const spinP = (t >= C.go && t < C.stall + .6) || t >= C.go2 ? 1 : 0; blades.rotation.x = 14 * (Math.max(0, clamp(t, C.go, C.stall + .4) - C.go) + Math.max(0, t - C.go2));
  diesel.visible = t >= C.diesel - .35 && t < C.batt - .1; diesel.position.y = 3 * built(t, C.diesel);
  batt.visible = t >= C.batt - .35; batt.position.y = 3 * built(t, C.batt);
  reactor.visible = t >= C.reactor - .35; reactor.position.y = 3 * built(t, C.reactor); glowM.emissiveIntensity = t >= C.reactor ? .35 + .2 * Math.sin(t * 5) : 0;
  lamp.visible = t >= C.lamp - .35 && t < C.surf; const lk = ss(seg(t, C.lamp, C.lamp + .4)) * (t < C.surf ? 1 : 0); beamM.opacity = .09 * lk; spot.intensity = 25 * lk;
  elec.visible = t >= C.h2o - .35; elec.position.y = 3 * built(t, C.h2o);
  domeHinge.rotation.z = deg(80) * ss(seg(t, C.open, C.open + .6));
  domeSmoke.forEach((m, k) => { const on = ss(seg(t, C.smoke + k * .1, C.smoke + .6 + k * .1)) * (1 - ss(seg(t, C.batt - .4, C.batt + .3))); m.visible = on > .01; m.scale.setScalar(on * (1 + .15 * Math.sin(t * 3 + k))); });
  for (const p of poofs) { const u = seg(t, p.t, p.t + .6); p.g.visible = t >= p.t && u < 1; p.parts.forEach(q => { q.m.position.copy(q.d).multiplyScalar(.2 + 1.1 * eo(u)); q.m.scale.setScalar(Math.sin(Math.PI * Math.min(1, u * 1.3)) * 1.3 + .01); }); }
  splashes.forEach((sp, i) => { const u = seg(t, sp.t, sp.t + .9); sp.g.visible = t >= sp.t && u < 1; sp.g.position.set(i === 3 ? 4.0 : i === 0 ? 3.3 : 3.5, 0, 0);
    sp.parts.forEach(q => { q.m.position.set(q.d.x * (.6 + 1.6 * u), q.d.y * (2.2 * u - 2.4 * u * u), q.d.z * (.6 + 1.6 * u)); q.m.scale.setScalar((1 - u) * 1.6 + .01); }); });
  const bo = ss(seg(t, C.blast, C.blast + .2)) * (1 - ss(seg(t, C.rise + 1.2, C.launch - .4)));
  bubs.forEach(b => { const u = (t * 1.3 + b.ph) % 1; b.m.visible = bo > .02; b.m.position.set(b.x + .3 * Math.sin(u * 9), -1.05 - 3.5 * u * (t > C.rise ? -.2 : 1) + (t > C.rise ? -1.2 * u : 0), b.z * (1 + .5 * u)); b.m.scale.setScalar(bo * (.6 + u)); });
  exh.forEach(e => { const u = ((t - e.t0) % 1.2) / 1.2, on = t >= e.t0 && t < C.stall + .3; e.m.visible = on; if (on) { e.m.position.set(EXH.x - .8 * u, EXH.y + 1.2 * u, EXH.z); e.m.scale.setScalar(.5 + 1.6 * u); } });
  sq.forEach(g => { const { a, x } = g.userData, on = ss(seg(t, C.crush - .2, C.crush + .2)) * (1 - ss(seg(t, C.even + 1.6, C.even + 2.0)));
    const flatPhase = t < C.round, dir = v3(0, Math.cos(a), Math.sin(a)); const r = (flatPhase ? 2.2 : 1.9) + .12 * Math.sin(t * 8);
    g.visible = on > .01 && (!flatPhase || a % (Math.PI / 2) < .01); g.position.set(x, dir.y * r, dir.z * r); g.quaternion.setFromUnitVectors(v3(0, 1, 0), dir); g.scale.setScalar(on * .5); });
  elBub.forEach(b => { const u = (t * .9 + b.ph) % 1, on = t >= C.zap && t < C.surf; b.m.visible = on;
    if (on) b.m.position.copy(b.o2 ? v3(lerp(.3, 1.45, u), 1.45 + .35 * Math.sin(Math.PI * u), lerp(.55, .1, u)) : v3(.3 - .3 * u, 1.75 + 2.2 * u, .68 + .3 * Math.sin(u * 7))); });
  // seagull
  { const inK = eo(seg(t, C.gull - 1.4, C.gull)), offK = ein(seg(t, C.gullOff, C.gullOff + 1.6)), sub = Sb.position;
    gull.visible = t > C.gull - 1.4 && t < C.gullOff + 1.6;
    const perch = v3(sub.x - .4, sub.y + .9, -.3); gull.position.copy(v3(sub.x + 7, 6, -4).lerp(perch, inK)).lerp(v3(sub.x - 9, 8, 5), offK);
    gull.rotation.y = t < C.gullOff ? Math.PI * .85 : -Math.PI * .2; const flap = t < C.gull || t > C.gullOff ? Math.sin(t * 22) * .9 : .05 * Math.sin(t * 3);
    wings[0].rotation.x = -flap; wings[1].rotation.x = flap; }
  // whale: glides past ahead of the sub; sonar rings make it glow
  { const s = Sb.position, u = seg(t, C.ping1, C.big + 3.5); whale.visible = t > C.ping1 - .2 && t < C.f1end; whale.position.set(s.x + 26 - 18 * u, s.y - 1.5, -7 + 1.5 * u); whale.rotation.y = Math.PI + .1;
    fluke.rotation.z = .3 * Math.sin(t * 1.8); const open = ss(seg(t, C.whale, C.whale + .3)); lid.scale.set(1, Math.max(.05, 1 - open), 1); lid.position.y = .3 + .25 * open; }
  let glow = 0;
  rings.forEach((r, i) => { const t0 = [C.ping1, C.ping2, C.ping2 + .7][i], u = seg(t, t0, t0 + 1.8); r.visible = t >= t0 && u < 1;
    r.position.set(Sb.position.x + 3.45, Sb.position.y - .55, 0); r.scale.setScalar(.3 + 32 * u); ringM[i].opacity = .9 * (1 - u); if (t >= t0 && u < 1) glow = Math.max(glow, Math.exp(-((32 * u - 22) ** 2) / 20)); });
  wM.emissiveIntensity = .7 * glow + .1 * ss(seg(t, C.whale - .2, C.whale + .3));
  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const Pc = v3(...ix(s.p0, s.p1, ek)), Lk = v3(...ix(s.l0, s.l1, ek)); if (s.rel) { Pc.add(Sb.position); Lk.add(Sb.position); }
  camera.fov = s.fov || 40; camera.position.copy(Pc); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Sb.position.x, 0);
  // light and water colour by depth
  const depth = Math.max(0, -Sb.position.y), dk = clamp((depth - 12) / 40);
  const camUnder = camera.position.y < 0;
  S.sun.intensity = 1.8 * (camUnder ? lerp(.8, .15, dk) : 1); S.hemi.intensity = 1.2 * (camUnder ? lerp(.95, .4, dk) : 1);
  if (camUnder) {
    cA.set('#3FA3DD').lerp(cB.set('#0E3252'), dk); const top = hex(cA); cA.set('#1E6FA8').lerp(cB.set('#08223A'), dk); const bot = hex(cA);
    S.sky(top, bot, bot); scene.fog.color.set(bot); scene.fog.near = lerp(8, 5, dk); scene.fog.far = lerp(60, 42, dk);
  } else { S.sky('#7DB8E8', '#CFE7F7', '#E9F4FA'); scene.fog.color.set('#DCEEF8'); scene.fog.near = 50; scene.fog.far = 230; }
  S.hemi.color.set(camUnder ? '#BFE6FF' : '#FFFFFF'); cabinL.intensity = camUnder ? 1.6 * (.3 + dk) : 0;
  snow.forEach(s => { s.m.visible = camUnder && Sb.position.y < -1.5; const p = Sb.position; s.m.position.set(p.x + wrap(s.o.x - p.x, 13), Math.min(-.3, p.y + wrap(s.o.y - p.y, 11)), wrap(s.o.z, 9)); });
  // characters
  animate(M, mTrack, t); animate(La, lTrack, t);
  La.root.visible = Math.abs(La.root.position.x - 300) > 1; octo.visible = mask.visible = t >= C.reveal - .4;
  tent.forEach(q => { q.seg1.rotation.z = -.9 + .35 * Math.sin(t * 4 + q.k); q.seg2.rotation.z = -.8 + .4 * Math.sin(t * 4 + q.k + 1); });
  scene.updateMatrixWorld(true);
  sea.material.opacity = camUnder ? .9 : .72;

  // overlays
  pop(L.step1, t, .3, C.kick); pop(L.floats, t, C.floats, C.gull); pop(L.gull, t, C.gull + .3, C.tanks);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.7, 'translateX(-50%)');
  pin(L.tanks, t, C.tanks + 1.7, C.flood, wp(Sb, v3(-.2, -.72, 1.1)), 0, 120); pin(L.flood, t, C.flood, C.sink + .4, wp(Sb, v3(-.2, -.72, 1.1)), 0, 120);
  pop(L.sinks, t, C.sink + .6, C.keeps); pop(L.still, t, C.keeps + .4, C.bottles - .3);
  pin(L.air, t, C.bottles + .2, C.blast, wp(Sb, v3(-1.4, 1.2, 0)), 0, -110); pin(L.out, t, C.blast + .3, C.launch - .45, wp(Sb, v3(-.2, -1.1, 1.1)), 0, 110);
  pop(L.up, t, C.rise + .4, C.launch - .45); pop(L.far, t, C.launch + .1, C.dive);
  pop(L.crush, t, C.crush, C.buckle - .2); pop(L.flat, t, C.buckle - .2, C.round + .2); pin(L.even, t, C.even, SEG.D, wp(Sb, v3(0, -1.2, 0)), 0, 170);
  pin(L.propL, t, C.prop + .2, C.go + .4, wp(Sb, v3(-3.75, 0, 0)), 0, 120); pin(L.dies, t, C.diesel + .2, C.smoke - .2, wp(Sb, v3(-2.3, 1.4, 0)), 0, -100);
  pop(L.needs, t, C.smoke, C.batt - .3);
  pin(L.battL, t, C.batt + .2, C.go2, wp(Sb, v3(-2.3, 1.3, 0)), 0, -110); pin(L.reacL, t, C.reactor + .2, C.go2, wp(Sb, v3(-1.35, 1.6, 0)), 0, -230); pop(L.noair, t, C.go2, C.dark);
  pop(L.dark, t, C.dark + .3, C.listen); pop(L.sonar, t, C.listen + 2.0, C.ping2); pop(L.ping, t, C.ping2, C.big); pop(L.vbig, t, C.big, C.o2);
  pop(L.o2, t, C.o2, C.surf - .3, 'translateX(0)');
  { const lv = lerp(1, .1, ss(seg(t, C.o2 + .3, C.gasp + .8))) + .9 * ss(seg(t, C.zap + .4, C.breathe + .4)); const bar = L.o2.firstChild; bar.style.width = (100 * clamp(lv)) + '%'; bar.style.background = lv < .35 ? '#E5483B' : lv < .65 ? '#F2A33A' : '#4CAF50'; }
  pin(L.h2o, t, C.h2o + 1.5, C.zap + .6, wp(Sb, v3(.3, 1.5, .55)), 0, -120);
  pin(L.o2in, t, C.zap + .6, C.surf - .3, wp(Sb, v3(1.5, 1.2, 0)), 0, -130); pin(L.h2out, t, C.zap + 1.0, C.surf - .3, wp(Sb, v3(.2, 2.6, .7)), 0, -40);
  pop(L.alive, t, C.alive, C.subLine); pop(L.that, t, C.subLine, C.reveal); pop(L.snork, t, C.octo, FULL + 1);
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
C.f1end = C.o2 + 2;
{ const u = [...new Set(S.parts)]; S.parts.length = 0; S.parts.push(...u); }
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
