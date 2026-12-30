// Marlo & Laura · Ep. 15 · How a Helicopter Is Built. Marlo builds one, one problem at a time: a ceiling fan on a garden
// chair (nothing) → a giant rotor on a cabin (the cabin spins the other way: torque) → a tail rotor pushing sideways → climb by
// pitching every blade steeper at a steady rotor speed (collective) → go forward by pitching more at the back of the disc
// (cyclic, via the swashplate) → it rolls (the advancing side lifts more) → flapping hinges even it out → the engine dies and the
// rotor, kept turning by the air rushing up through it, lands him softly (autorotation). Laura walks to the pizza place.
// The rotor turns counter-clockwise seen from above (advancing side on the right). The disc tilt and the flapping are drawn
// simply (no quarter-turn lag): see FACTS.md.
import * as THREE from 'three';
import { makeStage, toon, tree, cloud, W, H, clamp, seg, ss, eo, lerp, deg } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 40 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const TAU = Math.PI * 2;
const _up = v3(0, 1, 0);
function rodTo(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(_up, d.normalize()); m.scale.set(1, L, 1); }
function rod(r, a, b, col, parent) { const m = mesh(cyl(r, 1, 12), col, [0, 0, 0], parent); rodTo(m, a, b); return m; }

// ── the world: a back yard (x ≈ 0), a little town along the way, the pizza place (x ≈ 63)
mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), '#86C76E', [30, 0, 0]);
mesh(new THREE.PlaneGeometry(120, 5).rotateX(-Math.PI / 2), '#8E8A86', [35, .02, 8]);
for (let x = -20; x < 95; x += 3) mesh(new THREE.PlaneGeometry(1.4, .18).rotateX(-Math.PI / 2), basic('#F4F1EA'), [x, .03, 8], scene, false);
for (let x = -9; x <= 9; x += 1.2) { mesh(B(.12, 1.1, .12), '#F4F1EA', [x, .55, -7]); }
mesh(B(18.4, .12, .08), '#F4F1EA', [0, .85, -7]); mesh(B(18.4, .12, .08), '#F4F1EA', [0, .45, -7]);
function house(x, z, w, d, h, wall, roof, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  mesh(B(w, h, d), wall, [0, h / 2, 0], g);
  const r = mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, h * .55, 4), roof, [0, h + h * .275, 0], g); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.hypot(w, d) * 1.41, 1, d / Math.hypot(w, d) * 1.41);
  for (const sx of [-.25, .25]) mesh(B(w * .18, h * .22, .05), '#BFE3F2', [sx * w, h * .6, d / 2 + .02], g);
  mesh(B(w * .16, h * .4, .05), '#8A5A3C', [0, h * .2, d / 2 + .02], g);
  return g;
}
house(-3, -13, 9, 6, 4.2, '#F2D8B5', '#C9563C');
const COLS = [['#F4E3C1', '#3F7FD0'], ['#D9EAF5', '#E5483B'], ['#F2C6C2', '#5B6575'], ['#E8F0D8', '#C9563C'], ['#FFE7A8', '#2C8C8A']];
for (let i = 0; i < 16; i++) { const [w, r] = COLS[i % 5]; const x = 8 + i * 3.6 + rnd() * 1.5; house(x, i % 2 ? -(14 + rnd() * 8) : 27 + rnd() * 6, 4 + rnd() * 2, 4 + rnd() * 2, 3 + rnd() * 2, w, r, (i % 2) * Math.PI); }
for (let i = 0; i < 46; i++) { const x = -18 + rnd() * 100, z = rnd() < .5 ? -(11 + rnd() * 26) : 26 + rnd() * 14; if (Math.abs(x - 67) < 8 && Math.abs(z) < 8) continue; const tr = tree(3 + rnd() * 2.5); tr.position.set(x, 0, z); scene.add(S.outline(tr)); }
for (const [x, z] of [[-8, -9], [7.5, -9.5], [-9, 4]]) { const tr = tree(4.2); tr.position.set(x, 0, z); scene.add(S.outline(tr)); }
const clouds = []; for (let i = 0; i < 12; i++) { const c = cloud(3 + rnd() * 3); c.position.set(-30 + rnd() * 130, 26 + rnd() * 14, -40 - rnd() * 40); scene.add(c); S.unline(c); clouds.push(c); }
// the pizza place
const signTex = (txt, bg) => { const c = document.createElement('canvas'); c.width = 512; c.height = 170; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 170); x.fillStyle = '#FFFFFF'; x.font = '120px Lilita'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 92);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; };
await document.fonts.load('120px Lilita');
const SHOP = v3(67, 0, -3.5);
mesh(B(9, 4.2, 5), '#F4E3C1', [SHOP.x, 2.1, SHOP.z]);
for (let i = 0; i < 9; i++) mesh(B(1.0, .25, 1.4), i % 2 ? '#FFFFFF' : '#E5483B', [SHOP.x - 4 + i, 3.0, SHOP.z + 3.1]).rotation.x = .35;
mesh(B(1.6, 2.4, .08), '#8A5A3C', [SHOP.x - 1.8, 1.2, SHOP.z + 2.54]);
mesh(B(2.6, 1.6, .08), '#BFE3F2', [SHOP.x + 1.8, 1.7, SHOP.z + 2.54]);
mesh(new THREE.PlaneGeometry(4.6, 1.5), basic('#FFFFFF', { map: signTex('PIZZA', '#E5483B') }), [SHOP.x, 3.75, SHOP.z + 2.56], scene, false);
const roofSign = new THREE.Group(); roofSign.position.set(SHOP.x, 4.2, SHOP.z); scene.add(roofSign);
mesh(B(.25, 1.2, .25), '#5B6575', [0, .6, 0], roofSign);
const rs = mesh(new THREE.PlaneGeometry(7.5, 2.5), basic('#FFFFFF', { map: signTex('PIZZA', '#E5483B'), side: THREE.DoubleSide }), [0, 2.4, 0], roofSign, false); rs.rotation.y = -Math.PI / 2 + .5;
mesh(new THREE.CircleGeometry(1.0, 24), '#F2C230', [-.02, 4.4, 0], roofSign).rotation.y = -Math.PI / 2 + .5;

// ── the helicopter (local: skids at y 0, nose +x)
const Hh = new THREE.Group(); Hh.rotation.order = 'YZX'; scene.add(Hh);
const RED = '#E5483B', STEEL = '#5B6575', WHITE = '#F4F1EA', YEL = '#FFD23F', VIO = '#8E7CE0', BLADE = '#3E4656';
// the garden chair (always there: it becomes the seat)
const SEAT = .92;
const chair = new THREE.Group(); chair.position.set(.25, 0, 0); Hh.add(chair);
mesh(B(.56, .06, .56), WHITE, [0, SEAT - .03, 0], chair); mesh(B(.06, .62, .56), WHITE, [-.29, SEAT + .3, 0], chair);
for (const [x, z] of [[-.25, -.25], [-.25, .25], [.25, -.25], [.25, .25]]) mesh(cyl(.025, SEAT - .5), WHITE, [x, (SEAT + .5) / 2 - .02, z], chair);
const chairLegsLow = []; for (const [x, z] of [[-.25, -.25], [-.25, .25], [.25, -.25], [.25, .25]]) chairLegsLow.push(mesh(cyl(.025, .5), WHITE, [x, .25, z], chair));
// the ceiling fan, taped to the chair back
const tiny = new THREE.Group(); Hh.add(tiny);
mesh(cyl(.03, .95), WHITE, [-.04, 1.65, 0], tiny); mesh(B(.1, .12, .1), '#C9C3B8', [-.04, 1.45, 0], tiny);
const tinyRot = new THREE.Group(); tinyRot.position.set(-.04, 2.15, 0); tiny.add(tinyRot);
mesh(cyl(.09, .12), '#C9C3B8', [0, 0, 0], tinyRot);
for (let k = 0; k < 5; k++) { const b = mesh(B(.5, .02, .12), '#C8A67A', [.3 * Math.cos(k * TAU / 5), -.03, -.3 * Math.sin(k * TAU / 5)], tinyRot); b.rotation.y = k * TAU / 5; }
// cabin (an open tub so Marlo shows), stripe, floor, skids
const cab = new THREE.Group(); Hh.add(cab);
{ const g = new THREE.SphereGeometry(1, 40, 24, 0, TAU, Math.PI * .47, Math.PI * .53); g.scale(1.75, 1.05, 1.2); mesh(g, new THREE.MeshToonMaterial({ color: RED, side: THREE.DoubleSide, gradientMap: toon(RED).gradientMap }), [.15, 1.2, 0], cab); }
{ const g = new THREE.TorusGeometry(1, .045, 8, 64).rotateX(Math.PI / 2); g.scale(1.71, 1, 1.17); mesh(g, WHITE, [.15, .95, 0], cab); }
{ const g = new THREE.TorusGeometry(1, .06, 8, 64).rotateX(Math.PI / 2); g.scale(1.75, 1, 1.2); mesh(g, '#B93A30', [.15, 1.29, 0], cab); }
mesh(new THREE.CylinderGeometry(1, 1, .05, 32).scale(1.3, 1, .9), '#9E3329', [.15, .5, 0], cab);
for (const z of [-.95, .95]) { mesh(cyl(.07, 3.0, 12).rotateZ(Math.PI / 2), STEEL, [.25, .08, z], cab); rod(.05, v3(-.6, .08, z), v3(-.5, .45, z * .7), STEEL, cab); rod(.05, v3(1.1, .08, z), v3(1.0, .45, z * .7), STEEL, cab); }
// engine behind the seat, exhaust
const eng = new THREE.Group(); Hh.add(eng);
mesh(cyl(.25, .8, 24).rotateZ(Math.PI / 2), YEL, [-1.15, 1.45, 0], eng); mesh(cyl(.28, .1, 24).rotateZ(Math.PI / 2), '#E0AE24', [-.75, 1.45, 0], eng);
mesh(cyl(.13, .3, 16).rotateZ(Math.PI / 2), '#3A3F4A', [-1.7, 1.5, 0], eng);
const EXH = v3(-1.85, 1.5, 0);
// mast, swashplate
const MX = -.55, HUBY = 3.05;
const mast = mesh(cyl(.07, 1.5, 12), STEEL, [MX, 2.3, 0], Hh);
const swLo = new THREE.Group(); swLo.position.set(MX, 2.55, 0); Hh.add(swLo); mesh(cyl(.3, .07, 28), VIO, [0, 0, 0], swLo);
const swUp = new THREE.Group(); swUp.position.y = .09; swLo.add(swUp); mesh(cyl(.34, .06, 28), VIO, [0, 0, 0], swUp);
// rotor
const rotor = new THREE.Group(); rotor.position.set(MX, HUBY, 0); Hh.add(rotor);
const rotorBody = new THREE.Group(); rotor.add(rotorBody);
mesh(cyl(.2, .2, 20), STEEL, [0, 0, 0], rotorBody); mesh(cyl(.06, .2, 10), STEEL, [0, .18, 0], rotorBody);
const NB = 3, HX = .32, BLEN = 4.3, R_TIP = HX + BLEN;
const blades = [];
for (let i = 0; i < NB; i++) {
  const arm = new THREE.Group(); arm.rotation.y = i * TAU / NB; rotorBody.add(arm);
  mesh(B(.3, .08, .14), STEEL, [.16, 0, 0], arm);
  const hinge = mesh(cyl(.06, .22, 12).rotateX(Math.PI / 2), STEEL, [HX, 0, 0], arm);
  const flap = new THREE.Group(); flap.position.x = HX; arm.add(flap);
  const pitch = new THREE.Group(); flap.add(pitch);
  const bm = new THREE.MeshToonMaterial({ color: new THREE.Color(BLADE), gradientMap: toon(BLADE).gradientMap });
  const blade = mesh(B(BLEN, .06, .36), bm, [.1 + BLEN / 2, 0, .05], pitch);
  mesh(B(.07, .07, .22), STEEL, [.12, 0, -.2], pitch);
  blades.push({ arm, flap, pitch, hinge, bm, i });
}
const links = blades.map(() => mesh(cyl(.03, 1, 8), VIO, [0, 0, 0], Hh));
// tail
const tail = new THREE.Group(); Hh.add(tail);
mesh(new THREE.CylinderGeometry(.1, .21, 4.5, 16).rotateZ(Math.PI / 2), RED, [-3.7, 1.47, 0], tail);
mesh(B(.6, 1.0, .06), '#2C8C8A', [-6.0, 1.95, 0], tail).rotation.z = -.25;
mesh(B(.5, .05, 1.2), '#2C8C8A', [-5.2, 1.4, 0], tail);
const TRP = v3(-6.05, 1.75, -.18);
const trot = new THREE.Group(); trot.position.copy(TRP); tail.add(trot);
mesh(cyl(.08, .14, 12).rotateX(Math.PI / 2), STEEL, [0, 0, 0], trot);
for (const s of [1, -1]) mesh(B(.14, .7, .03), BLADE, [0, s * .38, -.05], trot);
// lift arrows (yellow), smoke, poofs, air streaks
const arrows = blades.map(() => { const g = new THREE.Group(); Hh.add(g); const m = toon(YEL); mesh(cyl(.07, 1, 10), m, [0, .5, 0], g); mesh(new THREE.ConeGeometry(.2, .4, 14), m, [0, 1.15, 0], g); return g; });
const puffM = toon('#FFFFFF'), smokeM = toon('#4A4A50');
const POOFS = [[C.tub, v3(.15, .6, 0)], [C.engine, v3(-1.1, 1.5, 0)], [C.mast, v3(MX, 2.4, 0)], [C.rotor + .45, v3(MX, HUBY, 0)], [C.tailIn + .5, v3(-4.5, 1.5, 0)]];
const poofs = POOFS.map(([t, p]) => { const g = new THREE.Group(); g.position.copy(p); Hh.add(g); const parts = [];
  for (let k = 0; k < 7; k++) { const a = k * TAU / 7; parts.push({ m: mesh(new THREE.SphereGeometry(.28, 12, 8), puffM, [0, 0, 0], g), d: v3(Math.cos(a), .4 + .3 * Math.sin(k * 2), Math.sin(a)) }); }
  return { t, g, parts }; });
const smoke = []; for (let k = 0; k < 18; k++) smoke.push({ m: mesh(new THREE.SphereGeometry(.3, 12, 8), smokeM, [0, 0, 0], Hh), t0: C.sputter + (k < 4 ? k * .22 : .7 + (k - 4) * .28), big: k >= 3 && k < 7 });
const streakM = basic('#FFFFFF', { transparent: true, opacity: .8 });
const wind = []; for (let k = 0; k < 16; k++) wind.push({ m: mesh(cyl(.035, 2.6, 6).rotateZ(Math.PI / 2), streakM, [0, 0, 0], Hh, false), y: .3 + (k % 5) * .9, z: -3.5 + (k * 2.7) % 7, ph: rnd() });
const updr = []; for (let k = 0; k < 14; k++) { const a = k * 2.4, r = .8 + (k * 1.7) % 3.4; updr.push({ m: mesh(cyl(.04, 1.4, 6), streakM, [0, 0, 0], Hh, false), x: MX + r * Math.cos(a), z: r * Math.sin(a), ph: rnd() }); }

// ── characters (Marlo rides in the helicopter's own space)
const M = makeChar('marlo'), La = makeChar('laura');
S.outline(M.root); S.outline(La.root); Hh.add(M.root); scene.add(La.root);
const boxes = new THREE.Group(); La.spine.add(boxes); boxes.position.set(0, .22, .38);
for (let k = 0; k < 3; k++) { mesh(B(.55, .1, .55), '#E8D2A8', [0, k * .11, 0], boxes); }
mesh(new THREE.CircleGeometry(.12, 16).rotateX(-Math.PI / 2), RED, [0, .28, 0], boxes);
const SY = SEAT - .19;
const arms = (f) => (dt, P) => f(dt, P);
const flail = arms((dt, P) => { P.armOutL = 1.2 + .4 * Math.sin(dt * 11); P.armOutR = 1.2 + .4 * Math.sin(dt * 11 + 1.6); P.armFwdL = 1.0; P.armFwdR = 1.0; P.elbowL = .4; P.elbowR = .4; P.headTilt = .25 * Math.sin(dt * 5); });
const crank = arms((dt, P) => { const a = dt * 16; P.armFwdR = 1.0 + .55 * Math.sin(a); P.elbowR = 1.0 + .5 * Math.cos(a); P.armFwdL = 1.0 + .55 * Math.sin(a + Math.PI); P.elbowL = 1.0 + .5 * Math.cos(a + Math.PI); P.armOutL = .25; P.armOutR = .25; P.lean = .15; });
const cheer = arms((dt, P) => { P.armFwdL = 2.6; P.armFwdR = 2.6; P.armOutL = .5; P.armOutR = .5; P.elbowL = .3; P.elbowR = .3; });
const pointF = arms((dt, P) => { P.armFwdR = 1.5; P.armOutR = .05; P.elbowR = .05; });
const grip = arms((dt, P) => { P.armFwdL = .7; P.armFwdR = .7; P.elbowL = .9; P.elbowR = .9; P.armOutL = .1; P.armOutR = .1; });
const panicS = arms((dt, P) => { P.armOutL = 1.1; P.armOutR = 1.1; P.armFwdL = 2.3; P.armFwdR = 2.3; P.elbowL = .5 + .2 * Math.sin(dt * 20); P.elbowR = .5; });
const sit = (t, expr, fn, look = [0, 0]) => ({ t, x: .27, z: 0, y: SY, face: 90, pose: 'seated', expr, fn, look, fly: 1 });
const mTrack = track([
  { t: 0, x: 1.0, z: 1.1, face: 30, pose: 'hammer', expr: 'grin', look: [-.4, -.4] },
  { t: 1.7, x: 1.0, z: 1.1, face: 30, pose: 'thumbsUp', expr: 'grin', look: [.2, 0] },
  { jump: 1, ...sit(C.sit, 'happy', grip, [.3, .2]) },
  sit(C.nothing, 'annoyed', grip, [0, -.3]),
  sit(C.bigger, 'grin', pointF, [.3, 0]),
  sit(C.heli, 'grin', cheer, [.2, .3]),
  sit(C.takeoff, 'happy', grip, [.2, -.3]),
  sit(C.spin, 'dazed', flail),
  sit(C.fix + 1.2, 'dazed', grip, [0, 0]),
  sit(C.still + .3, 'worried', grip, [.2, 0]),
  sit(C.climb, 'grin', grip),
  sit(C.faster, 'grin', crank, [.3, .2]),
  sit(C.tooSlow + .4, 'worried', crank, [.3, .4]),
  sit(C.heavy + .6, 'annoyed', grip, [0, .4]),
  sit(C.tilt, 'curious', grip, [.2, .5]),
  sit(C.up, 'grin', cheer, [0, .3]),
  sit(C.only + .8, 'curious', grip, [.4, -.2]),
  sit(C.pizza, 'happy', pointF, [.5, 0]),
  sit(C.cyclic, 'curious', grip, [0, .4]),
  sit(C.go, 'grin', cheer),
  sit(C.roll, 'shocked', panicS),
  sit(C.flap, 'worried', grip),
  sit(C.even, 'happy', grip),
  sit(C.sight, 'grin', pointF, [.5, 0]),
  sit(C.sputter, 'worried', grip, [-.4, 0]),
  sit(C.dies, 'shocked', panicS),
  sit(C.keeps, 'curious', grip, [0, .5]),
  sit(C.touch, 'happy', grip),
  { jump: 1, t: C.out, x: 1.8, z: 1.7, y: 0, face: 60, pose: 'thumbsUp', expr: 'grin', look: [0, 0] },
  { t: C.reveal + .2, x: 3.5, z: 1.7, face: 85, pose: 'idle', expr: 'shocked', look: [.5, 0] },
  { t: C.first, x: 3.5, z: 1.7, face: 85, pose: 'shrug', expr: 'annoyed', look: [.5, 0] },
  { t: C.chomp + .5, x: 3.5, z: 1.7, face: 85, pose: 'facepalm', expr: 'annoyed', look: [0, -.3] },
]);
const lTrack = track([
  { t: 0, x: -2.4, z: 2.4, face: 70, pose: 'clipboard', expr: 'neutral', look: [.4, 0] },
  { t: C.nothing, x: -2.4, z: 2.4, face: 70, pose: 'crossed', expr: 'annoyed', look: [.4, -.2] },
  { t: C.bigger + .8, x: -2.4, z: 2.4, face: 70, pose: 'idle', expr: 'curious', look: [.4, .3] },
  { t: C.takeoff, x: -2.4, z: 2.4, face: 70, pose: 'idle', expr: 'shocked', look: [.4, .6] },
  { t: C.spin + .5, x: -2.4, z: 2.4, face: 70, pose: 'facepalm', expr: 'worried', look: [.4, .5] },
  { t: C.fix, x: -2.4, z: 2.4, face: 40, pose: 'point', expr: 'smug', look: [0, .4], hat: 1 },
  { t: C.climb, x: -2.4, z: 2.4, face: 70, pose: 'crossed', expr: 'smug', look: [.4, .6], hat: 1 },
  { t: C.steady, x: -2.4, z: 2.4, face: 70, pose: 'pointUp', expr: 'smug', look: [.4, .7], hat: 1 },
  { jump: 1, t: C.only, x: 300, z: 0, face: 0, pose: 'idle', hat: 0 },
  { jump: 1, t: C.reveal - .3, x: 61.4, z: 1.6, face: -95, pose: 'hold', expr: 'smug', look: [-.4, 0], hat: 0 },
  { t: C.first, x: 61.4, z: 1.6, face: -95, pose: 'hold', expr: 'grin', look: [-.4, 0], hat: 0 },
  { t: C.munch, x: 61.4, z: 1.6, face: -95, pose: 'hold', expr: 'smug', look: [-.4, 0], hat: 0, fn: (dt, P) => { const k = ss(clamp(dt / .5)); P.armFwdL = lerp(P.armFwdL, 1.5, k); P.elbowL = lerp(P.elbowL, 2.0, k); P.armOutL = lerp(P.armOutL, .3, k); } },
  { t: C.chomp + .4, x: 61.4, z: 1.6, face: -95, pose: 'hold', expr: 'happy', look: [-.4, 0], hat: 0, blend: .5 },
]);

// dizzy stars round Marlo's head, sweat drops while he cranks, Laura's pizza slice
const starShape = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? .045 : .11, a = Math.PI / 2 + k * Math.PI / 5; k ? starShape.lineTo(r * Math.cos(a), r * Math.sin(a)) : starShape.moveTo(r * Math.cos(a), r * Math.sin(a)); }
const stars = new THREE.Group(); stars.position.y = .36; M.head.add(stars);
for (let k = 0; k < 5; k++) { const a = k * TAU / 5; const m = mesh(new THREE.ExtrudeGeometry(starShape, { depth: .03, bevelEnabled: false }), YEL, [.36 * Math.cos(a), .03 * Math.sin(3 * a), .36 * Math.sin(a)], stars); m.rotation.y = -a; }
const sweat = []; for (let k = 0; k < 4; k++) { const m = mesh(new THREE.SphereGeometry(.035, 10, 8), '#6EC3F0', [0, 0, 0], M.head); m.scale.set(.8, 1.3, .8); sweat.push({ m, a: (k % 2 ? 1 : -1) * (.7 + .25 * k), ph: k * .27 }); }
const slice = new THREE.Group(); La.arms.L.hand.add(slice); slice.position.set(0, -.02, .06);
{ const tri = new THREE.BufferGeometry().setFromPoints([v3(-.09, 0, 0), v3(.09, 0, 0), v3(0, .26, 0)]); tri.computeVertexNormals();
  mesh(tri, new THREE.MeshToonMaterial({ color: '#F2C230', side: THREE.DoubleSide, gradientMap: toon('#F2C230').gradientMap }), [0, 0, 0], slice);
  mesh(cyl(.025, .2, 8).rotateZ(Math.PI / 2), '#D08A3C', [0, 0, .005], slice);
  for (const [x, y] of [[-.025, .06], [.02, .13]]) mesh(new THREE.CylinderGeometry(.022, .022, .01, 12).rotateX(Math.PI / 2), RED, [x, y, .006], slice); }

// ── motion
const rotRate = t => 7.2 * ss(seg(t, C.spinUp, C.spinUp + 1.2)) * (1 + .05 * ss(seg(t, C.faster, C.faster + 1.6)) * (1 - ss(seg(t, C.heavy, C.heavy + 1)))) * (1 - .6 * ss(seg(t, C.touch + 1, FULL)));
const tailRate = t => 5 * rotRate(t) * ss(seg(t, C.tailIn + .7, C.tailIn + 1.4));
const yawRate0 = t => -ss(seg(t, C.spin, C.spin + 1.0)) * (1 - ss(seg(t, C.push, C.push + 1.5)));
const DT = 1 / 600, NS = Math.ceil((FULL + 1) / DT) + 2, ROT = new Float64Array(NS), TROT = new Float64Array(NS), YAW = new Float64Array(NS), XS = new Float64Array(NS);
const vel = t => ss(seg(t, C.go, C.fly)) * (1 - .4 * ss(seg(t, C.dies, C.fall))) * (1 - ss(seg(t, C.flare - .6, C.touch)));
{
  let y = 0, xs = 0; for (let n = 0; n < NS - 1; n++) { const t = (n + .5) * DT; y += yawRate0(t) * DT; xs += vel(t) * DT; }
  const turns = Math.max(1, Math.round(-y * 3.6 / TAU)), k = turns * TAU / -y, kx = 56.5 / xs;
  for (let n = 0; n < NS - 1; n++) { const t = (n + .5) * DT;
    ROT[n + 1] = ROT[n] + rotRate(t) * DT; TROT[n + 1] = TROT[n] + tailRate(t) * DT; YAW[n + 1] = YAW[n] + yawRate0(t) * k * DT; XS[n + 1] = XS[n] + vel(t) * kx * DT; }
}
const tab = (A, t) => { const x = clamp(t / DT, 0, NS - 1.001), i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
const altAt = t => 2.2 * ss(seg(t, C.takeoff, C.takeoff + 1.2)) + 13.8 * ss(seg(t, C.up, C.up + 2.2)) - 16 * ss(seg(t, C.fall, C.touch));
const noseAt = t => deg(-11) * ss(seg(t, C.go - .2, C.go + 1.2)) * (1 - ss(seg(t, C.dies, C.fall + .6))) + deg(-4) * ss(seg(t, C.fall, C.fall + 1)) * (1 - ss(seg(t, C.flare - .3, C.flare)))
  + deg(15) * ss(seg(t, C.flare, C.flare + .8)) * (1 - ss(seg(t, C.touch - .4, C.touch + .3)));
const rollAt = t => deg(-26) * eo(seg(t, C.roll, C.roll + 1.0)) * (1 - ss(seg(t, C.even, C.even + 1.0)));
const collAt = t => 4 + 12 * ss(seg(t, C.tilt, C.tilt + 1.0)) - 5 * ss(seg(t, C.only + 1, C.only + 2)) - 6 * ss(seg(t, C.dies + .2, C.dies + .8)) + 12 * ss(seg(t, C.flare, C.flare + 1)) - 12 * ss(seg(t, C.touch + .4, C.touch + 1.4));
const cycAt = t => 9 * ss(seg(t, C.cyclic, C.cyclic + 1.2)) * (1 - ss(seg(t, C.dies, C.fall)));
const tiltAt = t => 12 * ss(seg(t, C.cyclic + .4, C.cyclic + 1.8)) * (1 - ss(seg(t, C.dies, C.fall)));
const flapAt = t => 11 * ss(seg(t, C.flap, C.flap + 1.0)) * (1 - ss(seg(t, C.dies, C.fall)));
const dissAt = t => ss(seg(t, C.adv - .4, C.adv + .2)) * (1 - ss(seg(t, C.flap + .4, C.even + .3)));
const built = (t, a) => 1 - eo(seg(t, a - .35, a));   // drop-in height factor

// ── shots ({ rel: 1 }: position and target relative to the helicopter)
const SH = [
  { t0: 0, p0: [4.6, 1.9, 6.6], p1: [4.2, 1.8, 6.0], l0: [-.4, 1.3, .6], l1: [-.3, 1.3, .6], fov: 42 },
  { t0: C.nothing, p0: [2.9, 1.75, 2.7], p1: [2.7, 1.7, 2.5], l0: [.1, 1.75, 0], l1: [.1, 1.75, 0], fov: 40 },
  { t0: C.bigger, p0: [7.4, 3.4, 11], p1: [7.0, 3.6, 10.4], l0: [-1.2, 2.0, 0], l1: [-1.2, 2.2, 0], fov: 46 },
  { t0: C.takeoff - .2, p0: [6.6, 1.3, 10], p1: [6.9, 1.3, 9.6], l0: [-1.2, 2.9, .6], l1: [-1.2, 3.6, .6], fov: 48 },
  { t0: C.spin + .9, rel: 2, p0: [2.9, 2.3, .55], p1: [2.7, 2.25, .5], l0: [.27, 1.85, 0], l1: [.27, 1.85, 0], fov: 40 },
  { t0: SEG.B, rel: 1, p0: [-.3, 15.5, 2.0], p1: [-.3, 15.0, 1.8], l0: [-.6, 1.5, 0], l1: [-.6, 1.5, 0], fov: 46 },
  { t0: C.fix, p0: [3.4, 3.4, 12.5], p1: [3.0, 3.6, 12], l0: [-2.6, 3.0, 0], l1: [-2.6, 3.0, 0], fov: 48 },
  { t0: C.climb, rel: 1, p0: [4.7, 2.35, .95], p1: [4.4, 2.4, .9], l0: [-.1, 1.95, 0], l1: [-.1, 2.0, 0], fov: 42 },
  { t0: C.heavy - .2, rel: 1, p0: [3.0, 4.2, 5.4], p1: [2.8, 4.1, 5.0], l0: [-.4, 2.6, 0], l1: [-.4, 2.6, 0], fov: 44 },
  { t0: C.steady, rel: 1, p0: [4.8, 3.7, 1.7], p1: [4.5, 3.75, 1.6], l0: [-.4, 2.5, 0], l1: [-.4, 2.5, 0], fov: 46 },
  { t0: C.up - .4, p0: [8, 2.4, 15], p1: [8, 6, 17], l0: [-.6, 4, 0], l1: [-.6, 15, 0], fov: 48 },
  { t0: SEG.C, rel: 1, p0: [-5.2, 3.0, 4.2], p1: [-5.4, 3.1, 4.0], l0: [8, -1.8, -1.2], l1: [8, -1.8, -1.2], fov: 46 },
  { t0: C.only + 3.3, rel: 1, p0: [-.4, 4.4, 17.5], p1: [-.6, 4.3, 16.8], l0: [-.6, 2.6, 0], l1: [-.6, 2.6, 0], fov: 42 },
  { t0: C.disc - .3, rel: 1, p0: [3.0, 3.7, 4.8], p1: [3.2, 3.75, 5.0], l0: [-.55, 2.65, 0], l1: [-.55, 2.65, 0], fov: 30 },
  { t0: C.go + .1, rel: 1, p0: [6, 2.6, 9.5], p1: [5, 2.6, 9.5], l0: [-.8, 2.2, 0], l1: [-.8, 2.2, 0], fov: 46 },
  { t0: C.fly, rel: 1, p0: [-6.5, 3.8, 8.5], p1: [-6.0, 3.6, 8.6], l0: [-.6, 1.9, 0], l1: [-.6, 1.9, 0], fov: 46 },
  { t0: C.adv - .3, rel: 1, p0: [-6.8, 5.8, 5.5], p1: [-6.6, 5.9, 5.9], l0: [-.4, 2.4, .4], l1: [-.4, 2.4, .4], fov: 46 },
  { t0: C.hinge - .3, rel: 1, p0: [3.4, 6.4, 7.6], p1: [3.0, 6.2, 7.6], l0: [-.6, 2.6, 0], l1: [-.6, 2.6, 0], fov: 44 },
  { t0: C.sight, rel: 1, p0: [-6.4, 3.6, 3.6], p1: [-6.6, 3.5, 3.4], l0: [10, -3, -1], l1: [10, -3, -1], fov: 46 },
  { t0: C.sputter, rel: 1, p0: [2.6, 3.4, 6.4], p1: [2.2, 3.5, 6.6], l0: [-1.4, 1.9, 0], l1: [-1.4, 2.1, 0], fov: 44 },
  { t0: C.fall, p0: [46, 10, 22], p1: [52, 3.0, 20], l0: [48, 12, 0], l1: [57, 2.4, 0], fov: 48 },
  { t0: C.auto, p0: [63.5, 2.4, 9.5], p1: [63.0, 2.3, 9.0], l0: [56.4, 2.0, 0], l1: [56.4, 2.0, 0], fov: 46 },
  { t0: C.reveal, p0: [59.7, 2.3, 12.2], p1: [59.85, 2.2, 11.6], l0: [59.85, 1.4, 1.6], l1: [59.85, 1.4, 1.6], fov: 46 },
  { t0: C.munch - .3, p0: [60.5, 1.8, 6.4], p1: [60.6, 1.75, 6.0], l0: [60.7, 1.35, 1.6], l1: [60.7, 1.35, 1.6], fov: 42 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}`;
document.head.appendChild(st);
const big = (s, top = 330, y = false, size = 84) => el('lb' + (y ? ' y' : ''), s, `left:0;right:0;top:${top}px;font-size:${size}px`);
const L = {
  step1: big('STEP 1: A CEILING FAN 🪑', 300, false, 78), zero: el('tag', '<span>LIFT: 0 CM 😐</span>'),
  step2: big('STEP 2: GO BIGGER', 300), heli: big('A HELICOPTER! 🚁', 300, true, 92),
  spin: big('SPINNING! 😵', 300, false, 92),
  blades: el('pt', 'BLADES: THIS WAY ➡', 'background:#2C8C8A'), body: el('pt', '⬅ BODY: THAT WAY', 'background:#E5483B'),
  tailR: el('pt', 'TAIL ROTOR', 'background:#2C8C8A'), push: el('pt', 'PUSHES SIDEWAYS', 'background:#2C8C8A'), straight: big('NO MORE SPINNING ✅', 300, true, 80),
  faster: big('SPIN FASTER?', 300), slow: el('tag', '<span>TOO SLOW 🐌</span>'), heavy: el('pt', 'HUGE + HEAVY', 'background:#5B6575'),
  tilt: big('TILT EVERY BLADE', 300), bite: el('pt', 'MORE BITE = MORE LIFT', 'background:#C9A227'), upgo: big('UP HE GOES! ⬆', 300, true, 88),
  only: big('ONLY UP… ⬆', 300), pizza: el('pt', '🍕 PIZZA', 'background:#E5483B;font-size:52px'),
  back: el('pt', 'BACK: TILT MORE', 'background:#E0882A'), front: el('pt', 'FRONT: TILT LESS', 'background:#2C6FB8'), every: big('EVERY SINGLE SPIN 🔄', 300, false, 78),
  dips: el('pt', 'FRONT DIPS ⬇', 'background:#2C6FB8'), disc: el('pt', 'TILTING DISC', 'background:#8E7CE0'), fwd: big('FORWARD! ➡', 300, true, 92),
  roll: big('ROLLING OVER! 😱', 300, false, 88),
  adv: el('pt', 'INTO THE WIND: MORE LIFT', 'background:#E5483B'), ret: el('pt', 'LESS LIFT', 'background:#5B6575'),
  hingeL: el('pt', 'HINGE', 'background:#C9A227'), level: big('LIFT EVENS OUT ✅', 300, true, 80),
  dead: big('ENGINE: DEAD 💀', 300, false, 92), air: el('pt', 'AIR SPINS THE BLADES 🌀', 'background:#2C8C8A'),
  that: big("THAT'S A HELICOPTER! 🚁", 300, true, 80), walked: el('tag', '<span>LAURA WALKED 🚶‍♀️</span>'),
};
const banners = [[C.fix, "LAURA'S FIX"], [C.flap - .4, 'FLAPPING BLADES'], [C.keeps, 'AUTOROTATION']].map(([t, s]) => [t, el('ban', s)]);
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = (o, p = v3(0, 0, 0)) => o.localToWorld(p.clone());
function pin(d, t, a, b, p, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(p); const hw = d.offsetWidth / 2 + 24; d.style.left = clamp(x + dx, hw, W - hw) + 'px'; d.style.top = clamp(y + dy, 470, 1230) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('yard', 0, { d: C.only }); add('wind', C.only, { d: C.touch - C.only + .5 }); add('yard', C.touch, { d: FULL - C.touch });
  for (const t of [.3, .8, 1.3]) add('tape', t);
  add('fan', C.fanOn, { d: C.rotor - C.fanOn });
  for (const [t] of POOFS) add('poof', t);
  add('clank', C.rotor + .45); add('boing', C.rotor + .1);
  add('rotor', C.spinUp, { d: C.touch + 3.0 - C.spinUp });
  add('engine', C.spinUp - .3, { d: C.dies - C.spinUp + .3 });
  add('tailr', C.tailIn + .7, { d: C.touch + 3.0 - C.tailIn - .7 });
  add('whoosh', C.takeoff); add('wobble', C.spin, { d: C.push + 1.3 - C.spin }); add('clank', C.tailIn + .6);
  add('crank', C.faster, { d: C.heavy - C.faster + .4 }); add('whoosh', C.up + .2);
  add('sputter', C.sputter); add('bang', C.dies); add('musicStop', C.dies - .05, { d: C.fall - C.dies + .2 });
  add('updraft', C.updraft, { d: C.touch - C.updraft }); add('thud', C.touch);
  for (const t of [C.blades, C.body, C.push, C.tooSlow, C.heavy, C.bite, C.pizza, C.back, C.front, C.disc, C.adv, C.more, C.flap, C.updraft]) add('pop', t);
  for (const [t] of banners) add('banner', t);
  for (const t of [C.heli, C.still, C.up, C.go, C.even, C.heliLine]) add('ding', t);
  add('gasp', C.roll); add('sting', C.walked + .2); add('chomp', C.chomp); add('twinkle', C.spin + .4);
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

const _a = v3(0, 0, 0), _b = v3(0, 0, 0), _m = new THREE.Matrix4();
function render(t) {
  S.sky('#7DB8E8', '#CFE7F7', '#E9F4FA'); S.sun.intensity = 1.8; S.hemi.intensity = 1.2; scene.fog.color.set('#DCEEF8'); scene.fog.near = 50; scene.fog.far = 230;
  clouds.forEach((c, i) => c.position.x += 0);
  // helicopter
  const yaw = tab(YAW, t);
  Hh.position.set(tab(XS, t), altAt(t) + (t > C.takeoff + 1 && t < C.fall ? .08 * Math.sin(t * 2.6) : 0), 0);
  Hh.rotation.set(rollAt(t), yaw, noseAt(t));
  const bt = t >= C.tub - .35;
  cab.visible = bt; cab.position.y = 3 * built(t, C.tub); chairLegsLow.forEach(m => m.visible = !bt);
  chair.position.y = bt ? 0 : 0; chair.children.forEach(m => { }); // the chair stands on the floor once the cabin is there
  eng.visible = t >= C.engine - .35; eng.position.y = 3 * built(t, C.engine);
  mast.visible = swLo.visible = t >= C.mast - .35; mast.position.y = 2.3 + 3 * built(t, C.mast); swLo.position.y = 2.55 + .025 * (collAt(t) - 4) + 3 * built(t, C.mast);
  rotor.visible = t >= C.rotor - .1; rotorBody.position.y = 9 * (1 - eo(seg(t, C.rotor - .1, C.rotor + .45)));
  tail.visible = t >= C.tailIn - .1; tail.position.x = -9 * (1 - eo(seg(t, C.tailIn - .1, C.tailIn + .5)));
  // the ceiling fan: spins (uselessly), then is knocked off by the real rotor arriving
  const fo = seg(t, C.rotor + .3, C.rotor + 1.6);
  tiny.visible = fo < 1; tinyRot.rotation.y = 9 * Math.max(0, t - C.fanOn) * ss(seg(t, C.fanOn, C.fanOn + .8));
  tiny.position.set(4 * fo, 4.5 * fo - 3 * fo * fo, 1.5 * fo); tiny.rotation.z = -5 * fo;
  // rotor, swashplate, blades (azimuth φ in the body: 0 over the nose, sin φ < 0 on the right = advancing)
  const ra = tab(ROT, t) - yaw; rotor.rotation.y = ra; swUp.rotation.y = ra; trot.rotation.z = -tab(TROT, t);
  const th0 = collAt(t), Cy = cycAt(t), T = tiltAt(t), F = flapAt(t), D = dissAt(t);
  swLo.rotation.z = deg(-Cy * .9);
  const cone = 1.5 + .2 * th0, RC = new THREE.Color(RED), BC = new THREE.Color(BLADE);
  for (const b of blades) {
    const phi = ra + b.i * TAU / NB, c = Math.cos(phi), s = Math.sin(phi);
    b.flap.rotation.z = deg(cone - T * c - F * s);
    b.pitch.rotation.x = deg(th0 - Cy * c);
    b.bm.color.copy(BC).lerp(RC, clamp(-s * 1.6) * D * ss(seg(t, C.adv, C.adv + .3)));
    b.adv = -s;
  }
  const hglow = ss(seg(t, C.flap - .1, C.flap + .2)) * (1 - ss(seg(t, C.even + .6, C.even + 1)));
  blades.forEach(b => { b.hinge.material = hglow > .5 ? toon(YEL) : toon(STEEL); b.hinge.scale.setScalar(1 + .6 * hglow); });
  Hh.updateMatrixWorld(true); _m.copy(Hh.matrixWorld).invert();
  blades.forEach((b, i) => {
    _a.set(.4 * Math.cos(-i * TAU / 3), .04, .4 * Math.sin(-i * TAU / 3)); swUp.localToWorld(_a); _a.applyMatrix4(_m);
    _b.set(.12, -.03, -.2); b.pitch.localToWorld(_b); _b.applyMatrix4(_m);
    links[i].visible = rotor.visible && t >= C.rotor + .45; if (links[i].visible) rodTo(links[i], _a.clone(), _b.clone());
    // lift arrows at mid-blade
    const mid = v3(2.4, 0, .05); b.pitch.localToWorld(mid); mid.applyMatrix4(_m);
    const on = Math.max(ss(seg(t, C.bite - .2, C.bite + .2)) * (1 - ss(seg(t, C.only - .2, C.only + .2))), ss(seg(t, C.adv - .3, C.adv)) * (1 - ss(seg(t, C.even + .8, C.even + 1.2))));
    const len = (.5 + .5 * (th0 - 4) / 12 + .2) * (1 + .9 * b.adv * D);
    arrows[i].visible = on > .01; arrows[i].position.copy(mid).add(v3(0, .15, 0)); arrows[i].scale.set(on, Math.max(.05, len * 1.6 * on), on);
  });
  // poofs, smoke, wind, updraft
  for (const p of poofs) { const u = seg(t, p.t, p.t + .6); p.g.visible = t >= p.t && u < 1; p.parts.forEach(q => { q.m.position.copy(q.d).multiplyScalar(.2 + 1.1 * eo(u)); q.m.scale.setScalar(Math.sin(Math.PI * Math.min(1, u * 1.3)) * 1.3 + .01); }); }
  for (const s of smoke) { const u = (t - s.t0) / 1.8; s.m.visible = u >= 0 && u < 1 && t < C.touch + 1; if (!s.m.visible) continue;
    s.m.position.set(EXH.x - 2.2 * u, EXH.y + 1.4 * u, -(.4 + s.t0 * 7 % 1) * 1.5 * u); s.m.scale.setScalar((s.big ? 1.6 : .9) * (.3 + Math.sin(Math.PI * Math.min(1, u * 1.6)))); }
  const wo = ss(seg(t, C.fly - .5, C.fly)) * (1 - ss(seg(t, C.dies, C.fall)));
  wind.forEach(w => { const u = (t * .9 + w.ph) % 1; w.m.visible = wo > .02; w.m.position.set(7 - 14 * u, w.y, w.z); w.m.scale.set(wo, 1, wo); });
  const uo = ss(seg(t, C.updraft - .4, C.updraft)) * (1 - ss(seg(t, C.flare + .4, C.touch)));
  updr.forEach(w => { const u = (t * 1.2 + w.ph) % 1; w.m.visible = uo > .02; w.m.position.set(w.x, -.5 + 4.5 * u, w.z); w.m.scale.set(uo, 1, uo); });

  // characters
  animate(M, mTrack, t); animate(La, lTrack, t);
  La.root.visible = Math.abs(La.root.position.x - 300) > 1; boxes.visible = t >= C.reveal - .4;
  scene.updateMatrixWorld(true);
  if (t >= C.munch) { const hp = La.arms.L.hand.getWorldPosition(v3(0, 0, 0)), mp = La.head.getWorldPosition(v3(0, 0, 0)).add(v3(-.3, .02, 0));
    const q = new THREE.Quaternion().setFromUnitVectors(_up, mp.sub(hp).normalize()), pq = La.arms.L.hand.getWorldQuaternion(new THREE.Quaternion());
    slice.quaternion.copy(pq.invert().multiply(q)); }
  slice.visible = t >= C.munch + .1; slice.scale.setScalar(t >= C.chomp ? 1.3 : 1.8);
  { const on = ss(seg(t, C.spin + .3, C.spin + .8)) * (1 - ss(seg(t, C.fix + 1.0, C.fix + 1.5))); stars.visible = on > .01; stars.scale.setScalar(on); stars.rotation.y = t * 5; }
  sweat.forEach(w => { const u = ((t - C.faster) * 1.6 + w.ph) % 1, on = t > C.faster && t < C.heavy + .6; w.m.visible = on;
    if (on) { w.m.position.set(.22 * Math.sin(w.a) * (1 + u), .12 + .25 * u - .5 * u * u, .1 + .12 * Math.cos(w.a) * u); w.m.scale.set(.8 * (1 - u * .5), 1.3 * (1 - u * .5), .8); } });
  scene.updateMatrixWorld(true);
  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const Pc = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek); if (s.rel === 2) { Hh.localToWorld(Pc); Hh.localToWorld(Lk); } else if (s.rel) { Pc.add(Hh.position); Lk.add(Hh.position); }
  camera.fov = s.fov || 40; camera.position.copy(Pc); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Hh.position.x, 0);

  // overlays
  pop(L.step1, t, .3, C.nothing - .1); pop(L.zero, t, C.nothing + .3, C.bigger);
  pop(L.step2, t, C.bigger, C.tub + .8); pop(L.heli, t, C.heli, C.takeoff);
  pop(L.spin, t, C.spin + .2, SEG.B);
  pin(L.blades, t, C.blades, C.fix, wp(Hh, v3(MX + 3.2, HUBY, -1.4)), 0, -40); pin(L.body, t, C.body, C.fix, wp(Hh, v3(.2, 1.0, 0)), 0, 120);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.7, 'translateX(-50%)');
  pin(L.tailR, t, C.tailIn + .5, C.push, wp(Hh, TRP), 0, -90); pin(L.push, t, C.push, C.still, wp(Hh, TRP), 0, -90);
  pop(L.straight, t, C.still, C.climb);
  pop(L.faster, t, C.faster, C.heavy); pop(L.slow, t, C.tooSlow, C.heavy); pin(L.heavy, t, C.heavy, C.steady, wp(Hh, v3(MX + 2.6, HUBY + .1, 2.4)), 0, -60);
  pop(L.tilt, t, C.tilt, C.up); pin(L.bite, t, C.bite, C.up, wp(Hh, v3(MX, HUBY + 1.8, 0)), 0, -40); pop(L.upgo, t, C.up, C.only);
  pop(L.only, t, C.only + .2, C.cyclic - 1); pin(L.pizza, t, C.pizza, C.only + 3.3, wp(roofSign, v3(0, 2.6, 0)), 0, -110);
  pin(L.back, t, C.back, C.disc - .3, wp(Hh, v3(MX - 3.4, HUBY + .6, 0)), 0, -70); pin(L.front, t, C.front, C.disc - .3, wp(Hh, v3(MX + 3.4, HUBY - .5, 0)), 0, -70);
  pop(L.every, t, C.every, C.disc - .3);
  pin(L.dips, t, C.cyclic + 1.6, C.every, wp(Hh, v3(MX + 3.4, HUBY - .7, 0)), 0, 80);
  pin(L.disc, t, C.disc, C.go + .1, wp(Hh, v3(MX, 2.6, .3)), 0, 160); pop(L.fwd, t, C.go, C.roll - .2);
  pop(L.roll, t, C.roll, C.adv - .3);
  pin(L.adv, t, C.adv, C.hinge - .3, wp(Hh, v3(MX, HUBY + .4, 3.4)), 0, -60); pin(L.ret, t, C.more, C.hinge - .3, wp(Hh, v3(MX, HUBY + .4, -3.4)), 0, -60);
  pin(L.hingeL, t, C.flap, C.sight, wp(Hh, v3(MX, HUBY, .3)), 0, -80); pop(L.level, t, C.even, C.sight);
  pop(L.dead, t, C.dies, C.fall);
  pin(L.air, t, C.updraft, C.flare + .3, wp(Hh, v3(MX, .5, 0)), 0, 120);
  pop(L.that, t, C.heliLine, C.reveal); pop(L.walked, t, C.walked, FULL + 1);
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
{ const u = [...new Set(S.parts)]; S.parts.length = 0; S.parts.push(...u); }
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
