// Marlo & Laura · Ep. 17 · The Heater in Your Fridge. Marlo builds a fridge one problem at a time: a box with ice (warm milk and a
// puddle by tomorrow) → a strange liquid that boils even when it's freezing, pumped through pipes in the box (it steals the food's
// heat, until it's all gas) → a compressor squeezes the gas back (that's the hum at night, and now it's hot: a radiator) → coils on
// the back dump the heat into the kitchen and it turns liquid → a tube as thin as pencil lead makes it icy cold: the loop. Then
// frost blocks the cold, so a heater melts it. Leaving the door open heats the kitchen: a fridge never makes cold.
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp, deg } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 40 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(71);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const own = (c, o = {}) => new THREE.MeshToonMaterial({ color: new THREE.Color(c), gradientMap: toon(c).gradientMap, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const sph = (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
const TAU = Math.PI * 2;
const ix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ein = u => u * u * u;
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const built = (t, a) => t < C.reset ? 0 : 1 - eo(seg(t, a - .35, a));   // 1 → 0 while a part drops in
const has = (t, a) => t < C.reset || t >= a - .35;

// ── the kitchen: checker floor, walls (back z -3, left x -5, right x 6), a window, a doorway, a counter, a clock
const floorTex = canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#E9DFCB' : '#CDBFA6'; g.fillRect(i * 32, j * 32, 32, 32); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 5);
mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), own('#FFFFFF', { map: floorTex }), [.5, 0, 2], scene, false);
const WALL = '#F3E3C3';
mesh(B(11, 3.6, .1), WALL, [.5, 1.8, -3.05]); mesh(B(.1, 3.6, 14), WALL, [-5.05, 1.8, 2]); mesh(B(.1, 3.6, 14), WALL, [6.05, 1.8, 2]); mesh(B(11, 3.6, .1), WALL, [.5, 1.8, 9]);
mesh(B(11, .16, .04), '#C9A77A', [.5, .08, -2.98]); mesh(B(.04, .16, 14), '#C9A77A', [-4.98, .08, 2]); mesh(B(.04, .16, 14), '#C9A77A', [5.98, .08, 2]);
// window (day / night / hot day)
mesh(B(1.5, 1.3, .06), '#FFFFFF', [-2.2, 1.8, -2.98]);
const paneM = basic('#9ED4F5'); mesh(B(1.3, 1.1, .02), paneM, [-2.2, 1.8, -2.94], scene, false);
mesh(B(.05, 1.1, .04), '#FFFFFF', [-2.2, 1.8, -2.92]); mesh(B(1.3, .05, .04), '#FFFFFF', [-2.2, 1.8, -2.92]);
const moon = mesh(new THREE.CircleGeometry(.13, 24), basic('#F6F1DA'), [-1.85, 2.08, -2.925], scene, false);
const sunD = mesh(new THREE.CircleGeometry(.17, 24), basic('#FFD23F'), [-2.5, 2.05, -2.925], scene, false);
// doorway on the right of the back wall
mesh(B(1.1, 2.25, .08), '#9A6B45', [2.9, 1.12, -2.98]); mesh(B(.92, 2.12, .04), basic('#4A3A30'), [2.9, 1.06, -2.93], scene, false);
// counter on the left wall
mesh(B(.75, .9, 3.6), '#7FA7A3', [-4.6, .45, -1.0]); mesh(B(.8, .06, 3.65), '#E6DCC8', [-4.6, .93, -1.0]);
mesh(B(.45, .75, 3.4), '#7FA7A3', [-4.8, 2.3, -1.0]);
for (const z of [-2.2, -1.0, .2]) mesh(B(.02, .6, 1.0), '#6E9590', [-4.22, .45, z]);
mesh(cyl(.09, .28, 14), '#E5483B', [-4.55, 1.1, .3]); mesh(cyl(.13, .2, 16), '#F4F1EA', [-4.55, 1.06, -.4]);
// clock
const clock = new THREE.Group(); clock.position.set(1.25, 2.55, -2.97); scene.add(clock);
mesh(cyl(.24, .05, 28).rotateX(Math.PI / 2), '#FFFFFF', [0, 0, 0], clock); mesh(new THREE.TorusGeometry(.24, .025, 8, 28), '#E5483B', [0, 0, .01], clock);
const hHand = new THREE.Group(), mHand = new THREE.Group(); clock.add(hHand, mHand); hHand.position.z = mHand.position.z = .035;
mesh(B(.02, .12, .01), '#221B18', [0, .05, 0], hHand, false); mesh(B(.014, .18, .01), '#221B18', [0, .08, 0], mHand, false);

// ── the fridge (front +z; the +x side is glass so we can see inside). Body x -.65..65, y .05..2.15, z -.5..5
const FR = new THREE.Group(); scene.add(FR);
const WHITE = '#F7F7F4', LINER = '#E6F1F4', DARK = '#3A3F4A', COPPER = '#C9773D';
const shell = new THREE.Group(); FR.add(shell);
mesh(B(1.3, 2.1, .06), WHITE, [0, 1.1, -.47], shell); mesh(B(.06, 2.1, 1.0), WHITE, [-.62, 1.1, 0], shell);
mesh(B(1.3, .06, 1.0), WHITE, [0, 2.12, 0], shell); mesh(B(1.3, .1, 1.0), WHITE, [0, .1, 0], shell);
mesh(B(1.18, 1.96, .01), LINER, [0, 1.1, -.435], shell, false);
for (const [x, z] of [[-.55, -.4], [.55, -.4], [-.55, .4], [.55, .4]]) mesh(cyl(.04, .05, 10), DARK, [x, .025, z], shell);
const glassM = own('#DDF3FA', { transparent: true, opacity: .14, depthWrite: false });
mesh(B(.02, 2.0, .96), glassM, [.64, 1.1, 0], shell, false);
for (const [p, s] of [[[.64, 2.13, 0], [.05, .05, 1.0]], [[.64, .07, 0], [.05, .05, 1.0]], [[.64, 1.1, .48], [.05, 2.1, .05]], [[.64, 1.1, -.48], [.05, 2.1, .05]]]) mesh(B(...s), WHITE, p, shell);
// door (hinged on the -x edge)
const doorH = new THREE.Group(); doorH.position.set(-.65, 0, .5); shell.add(doorH);
mesh(B(1.3, 2.1, .08), WHITE, [.65, 1.1, .04], doorH); mesh(B(.05, .5, .06), '#B9C1C9', [1.18, 1.35, .1], doorH);
mesh(B(1.0, .06, .02), '#E8E3D8', [.65, 1.55, .085], doorH, false);
const inLight = new THREE.PointLight(0xfff4dd, 0, 3, 1.5); inLight.position.set(0, 1.3, .2); shell.add(inLight);
// shelves and food
const food = new THREE.Group(); shell.add(food);
for (const y of [.62, 1.17]) mesh(B(1.16, .03, .84), own('#F2FAFC', { transparent: true, opacity: .8 }), [0, y, 0], food);
function carton(parent, eyes) {
  const g = new THREE.Group(); parent.add(g);
  mesh(B(.15, .2, .15), '#FFFFFF', [0, .1, 0], g); mesh(B(.152, .06, .152), '#3E7CC7', [0, .06, 0], g);
  for (const s of [-1, 1]) { const r = mesh(B(.11, .015, .155), '#FFFFFF', [s * .037, .225, 0], g); r.rotation.z = -s * .75; }
  mesh(B(.02, .04, .15), '#FFFFFF', [0, .25, 0], g);
  const e = [];
  if (eyes) for (const x of [-.035, .035]) { const w = mesh(sph(.022, 12, 10), '#FFFFFF', [x, .15, .076], g); const p = mesh(sph(.011, 8, 6), '#221B18', [x, .15, .094], g, false); const lid = mesh(sph(.024, 12, 10), '#E8E3D8', [x, .15, .077], g); e.push({ w, p, lid, x }); }
  return { g, e };
}
const milk = carton(food, true); milk.g.position.set(.18, .635, .05);
mesh(sph(.08, 16, 12), '#E5483B', [-.28, .715, .1], food); mesh(cyl(.008, .05, 6), '#6B4A2E', [-.28, .8, .1], food);
const cheese = mesh(new THREE.CylinderGeometry(.13, .13, .09, 3, 1, false, 0, 1.2), '#F2C230', [-.25, .2, .05], food);
mesh(cyl(.13, .14, 22), '#F4C6D8', [.22, .22, .02], food); mesh(cyl(.135, .03, 22), '#E86A9A', [.22, .3, .02], food); mesh(sph(.03, 10, 8), '#E5483B', [.22, .33, .02], food);
const ice = mesh(B(.9, .42, .62), own('#BFEAF8', { transparent: true, opacity: .8 }), [0, .37, .02], shell, false); S.outline(ice);

// ── the loop of pipes (path points, fridge-local)
const EVAP = [[.5, 1.95, -.42], [-.5, 1.95, -.42], [-.5, 1.8, -.42], [.5, 1.8, -.42], [.5, 1.65, -.42], [-.5, 1.65, -.42]];
const SUCT = [[-.38, 1.62, -.56], [-.38, .5, -.56], [-.14, .34, -.72]];
const COMP = [[0, .3, -.8], [0, .56, -.8]];
const DIS = [[-.72, .56, -.72], [-.72, 1.9, -.68], [-.55, 1.9, -.64]];
const CONDP = [[.55, 1.9, -.64], [.55, 1.65, -.64], [-.55, 1.65, -.64], [-.55, 1.4, -.64], [.55, 1.4, -.64], [.55, 1.15, -.64], [-.55, 1.15, -.64], [-.55, .9, -.64], [.55, .9, -.64]];
const CAP = [[.72, .9, -.6]]; for (let k = 0; k <= 96; k++) { const a = k / 96 * 6 * TAU; CAP.push([.72 + .05 * Math.cos(a), .95 + .8 * k / 96, -.6 + .05 * Math.sin(a)]); }
CAP.push([.6, 1.95, -.6], [.5, 1.95, -.5]);
const SECS = [['evap', EVAP], ['suct', SUCT], ['comp', COMP], ['dis', DIS], ['cond', CONDP], ['cap', CAP]];
const PTS = [], SEC = {}; let Ls = 0;
for (const [name, arr] of SECS) { const a = Ls; for (const p of arr) { const v = v3(...p); if (PTS.length) Ls += v.distanceTo(PTS[PTS.length - 1]); PTS.push(v); } SEC[name] = [a, Ls]; }
Ls += PTS[0].distanceTo(PTS[PTS.length - 1]); const LTOT = Ls;
const CUM = [0]; for (let i = 1; i < PTS.length; i++) CUM.push(CUM[i - 1] + PTS[i].distanceTo(PTS[i - 1]));
function pathAt(s) { s = ((s % LTOT) + LTOT) % LTOT; let i = 0; while (i < CUM.length - 1 && CUM[i + 1] <= s) i++; const a = PTS[i], b = PTS[(i + 1) % PTS.length], d = (i + 1 < CUM.length ? CUM[i + 1] : LTOT) - CUM[i]; return a.clone().lerp(b, d ? (s - CUM[i]) / d : 0); }
function tubeOf(pts, r, mat, parent, line = true) { const cp = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) cp.add(new THREE.LineCurve3(v3(...pts[i - 1]), v3(...pts[i]))); return mesh(new THREE.TubeGeometry(cp, pts.length * 14, r, 8, false), mat, [0, 0, 0], parent, line); }
const evapG = new THREE.Group(); FR.add(evapG); tubeOf(EVAP, .026, '#B9C4CC', evapG);
for (const x of [-.5, .5]) mesh(B(.03, .36, .06), '#9AA6AE', [x * 1.02, 1.8, -.43], evapG);
const compG = new THREE.Group(); FR.add(compG);
const compBody = mesh(sph(.24, 24, 16).scale(1, 1.1, 1), '#2A2E36', [0, .3, -.8], compG); mesh(B(.6, .05, .5), DARK, [0, .04, -.8], compG);
tubeOf([EVAP[5], ...SUCT, COMP[0]], .024, COPPER, compG);
const disM = own(COPPER, { emissive: new THREE.Color('#FF3A1A'), emissiveIntensity: 0 });
tubeOf([COMP[1], ...DIS], .024, disM, compG);
const condG = new THREE.Group(); FR.add(condG); const condM = own('#2F333B', { emissive: new THREE.Color('#FF4A1A'), emissiveIntensity: 0 });
tubeOf(CONDP, .022, condM, condG); for (let k = 0; k < 9; k++) mesh(cyl(.006, 1.1, 6), '#2F333B', [-.5 + k * .125, 1.4, -.66], condG);
for (const x of [-.6, .6]) mesh(B(.04, 1.2, .16), '#2F333B', [x, 1.4, -.57], condG);
const capG = new THREE.Group(); FR.add(capG); tubeOf([CONDP[CONDP.length - 1], ...CAP, EVAP[0]], .008, COPPER, capG, false);
// frost on the evaporator, and the defrost heater under it
const frostM = [.055, .085, .12].map(() => own('#F4FBFF', { transparent: true, opacity: 0, depthWrite: false }));
const frostT = [.055, .085, .12].map((r, i) => tubeOf(EVAP, r, frostM[i], evapG, false));
const frostB = []; for (let k = 0; k < 34; k++) { const p = pathAt(rnd() * SEC.evap[1]); frostB.push(mesh(sph(.05, 10, 8), own('#FFFFFF'), [p.x, p.y + (rnd() - .5) * .06, p.z + .04 + rnd() * .05], evapG, false)); }
const heaterM = own('#7A3428', { emissive: new THREE.Color('#FF4A1A'), emissiveIntensity: 0 });
const heaterG = new THREE.Group(); FR.add(heaterG); mesh(cyl(.022, 1.02, 12).rotateZ(Math.PI / 2), heaterM, [0, 1.55, -.38], heaterG);
for (const x of [-.52, .52]) mesh(B(.04, .06, .06), DARK, [x, 1.55, -.4], heaterG);
const heatL = new THREE.PointLight(0xff6a3a, 0, 1.6, 1.5); heatL.position.set(0, 1.5, -.2); FR.add(heatL);
const drips = []; for (let k = 0; k < 7; k++) drips.push({ m: mesh(sph(.018, 8, 6).scale(1, 1.5, 1), own('#6EC3F0'), [0, 0, 0], FR, false), x: -.45 + .15 * k, ph: k * .37 });

// refrigerant dots moving round the loop
const NDOT = 140;
const dots = []; for (let k = 0; k < NDOT; k++) { const m = mesh(sph(.03, 8, 6), basic('#3FA9F5'), [0, 0, 0], FR, false); dots.push(m); }
const cBlue = new THREE.Color('#2F9BF0'), cPale = new THREE.Color('#DCEEF8'), cGas = new THREE.Color('#C3D2DE'), cRed = new THREE.Color('#F0503A'), cOr = new THREE.Color('#F2A33A'), cTmp = new THREE.Color();
function dotStyle(s, m) {
  const [e0, e1] = SEC.evap, [, s1] = SEC.suct, [, c1] = SEC.comp, [, d1] = SEC.dis, [, k1] = SEC.cond;
  if (s < e1) { const u = s / e1; m.material.color.copy(cBlue).lerp(cPale, ss(clamp(u * 1.3))); return .8 + .6 * u; }
  if (s < s1) { m.material.color.copy(cGas); return 1.4; }
  if (s < d1) { m.material.color.copy(cRed); return s < c1 ? 1.0 : 1.3; }
  if (s < k1) { const u = (s - d1) / (k1 - d1); m.material.color.copy(cRed).lerp(cOr, ss(u)); return 1.3 - .4 * u; }
  m.material.color.copy(cOr).lerp(cBlue, ss(clamp((s - k1) / (LTOT - k1) * 1.2 - .1))); return .5;
}
// heat blobs
const heatM = basic('#FF6A2E'), haloM = basic('#FFB070', { transparent: true, opacity: .35, depthWrite: false });
const blobs = []; for (let k = 0; k < 56; k++) { const g = new THREE.Group(); scene.add(g); mesh(sph(.04, 10, 8), heatM, [0, 0, 0], g, false); mesh(sph(.075, 10, 8), haloM, [0, 0, 0], g, false); blobs.push(g); }
const FOODP = [v3(.18, .8, .05), v3(-.28, .72, .1), v3(.22, .28, .05), v3(-.25, .22, .05)];

// ── props
const bottle = new THREE.Group(); scene.add(bottle);
mesh(cyl(.07, .22, 18), own('#D6EEF7', { transparent: true, opacity: .45, depthWrite: false }), [0, .11, 0], bottle, false);
mesh(cyl(.065, .15, 18), own('#3FA9F5'), [0, .08, 0], bottle, false); mesh(cyl(.03, .07, 12), own('#D6EEF7', { transparent: true, opacity: .5 }), [0, .25, 0], bottle, false);
mesh(cyl(.034, .03, 12), '#E5483B', [0, .3, 0], bottle); mesh(cyl(.072, .06, 18), '#FFD23F', [0, .12, 0], bottle, false);
const bBub = []; for (let k = 0; k < 6; k++) bBub.push(mesh(sph(.012, 8, 6), basic('#FFFFFF'), [0, 0, 0], bottle, false));
const handMilk = carton(scene, false);
const stick = new THREE.Group(); M_hand_later();
function M_hand_later() {}
const puddleM = own('#8FD3F5', { transparent: true, opacity: .75, depthWrite: false });
const puddle = mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), puddleM, [.35, .012, 1.3], scene, false);
const duck = new THREE.Group(); scene.add(duck);
mesh(sph(.09, 14, 10).scale(1.3, .8, 1), '#FFD23F', [0, .05, 0], duck); mesh(sph(.06, 12, 10), '#FFD23F', [.07, .14, 0], duck);
mesh(new THREE.ConeGeometry(.025, .06, 8).rotateZ(-Math.PI / 2), '#F2A33A', [.14, .13, 0], duck); for (const z of [-.025, .025]) mesh(sph(.01, 6, 6), '#221B18', [.11, .16, z], duck, false);
// penguin (moves into the top shelf)
const peng = new THREE.Group(); FR.add(peng); peng.position.set(-.22, 1.19, .04); peng.scale.setScalar(.85);
const PB = '#22262E';
mesh(sph(.13, 18, 14).scale(1, 1.35, .95), PB, [0, .17, 0], peng); mesh(sph(.1, 16, 12).scale(.9, 1.2, .6), '#FFFFFF', [0, .15, .07], peng);
const pHead = new THREE.Group(); pHead.position.set(0, .36, 0); peng.add(pHead);
mesh(sph(.1, 18, 14), PB, [0, 0, 0], pHead); for (const x of [-.04, .04]) { mesh(sph(.025, 10, 8), '#FFFFFF', [x, .02, .085], pHead); mesh(sph(.012, 8, 6), '#221B18', [x, .02, .105], pHead, false); }
mesh(new THREE.ConeGeometry(.025, .07, 10).rotateX(Math.PI / 2), '#F2A33A', [0, -.015, .12], pHead);
mesh(new THREE.TorusGeometry(.085, .022, 8, 20).rotateX(Math.PI / 2), '#E5483B', [0, .28, 0], peng);
for (const x of [-.05, .05]) mesh(B(.06, .02, .08), '#F2A33A', [x, .01, .04], peng);
const flip = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .125, .26, 0); peng.add(g); mesh(B(.03, .16, .07), PB, [0, -.08, 0], g); return g; });
// burst sparkle at the tube's exit
const spark = []; for (let k = 0; k < 14; k++) { const a = k * TAU / 14; spark.push({ m: mesh(sph(.025, 6, 5), basic(k % 2 ? '#BFEFFF' : '#FFFFFF'), [0, 0, 0], FR, false), d: v3(Math.cos(a) * .6, Math.sin(a) * .8, .3 + .3 * Math.sin(k * 1.7)) }); }

// poofs (world)
const puffM = toon('#FFFFFF');
const POOFS = [[C.reset, v3(0, 1.1, .2), 3.2], [C.box, v3(0, 1.0, .4), 2.4], [C.ice, v3(0, .45, .2), .6], [C.food, v3(0, .9, .3), 1.4], [C.forget, v3(.2, .3, .9), 1.8],
  [C.pipes, v3(0, 1.8, -.3), 1.1], [C.comp, v3(0, .35, -.85), 1.2], [C.coils, v3(0, 1.4, -.75), 1.9], [C.tube, v3(.72, 1.35, -.6), .9], [C.heater, v3(0, 1.56, -.3), .8]];
const poofs = POOFS.map(([t, p, s]) => { const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(s); scene.add(g); const parts = [];
  for (let k = 0; k < 7; k++) { const a = k * TAU / 7; parts.push({ m: mesh(sph(.2, 12, 8), puffM, [0, 0, 0], g), d: v3(Math.cos(a), .4 + .3 * Math.sin(k * 2), Math.sin(a)) }); }
  return { t, g, parts }; });

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
S.outline(M.root); S.outline(La.root); scene.add(M.root, La.root);
const hand = M.arms.R.hand;
stick.position.set(0, -.02, .02); hand.add(stick);
mesh(cyl(.008, .55, 6), '#8E5F36', [0, -.27, 0], stick); const mallowM = own('#FFFFFF'); mesh(cyl(.035, .06, 14), mallowM, [0, -.55, 0], stick);
const pencil = new THREE.Group(); pencil.position.set(0, -.02, .02); hand.add(pencil);
mesh(cyl(.028, .42, 6), '#FFD23F', [0, -.2, 0], pencil); mesh(new THREE.ConeGeometry(.028, .07, 6).rotateX(Math.PI), '#E8C48A', [0, -.445, 0], pencil); mesh(new THREE.ConeGeometry(.009, .025, 6).rotateX(Math.PI), '#3A3A40', [0, -.475, 0], pencil, false);
mesh(cyl(.03, .05, 10), '#F4A6B8', [0, .02, 0], pencil);
const mask = new THREE.Group(); La.head.add(mask);
mesh(new THREE.TorusGeometry(.27, .02, 8, 30).rotateX(Math.PI / 2), '#2C3E73', [0, .11, 0], mask);
for (const x of [-.09, .09]) mesh(sph(.06, 12, 8).scale(1.2, .7, .5), '#F4A6B8', [x, .16, .24], mask);
const sweat = []; for (let k = 0; k < 4; k++) { const m = mesh(sph(.035, 10, 8), '#6EC3F0', [0, 0, 0], M.head); m.scale.set(.8, 1.3, .8); sweat.push({ m, a: (k % 2 ? 1 : -1) * (.7 + .25 * k), ph: k * .27 }); }
const drink = (dt, P) => { P.armFwdR = 1.25; P.elbowR = 2.1; P.headPitch = -.15; };
const squeezeF = (dt, P) => { const k = .15 * Math.sin(dt * 10); P.armOutL = P.armOutR = .25 - k; P.elbowL = P.elbowR = 1.5; P.armFwdL = P.armFwdR = .9; };
const fanF = (dt, P) => { P.armFwdR = 1.2 + .35 * Math.sin(dt * 14); P.elbowR = 2.1; P.armOutR = .5; P.headPitch = -.1; };
const wide = (dt, P) => { P.armOutL = P.armOutR = 1.25; P.armFwdL = P.armFwdR = .35; P.elbowL = P.elbowR = .2; P.headPitch = -.12; };
const mTrack = track([
  { t: 0, x: 1.15, z: 1.25, face: 215, pose: 'idle', expr: 'curious', look: [0, .1] },
  { t: C.open - .1, x: 1.05, z: 1.15, face: 215, pose: 'point', expr: 'curious' },
  { t: C.heat, pose: 'panic', expr: 'shocked', look: [0, .1] },
  { t: C.stop - .2, face: 200, pose: 'shrug', expr: 'worried' },
  { t: C.reset - .2, face: 215, pose: 'hammer', expr: 'grin' },
  { t: C.box - .3, x: -1.15, z: 1.3, face: 135, pose: 'point', expr: 'grin' },
  { t: 8.1, x: .15, z: 1.2, face: 180, pose: 'pour', expr: 'happy' },
  { t: C.done, face: 200, pose: 'thumbsUp', expr: 'grin', look: [.2, .1] },
  { t: C.food + .3, pose: 'idle', expr: 'happy' },
  { t: C.nextDay, x: -1.2, z: 1.25, face: 20, pose: 'idle', expr: 'curious' },
  { t: C.milk - .3, pose: 'hold', expr: 'neutral', fn: drink },
  { t: C.milk + .45, pose: 'hold', expr: 'annoyed', fn: drink },
  { t: C.puddle, pose: 'idle', expr: 'shocked', look: [-.3, -.5] },
  { t: C.duck, face: 40, pose: 'idle', expr: 'worried', look: [-.2, -.4] },
  { t: C.forget, face: 20, pose: 'shrug', expr: 'smug' },
  { t: C.bottle - .2, pose: 'hold', expr: 'grin', look: [0, -.3] },
  { t: C.freezing, pose: 'hold', expr: 'curious', look: [0, -.3] },
  { t: C.pipes - .4, face: 150, pose: 'point', expr: 'grin' },
  { t: C.steal, pose: 'idle', expr: 'happy', face: 150 },
  { t: C.genius, face: 30, pose: 'thumbsUp', expr: 'grin' },
  { t: C.minute, pose: 'thumbsUp', expr: 'smug' },
  { t: C.gas, face: 150, pose: 'idle', expr: 'worried' },
  { t: C.cant, face: 30, pose: 'shrug', expr: 'annoyed' },
  { t: C.squeeze + .4, x: -1.55, z: -.55, face: 100, pose: 'hold', expr: 'grin', fn: squeezeF },
  { t: C.comp, pose: 'thumbsUp', expr: 'grin' },
  { t: C.hum, pose: 'idle', expr: 'happy', face: 100 },
  { t: C.hot, face: 100, pose: 'panic', expr: 'shocked' },
  { t: C.radiator, face: 110, pose: 'shrug', expr: 'annoyed' },
  { t: C.smores - .5, x: -1.4, z: -.95, face: 62, pose: 'point', expr: 'curious' },
  { t: SEG.D - .2, pose: 'point', expr: 'curious' },
  { t: C.outside, x: -1.7, z: -1.2, face: 72, pose: 'point', expr: 'grin' },
  { t: C.dump + .6, pose: 'panic', expr: 'shocked' },
  { t: C.liquid, pose: 'thumbsUp', expr: 'happy' },
  { t: C.warm - .2, x: 1.55, z: -.45, face: 260, pose: 'idle', expr: 'curious' },
  { t: C.tube, pose: 'point', expr: 'grin' },
  { t: C.pencil - .1, face: 262, pose: 'point', expr: 'smug' },
  { t: C.burst, pose: 'panic', expr: 'shocked' },
  { t: C.icy, pose: 'thumbsUp', expr: 'happy' },
  { t: C.did - .2, x: -1.2, z: 1.25, face: 30, pose: 'thumbsUp', expr: 'grin' },
  { t: C.frost, face: 150, pose: 'idle', expr: 'curious' },
  { t: C.blocks, pose: 'shrug', expr: 'worried' },
  { t: C.peng, pose: 'idle', expr: 'curious' },
  { t: C.heater, pose: 'point', expr: 'grin' },
  { t: C.off, face: 30, pose: 'thumbsUp', expr: 'happy' },
  { t: C.notice, pose: 'idle', expr: 'smug' },
  { t: C.hotday, x: .95, z: 1.4, face: 20, pose: 'idle', expr: 'worried', fn: fanF },
  { t: C.dopen - .3, x: .95, z: 1.1, face: 200, pose: 'point', expr: 'grin' },
  { t: C.dopen + .6, x: .1, z: 1.55, face: 180, pose: 'idle', expr: 'happy', fn: wide },
  { t: C.nope, pose: 'idle', expr: 'annoyed' },
  { t: C.hotter, pose: 'shrug', expr: 'worried' },
  { t: C.hit, pose: 'idle', expr: 'worried', look: [0, .2] },
  { t: C.ask - .3, x: 1.1, z: 1.8, face: 200, pose: 'idle', expr: 'curious', look: [-.3, -.1] },
  { t: C.palm, face: 20, pose: 'thumbsUp', expr: 'happy' },
]);
const lTrack = track([
  { t: 0, x: -2.2, z: .5, face: 70, pose: 'handsHips', expr: 'smug', look: [.3, 0] },
  { t: C.heat, pose: 'crossed', expr: 'smug' },
  { t: C.box, x: -2.2, z: .5, face: 70, pose: 'clipboard', expr: 'neutral' },
  { t: C.done, pose: 'clipboard', expr: 'smug' },
  { t: C.puddle, pose: 'idle', expr: 'worried', look: [0, -.4] },
  { jump: 1, t: C.forget + .3, x: 300, z: 0, pose: 'idle' },
  { jump: 1, t: C.dclose - 1.6, x: -2.7, z: 2.2, face: 95, pose: 'idle', expr: 'neutral' },
  { t: C.dclose - .3, x: -1.15, z: 2.05, face: 118, pose: 'idle', expr: 'neutral' },
  { t: C.dclose, pose: 'pour', expr: 'neutral' },
  { t: C.palm, face: 30, pose: 'clipboard', expr: 'smug' },
]);

// ── shots (world)
const SH = [
  { t0: 0, p0: [2.8, 1.9, 4.8], p1: [2.5, 1.85, 4.3], l0: [-.1, 1.2, .2], l1: [-.1, 1.25, .2], fov: 46 },
  { t0: C.heat - .1, p0: [.9, 1.65, 2.1], p1: [.75, 1.6, 1.7], l0: [0, 1.5, -.3], l1: [0, 1.55, -.35], fov: 40 },
  { t0: C.stop - .3, p0: [2.9, 2.0, 5.2], p1: [3.1, 2.0, 5.6], l0: [0, 1.1, .3], l1: [0, 1.1, .3], fov: 46 },
  { t0: C.box - .6, p0: [3.4, 2.0, 5.4], p1: [3.1, 1.9, 5.0], l0: [0, 1.0, .3], l1: [0, 1.0, .3], fov: 44 },
  { t0: C.ice - .5, p0: [1.6, 2.7, 2.8], p1: [1.5, 2.6, 2.6], l0: [0, .5, .1], l1: [0, .5, .1], fov: 44 },
  { t0: C.done, p0: [3.0, 1.8, 4.6], p1: [2.8, 1.75, 4.3], l0: [.3, 1.0, .4], l1: [.3, 1.0, .4], fov: 44 },
  { t0: C.nextDay, p0: [2.6, 1.7, 4.4], p1: [2.4, 1.6, 4.1], l0: [-.7, 1.2, -.8], l1: [-.4, 1.0, -.4], fov: 48 },
  { t0: C.milk - .2, p0: [-.15, 1.6, 3.5], p1: [-.2, 1.55, 3.3], l0: [-1.15, 1.25, 1.25], l1: [-1.15, 1.25, 1.25], fov: 40 },
  { t0: C.puddle - .2, p0: [2.6, 1.5, 4.3], p1: [2.5, 1.4, 4.1], l0: [.4, .4, 1.2], l1: [.3, .45, 1.3], fov: 46 },
  { t0: C.forget - .3, p0: [.9, 1.7, 4.2], p1: [.7, 1.6, 3.9], l0: [-.8, 1.1, .8], l1: [-.9, 1.1, .9], fov: 44 },
  { t0: C.bottle, p0: [-.5, 1.4, 3.3], p1: [-.55, 1.35, 3.15], l0: [-1.15, 1.0, 1.15], l1: [-1.1, 1.05, 1.1], fov: 40 },
  { t0: C.pipes - .3, p0: [2.9, 1.9, 1.1], p1: [2.6, 1.85, .9], l0: [0, 1.55, -.2], l1: [0, 1.55, -.2], fov: 42 },
  { t0: C.steal - .2, p0: [2.5, 1.45, .9], p1: [2.3, 1.45, .8], l0: [0, 1.2, -.1], l1: [0, 1.25, -.1], fov: 44 },
  { t0: C.genius, p0: [2.4, 1.8, 4.2], p1: [2.2, 1.75, 4.0], l0: [-.5, 1.15, .6], l1: [-.5, 1.15, .6], fov: 48 },
  { t0: C.gas - .2, p0: [2.1, 1.95, .55], p1: [1.95, 1.9, .45], l0: [0, 1.78, -.4], l1: [0, 1.78, -.4], fov: 42 },
  { t0: C.cant, p0: [2.4, 1.8, 4.2], p1: [2.3, 1.8, 4.1], l0: [-.5, 1.2, .6], l1: [-.5, 1.2, .6], fov: 48 },
  { t0: C.squeeze - .2, p0: [-3.6, 1.7, .9], p1: [-3.4, 1.65, .8], l0: [-.8, .85, -.7], l1: [-.8, .8, -.7], fov: 48 },
  { t0: C.hum, p0: [-1.6, 1.9, 4.0], p1: [-1.4, 1.85, 3.7], l0: [1.0, 1.2, -1.4], l1: [1.0, 1.2, -1.4], fov: 48 },
  { t0: C.hot - .2, p0: [-2.3, 1.5, -2.1], p1: [-2.1, 1.45, -2.0], l0: [-.6, 1.0, -.7], l1: [-.6, 1.05, -.7], fov: 44 },
  { t0: C.smores - .5, p0: [-3.3, 1.45, 1.2], p1: [-3.1, 1.4, 1.1], l0: [-.9, .75, -.8], l1: [-.9, .75, -.8], fov: 42 },
  { t0: C.outside - .6, p0: [-1.6, 1.8, -2.6], p1: [-1.3, 1.7, -2.6], l0: [0, 1.3, -.6], l1: [0, 1.3, -.6], fov: 50 },
  { t0: C.dump, p0: [-2.9, 2.1, -2.6], p1: [-3.1, 2.2, -2.6], l0: [0, 1.2, -1.2], l1: [0, 1.2, -1.2], fov: 52 },
  { t0: C.warm - .3, p0: [2.5, 1.6, -2.4], p1: [2.3, 1.55, -2.3], l0: [.7, 1.2, -.7], l1: [.7, 1.2, -.7], fov: 46 },
  { t0: C.pencil - .4, p0: [1.75, 1.45, -1.55], p1: [1.65, 1.42, -1.45], l0: [.9, 1.3, -.75], l1: [.9, 1.3, -.75], fov: 40 },
  { t0: C.burst - .2, p0: [1.9, 1.95, .35], p1: [1.8, 1.92, .3], l0: [.35, 1.85, -.4], l1: [.35, 1.85, -.4], fov: 42 },
  { t0: C.loop - .2, p0: [3.6, 3.0, -2.2], p1: [3.9, 3.1, -1.6], l0: [0, 1.1, -.2], l1: [0, 1.1, -.2], fov: 54 },
  { t0: C.did - .1, p0: [2.4, 1.8, 4.2], p1: [2.2, 1.75, 4.0], l0: [-.5, 1.15, .6], l1: [-.5, 1.15, .6], fov: 48 },
  { t0: C.frost - .2, p0: [2.2, 1.85, .6], p1: [2.0, 1.82, .5], l0: [0, 1.7, -.3], l1: [0, 1.7, -.3], fov: 42 },
  { t0: C.peng - .2, p0: [2.0, 1.5, .85], p1: [1.9, 1.48, .8], l0: [-.1, 1.38, -.05], l1: [-.1, 1.38, -.05], fov: 40 },
  { t0: C.heater - .3, p0: [2.3, 1.75, .9], p1: [2.1, 1.7, .8], l0: [0, 1.55, -.25], l1: [0, 1.55, -.25], fov: 42 },
  { t0: C.notice - .2, p0: [1.6, 1.0, .6], p1: [1.5, .98, .55], l0: [.15, .85, .05], l1: [.15, .85, .05], fov: 40 },
  { t0: C.hotday, p0: [2.4, 1.7, 4.6], p1: [2.2, 1.65, 4.3], l0: [.1, 1.15, .6], l1: [.1, 1.15, .6], fov: 46 },
  { t0: C.dopen + .6, p0: [-.25, 1.5, .3], p1: [-.2, 1.48, .25], l0: [.1, 1.35, 1.6], l1: [.1, 1.35, 1.6], fov: 52 },
  { t0: C.never - .2, p0: [4.0, 2.2, 1.8], p1: [4.2, 2.3, 1.9], l0: [0, 1.45, .6], l1: [0, 1.45, .6], fov: 52 },
  { t0: C.dclose - .6, p0: [1.6, 1.8, 5.6], p1: [1.4, 1.75, 5.2], l0: [-.3, 1.1, .9], l1: [-.3, 1.1, .9], fov: 48 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C6FB8;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}
.lg{position:absolute;left:50px;right:50px;top:1560px;background:rgba(255,255,255,.93);border:6px solid #221B18;border-radius:24px;padding:12px 14px 8px;font:400 38px/1.5 "Lilita";color:#221B18;text-align:center}.lg i{display:inline-block;width:30px;height:30px;border-radius:50%;margin:0 8px 0 16px;vertical-align:-3px;border:3px solid #221B18}
.th{position:absolute;right:60px;top:560px;font:400 60px/1 "Lilita";color:#fff;background:#E5483B;border:8px solid #221B18;border-radius:24px;padding:16px 26px 12px}`;
document.head.appendChild(st);
const big = (s, top = 300, y = false, size = 84) => el('lb' + (y ? ' y' : ''), s, `left:0;right:0;top:${top}px;font-size:${size}px`);
const L = {
  heater: el('pt', 'A HEATER?! 🔥', 'background:#E5483B'), without: big('…WITHOUT IT? 🤔', 300, false, 84), build: big("LET'S BUILD ONE 🔨", 300, true, 84),
  step1: big('STEP 1: A BOX 📦', 300, false, 84), ice: el('pt', '+ ICE 🧊', 'background:#2C6FB8'), done: big('DONE! ✅', 300, true, 100),
  next: el('tag', '<span>NEXT DAY ☀️</span>'), warm: el('pt', 'MILK: 4 → 15 °C', 'background:#E0882A'), pud: el('pt', 'ICE MELTED: HEAT GOT IN', 'background:#2C6FB8'), duck: el('tag', '<span>ICE ONLY WORKS UNTIL IT MELTS</span>'),
  boilsAt: el('pt', 'BOILS AT −26 °C (R-134a)', 'background:#2C6FB8'), pipes: el('pt', 'EVAPORATOR PIPES', 'background:#5B6575'), boil: el('pt', 'LOW PRESSURE: BOILS AT ≈ −20 °C', 'background:#2C6FB8'),
  thief: big('BOILING SOAKS UP HEAT', 300, true, 80), genius: big('IT WORKS ✅', 300, true, 96), minute: big('…UNTIL THE LIQUID RUNS OUT', 300, false, 70),
  gas: el('pt', 'ALL VAPOUR 💨', 'background:#5B6575'), cant: big('NO LIQUID LEFT TO BOIL ❌', 300, false, 70),
  sq: el('pt', 'SQUEEZE IT 🤏', 'background:#5B6575'), hum: el('tag', '<span>THE HUM = THE COMPRESSOR MOTOR</span>'), hot: el('pt', 'HIGH PRESSURE · ≈ 60 °C', 'background:#E5483B'), rad: big('HOTTER THAN THE KITCHEN', 300, false, 74),
  smores: el('tag', '<span>PRESSURE ↑ = TEMPERATURE ↑</span>'),
  dump: el('pt', 'HEAT → KITCHEN AIR', 'background:#E5483B'), liq: el('pt', 'CONDENSES: VAPOUR → LIQUID', 'background:#2C6FB8'), warm2: el('pt', 'STILL ≈ 35 °C', 'background:#E0882A'),
  lead: el('tag', '<span>≈ 0.7 mm WIDE, LIKE PENCIL LEAD ✏️</span>'), icy: el('pt', 'PRESSURE DROPS → ≈ −25 °C', 'background:#2C6FB8'), loop: big('THE LOOP 🔁', 300, true, 96),
  l1: el('pt', 'EVAPORATOR: TAKES HEAT', 'background:#2C6FB8'), l2: el('pt', 'COMPRESSOR', 'background:#5B6575'), l3: el('pt', 'CONDENSER: DUMPS HEAT', 'background:#E5483B'), l4: el('pt', 'CAPILLARY', 'background:#E0882A'),
  did: big('IT WORKS ✅', 300, true, 92), frost: el('pt', 'FROST = WATER FROM THE AIR', 'background:#5B9BD5'), blocks: big('FROST INSULATES THE PIPES', 300, false, 74), peng: el('tag', '<span>LESS COOLING, LONGER RUNNING</span>'),
  on: el('pt', 'ON FOR ≈ 20–30 MIN', 'background:#E5483B'), off: el('pt', 'OFF · AGAIN IN ≈ 8–12 H', 'background:#3E8E41'), eyes: el('pt', 'MELT WATER → DRAIN', 'background:#2C6FB8'),
  cool: big('COOL THE KITCHEN? 🤔', 300, false, 80), nope: big('NOPE ❌', 300, false, 110), therm: el('th', ''), never: big('A FRIDGE NEVER MAKES COLD', 300, true, 72),
  you: el('pt', "FOOD'S HEAT + MOTOR HEAT → YOU", 'background:#E5483B'), close: el('tag', "<span>A FRIDGE MOVES HEAT.<br>IT DOESN'T MAKE COLD.</span>"), lg: el('lg', ''),
};
const banners = [[C.bottle + .2, 'REFRIGERANT'], [C.comp - .2, 'COMPRESSOR'], [C.coils - .2, 'CONDENSER COILS'], [C.tube - .2, 'CAPILLARY TUBE'], [C.heater - .2, 'DEFROST HEATER']].map(([t, s]) => [t, el('ban', s)]);
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const fw = (x, y, z) => FR.localToWorld(v3(x, y, z));
function pin(d, t, a, b, p, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(p); const hw = d.offsetWidth / 2 + 24; d.style.left = clamp(x + dx, hw, W - hw) + 'px'; d.style.top = clamp(y + dy, 470, 1230) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('musicStop', 0, { d: C.reset }); add('musicStop', C.blocks - .05, { d: C.heater - C.blocks });
  add('hum', 0, { d: C.reset }); add('hum', C.comp + .3, { d: FULL - C.comp - .3 }); add('humLoud', C.hum, { d: C.day - C.hum });
  for (const t of [C.open, 8.0, C.dopen]) add('door', t); for (const t of [C.shut, C.dclose + .2]) add('doorShut', t);
  add('poofBig', C.reset); for (const [t] of POOFS.slice(1)) add('poof', t);
  add('clunk', C.box + .05); add('clink', C.ice + .1); add('tick', C.nextDay, { d: 1.0 }); 
  add('drip', C.puddle);
  add('bubbles', C.boils, { d: 1.4 }); add('bubbles', C.boil, { d: 2.6 }); add('whoosh', C.steal); add('fizzle', C.gas);
  add('clank', C.comp + .1); add('sizzle', C.hot, { d: 2.0 }); add('whoosh', C.dump); add('whoosh', C.dump + 1.2);
  add('hiss', C.burst, { d: 1.0 }); add('sparkle', C.icy); add('crackle', C.frost, { d: 3.2 }); add('click', C.on); add('sizzle', C.on + .2, { d: 1.4 }); add('click', C.off);
  add('drips', C.melt, { d: 1.2 }); add('whoosh', C.throws); 
  for (const t of [C.bottle, C.pipes, C.comp, C.coils, C.tube, C.heater]) add('pop', t);
  for (const [t] of banners) add('banner', t);
  for (const t of [C.done, C.genius, C.liquid, C.icy, C.did, C.off]) add('ding', t);
  add('sting', C.dclose + .3);
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

// heat blob streams: [a, b, rate, dur, from(k), to(k, from)]
const rk = k => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
const evapPt = k => fw(-.45 + .9 * rk(k + 3), 1.65 + .3 * rk(k + 7), -.36);
const STREAMS = [
  [0, C.reset, 3, 1.0, k => fw(...FOODP[k % 4].toArray()), (k, p) => evapPt(k)],
  [C.steal, C.gas, 4, 1.0, k => fw(...FOODP[k % 4].toArray()), (k, p) => evapPt(k)],
  [C.burst + .6, C.blocks, 3, 1.0, k => fw(...FOODP[k % 4].toArray()), (k, p) => evapPt(k)],
  [C.off + .3, C.dopen, 2, 1.0, k => fw(...FOODP[k % 4].toArray()), (k, p) => evapPt(k)],
  [C.hot, C.coils, 4, 1.0, k => fw(-.72, .6 + 1.3 * rk(k), -.7), (k, p) => p.clone().add(v3(-.6, .3 + .3 * rk(k + 1), -.2))],
  [0, C.reset, 3, 1.2, k => fw(-.5 + rk(k) * 1.0, .9 + rk(k + 2), -.66), (k, p) => p.clone().add(v3((rk(k + 4) - .5) * .6, .5, -1.0))],
  [C.dump, C.throws, 4, 1.2, k => fw(-.5 + rk(k) * 1.0, .9 + rk(k + 2), -.66), (k, p) => p.clone().add(v3((rk(k + 4) - .5) * .6, .5, -1.0))],
  [C.throws, C.ask, 5, .9, k => fw(-.4 + .8 * rk(k), 1.9, -.66), (k, p) => M.head.getWorldPosition(v3(0, 0, 0)).add(v3(0, .05, .15))],
];

const cA = new THREE.Color(), cB = new THREE.Color(); const _q = new THREE.Quaternion();
function upright(prop, parentHand, yaw = 0) { parentHand.getWorldQuaternion(_q); prop.quaternion.copy(_q.invert()).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), yaw)); }
function render(t) {
  const pre = t < C.reset;
  // fridge build state
  shell.visible = pre || t >= C.box - .35; shell.position.y = 1.5 * built(t, C.box);
  food.visible = pre || t >= C.food - .35; food.position.y = .6 * built(t, C.food);
  ice.visible = !pre && t >= C.ice - .35 && t < C.forget; ice.position.y = .37 + .8 * built(t, C.ice);
  { const m = ss(seg(t, C.nextDay + .2, C.puddle + .4)); ice.scale.set(1 - .55 * m, 1 - .75 * m, 1 - .5 * m); ice.position.y -= .16 * m; }
  const dAng = pre ? ss(seg(t, C.open, C.open + .5)) * (1 - ss(seg(t, C.reset - .4, C.reset))) : Math.max(ss(seg(t, 8.0, 8.4)) * (1 - ss(seg(t, C.shut, C.shut + .35))), ss(seg(t, C.dopen, C.dopen + .5)) * (1 - ss(seg(t, C.dclose, C.dclose + .4))));
  doorH.rotation.y = -deg(pre ? 100 : 80) * dAng; inLight.intensity = 1.2 * dAng;
  milk.g.visible = !(t > C.milk - .6 && t < C.duck);
  evapG.visible = has(t, C.pipes); evapG.position.y = 1.2 * built(t, C.pipes);
  compG.visible = has(t, C.comp); compG.position.y = 1.2 * built(t, C.comp); compBody.position.x = (pre || t > C.comp) ? .006 * Math.sin(t * 80) : 0;
  condG.visible = has(t, C.coils); condG.position.y = 1.5 * built(t, C.coils);
  capG.visible = has(t, C.tube); capG.position.y = .8 * built(t, C.tube);
  heaterG.visible = has(t, C.heater); heaterG.position.y = .6 * built(t, C.heater);
  const hOn = pre ? ss(seg(t, C.heat - .4, C.heat)) : ss(seg(t, C.on, C.on + .3)) * (1 - ss(seg(t, C.off, C.off + .3)));
  heaterM.emissiveIntensity = 1.4 * hOn * (1 + .15 * Math.sin(t * 9)); heatL.intensity = 1.5 * hOn;
  const hotK = pre ? .6 : ss(seg(t, C.hot - .3, C.hot + .4)) * (t < C.coils ? 1 : .5);
  disM.emissiveIntensity = .9 * hotK; condM.emissiveIntensity = (pre ? .3 : .45 * ss(seg(t, C.dump - .6, C.dump)) + .3 * ss(seg(t, C.throws - .3, C.throws))) * (1 + .1 * Math.sin(t * 6));
  // frost
  const fK = pre ? 0 : ss(seg(t, C.frost, C.blocks + .5)) * (1 - ss(seg(t, C.melt, C.off - .1)));
  frostM.forEach((m, i) => m.opacity = .85 * clamp(fK * 3 - i)); frostB.forEach((b, i) => { b.visible = fK > .05; b.scale.setScalar(.2 + 1.2 * fK * (.6 + .4 * rk(i))); });
  drips.forEach(d => { const on = !pre && t > C.melt && t < C.off + .6; d.m.visible = on; if (on) { const u = ((t - C.melt) * 1.5 + d.ph) % 1; d.m.position.set(d.x, 1.62 - .42 * u * u, -.35); } });
  // refrigerant dots
  { const v = .5; let lo = 0, hi = LTOT, tau = t, show = true, gasK = 0;
    if (!pre) {
      if (t < C.pipes) show = false;
      else if (t < C.comp) { hi = SEC.evap[1]; tau = Math.min(t, C.gas) - C.flow; gasK = ss(seg(t, C.gas - .2, C.gas + .8)); }
      else if (t < C.coils) { hi = SEC.dis[1]; tau = t - C.comp; }
      else if (t < C.tube) { hi = SEC.cond[1]; tau = t - C.coils; }
      else tau = t - C.tube;
      if (t < C.flow) tau = 0;
    }
    dots.forEach((m, k) => { const s = lo + (((k / NDOT) * (hi - lo) + v * Math.max(0, tau)) % (hi - lo));
      m.visible = show && evapG.visible; if (!m.visible) return;
      const p = pathAt(s); let sc = dotStyle(s, m);
      if (gasK > 0) { m.material.color.lerp(cGas, gasK); sc = lerp(sc, 1.7, gasK); p.x += .01 * Math.sin(t * 7 + k); p.y += .01 * Math.cos(t * 6 + k * 2); }
      if (!pre && t < C.boil) { m.material.color.copy(cBlue); sc = .8; }
      if (!pre && t >= C.tube && t < C.burst && s > SEC.cond[1]) { m.material.color.copy(cOr); }
      m.position.copy(p); m.scale.setScalar(sc * (t < C.flow && !pre ? ss(seg(t, C.pipes, C.flow)) : 1)); });
  }
  // heat blobs
  { let n = 0; for (const [a, b, rate, dur, from, to] of STREAMS) { if (t < a || t > b + dur) continue;
      const k0 = Math.max(0, Math.floor((t - dur - a) * rate)), k1 = Math.floor((Math.min(t, b) - a) * rate);
      for (let k = k0; k <= k1 && n < blobs.length; k++) { const ts = a + k / rate, u = (t - ts) / dur; if (u < 0 || u > 1 || ts > b) continue;
        const p0 = from(k), p1 = to(k, p0), g = blobs[n++]; const mid = p0.clone().lerp(p1, .5).add(v3(0, a === C.throws ? .7 : .15, 0));
        const q = ss(u); g.position.set(0, 0, 0).addScaledVector(p0, (1 - q) ** 2).addScaledVector(mid, 2 * q * (1 - q)).addScaledVector(p1, q * q);
        g.visible = true; g.scale.setScalar((a === C.throws ? 1.4 : 1) * Math.sin(Math.PI * Math.min(1, u * 1.2)) + .01); } }
    for (; n < blobs.length; n++) blobs[n].visible = false; }
  // burst sparkle
  { const inlet = v3(.5, 1.95, -.4), rep = t >= C.burst && t < C.loop + 1.5 ? ((t - C.burst) % 1.3) / 1.3 : -1;
    spark.forEach(s => { s.m.visible = rep >= 0 && rep < .8; if (s.m.visible) { s.m.position.copy(inlet).addScaledVector(s.d, .25 * eo(rep / .8)); s.m.scale.setScalar(1.4 * (1 - rep / .8) + .01); } }); }
  // penguin
  peng.visible = false; peng.position.y = 1.19 + .5 * built(t, C.peng) * 0;
  pHead.rotation.y = .3 * Math.sin(t * 1.3); pHead.rotation.z = t > C.melt && t < C.off ? .15 * Math.sin(t * 20) : 0;
  flip[0].rotation.z = -.2 - (t > C.peng && t < C.peng + 1.5 ? .9 + .4 * Math.sin(t * 14) : 0); flip[1].rotation.z = .2 + (t > C.ask ? 1.3 + .3 * Math.sin(t * 10) : 0);
  peng.rotation.y = t > C.ask ? .5 : 0;
  // milk carton eyes
  { const op = ss(seg(t, C.notice, C.notice + .2)) * (1 - ss(seg(t, C.hotday - .4, C.hotday))), look = .006 * Math.sin((t - C.notice) * 5);
    milk.e.forEach(e => { e.w.visible = e.p.visible = e.lid.visible = false; e.lid.scale.set(1, Math.max(.05, 1 - op), 1); e.lid.position.y = .15 + .015 * op; e.p.position.x = e.x + look * op; }); }
  // kitchen, puddle, duck
  puddle.visible = !pre && t > C.nextDay && t < C.forget; puddle.scale.setScalar(.02 + 1.05 * ss(seg(t, C.nextDay + .5, C.puddle + .5)));
  duck.visible = false; duck.position.set(-.05, .02 + .015 * Math.sin(t * 4), 1.55); duck.rotation.y = .3 * Math.sin(t * 1.2) + 2.5;
  // the day / night / hot-day light
  const lapse = seg(t, C.nextDay, C.nextDay + 1.0), nightL = Math.sin(Math.PI * lapse) ** 2;
  const night = Math.max(pre ? 0 : nightL, ss(seg(t, C.hum - .3, C.hum + .3)) * (1 - ss(seg(t, C.day - .3, C.day + .2))));
  const hotK2 = ss(seg(t, C.hotday - .3, C.hotday + .5));
  S.sun.intensity = lerp(1.35, .55, night); S.hemi.intensity = lerp(1.3, .8, night);
  S.sun.color.set('#FFF1DC').lerp(cB.set('#FFC27A'), hotK2 * .6); S.hemi.color.set('#FFFFFF').lerp(cB.set('#7F8FC8'), night);
  cA.set('#F4EEE2').lerp(cB.set('#3A4268'), night); const bg = '#' + cA.getHexString(); S.sky(bg, bg, bg); scene.fog.color.copy(cA); scene.fog.near = 30; scene.fog.far = 90;
  paneM.color.set('#9ED4F5').lerp(cB.set('#1B2452'), night).lerp(cB.set('#FFE6A8'), hotK2); moon.visible = night > .4; sunD.visible = hotK2 > .5;
  mHand.rotation.z = -(t < C.nextDay ? t * .02 : t < C.nextDay + 1 ? (t - C.nextDay) * TAU * 6 : TAU * 6 + t * .02); hHand.rotation.z = mHand.rotation.z / 12 - 1;
  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  camera.fov = s.fov || 40; camera.position.set(...ix(s.p0, s.p1, ek)); camera.lookAt(v3(...ix(s.l0, s.l1, ek))); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(0, .5);
  // characters
  animate(M, mTrack, t); animate(La, lTrack, t);
  La.root.visible = Math.abs(La.root.position.x - 300) > 1; mask.visible = false;
  bottle.visible = !pre && t > C.bottle - .25 && t < C.pipes - .4; handMilk.g.visible = !pre && t > C.milk - .35 && t < C.duck - .3;
  stick.visible = false; pencil.visible = !pre && t > C.pencil - .2 && t < C.burst;
  mallowM.color.set('#FFFFFF').lerp(cB.set('#C98A3E'), ss(seg(t, C.smores + .2, C.smores + 1.8)));
  scene.updateMatrixWorld(true);
  if (bottle.visible) { hand.getWorldPosition(bottle.position).lerp(M.arms.L.hand.getWorldPosition(v3(0, 0, 0)), .5).add(v3(0, .02, 0)); bottle.quaternion.identity(); }
  if (handMilk.g.visible) { hand.getWorldPosition(handMilk.g.position).add(v3(0, -.08, 0)); handMilk.g.rotation.set(0, .6, 0); }
  { const on = t > C.boils; bBub.forEach((b, k) => { b.visible = on; const uu = (t * 1.5 + k / 6) % 1; b.position.set(.03 * Math.sin(k * 2.3), .04 + .14 * uu, .03 * Math.cos(k * 1.7)); }); }
  sweat.forEach(w => { const uu = ((t - C.hotday) * 1.6 + w.ph) % 1, on = t > C.hotday && t < C.ask; w.m.visible = on;
    if (on) { w.m.position.set(.22 * Math.sin(w.a) * (1 + uu), .12 + .25 * uu - .5 * uu * uu, .1 + .12 * Math.cos(w.a) * uu); w.m.scale.set(.8 * (1 - uu * .5), 1.3 * (1 - uu * .5), .8); } });
  // poofs
  for (const p of poofs) { const uu = seg(t, p.t, p.t + .6); p.g.visible = t >= p.t && uu < 1; p.parts.forEach(q => { q.m.position.copy(q.d).multiplyScalar(.2 + 1.1 * eo(uu)); q.m.scale.setScalar(Math.sin(Math.PI * Math.min(1, uu * 1.3)) * 1.3 + .01); }); }
  scene.updateMatrixWorld(true);

  // overlays
  pin(L.heater, t, C.heat + .2, C.stop - .3, fw(0, 1.55, -.38), 0, -130); pop(L.without, t, C.stop - .3, C.reset); pop(L.build, t, C.reset, C.box - .3);
  pop(L.step1, t, C.box, C.done); pin(L.ice, t, C.ice + .2, C.done, fw(0, .6, .3), 0, -90); pop(L.done, t, C.done, C.nextDay);
  pop(L.next, t, C.nextDay, C.milk); pin(L.warm, t, C.milk + .3, C.puddle, handMilk.g.position.clone().add(v3(0, .3, 0)), 0, -60); pin(L.pud, t, C.puddle, C.duck, v3(.35, 0, 1.6), 0, 60); pop(L.duck, t, C.duck, C.forget);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.7, 'translateX(-50%)');
  pin(L.boilsAt, t, C.boils, C.pipes - .4, bottle.position.clone().add(v3(0, .3, 0)), 0, -80);
  pin(L.pipes, t, C.pipes + .2, C.boil, fw(0, 1.95, -.42), 0, -100); pin(L.boil, t, C.boil, C.steal, fw(-.3, 1.65, -.42), 0, 110);
  pop(L.thief, t, C.steal, C.genius); pop(L.genius, t, C.genius, C.minute); pop(L.minute, t, C.minute, C.gas);
  pin(L.gas, t, C.gas, C.squeeze, fw(0, 1.8, -.42), 0, -120); pop(L.cant, t, C.cant, C.squeeze);
  pin(L.sq, t, C.squeeze + .3, C.comp, fw(-.38, 1.0, -.56), 0, -60); pop(L.hum, t, C.hum + .1, C.day);
  pin(L.hot, t, C.hot, C.radiator, fw(-.72, 1.3, -.7), 0, -80); pop(L.rad, t, C.radiator, SEG.D); pop(L.smores, t, C.radiator + .3, SEG.D + 1.2);
  pin(L.dump, t, C.dump, C.liquid, fw(0, 1.9, -.9), 0, -110); pin(L.liq, t, C.liquid, C.warm - .3, fw(.2, .9, -.66), 0, 90);
  pin(L.warm2, t, C.warm, C.tube - .2, fw(.55, .9, -.64), 0, 80); pop(L.lead, t, C.pencil, C.burst); pin(L.icy, t, C.icy, C.loop - .2, fw(.5, 1.95, -.42), 0, -90);
  pop(L.loop, t, C.loop, SEG.E); pin(L.l1, t, C.loop + .3, SEG.E, fw(0, 1.95, -.42), 0, -80); pin(L.l2, t, C.loop + .5, SEG.E, fw(0, .35, -.8), 0, 80);
  pin(L.l3, t, C.loop + .7, SEG.E, fw(-.3, 1.4, -.64), -60, 0); pin(L.l4, t, C.loop + .9, SEG.E, fw(.72, 1.2, -.6), 60, 40);
  pop(L.did, t, C.did, C.frost); pin(L.frost, t, C.frost + .4, C.blocks, fw(0, 1.95, -.42), 0, -110); pop(L.blocks, t, C.blocks, C.peng); pop(L.peng, t, C.blocks + .6, C.heater - .2);
  pin(L.on, t, C.on, C.off, fw(0, 1.55, -.38), 0, 100); pin(L.off, t, C.off, C.hotday, fw(0, 1.55, -.38), 0, 100); pin(L.eyes, t, C.off + .4, C.hotday, fw(0, .9, -.35), 0, 60);
  pop(L.cool, t, C.hotday + .6, C.nope); pop(L.nope, t, C.nope, C.never);
  { const on = t > C.hotday + .6 && t < C.dclose; L.therm.style.display = on ? 'block' : 'none'; const temp = 30 + 3 * ss(seg(t, C.nope, C.throws + 1)); L.therm.innerHTML = `🌡 ${temp.toFixed(1)} °C`; }
  pop(L.never, t, C.never, C.sum); pin(L.you, t, C.throws + .3, C.sum, M.head.getWorldPosition(v3(0, 0, 0)), 0, -170); pop(L.close, t, C.sum, FULL + 1);
  { const st = pre || t < C.flow || t >= C.hotday ? 0 : t < C.comp ? 1 : t < C.coils ? 2 : 3;
    if (L.lg.dataset.st !== String(st)) { L.lg.dataset.st = st; const it = [['#2F9BF0', 'COLD LIQUID'], ['#DCEEF8', 'BOILING'], ['#C3D2DE', 'VAPOUR'], ['#F0503A', 'HOT GAS'], ['#F2A33A', 'WARM LIQUID']].slice(0, [0, 3, 4, 5][st]);
      L.lg.innerHTML = it.map(([c, n]) => `<span style="white-space:nowrap"><i style="background:${c}"></i>${n}</span>`).join(' '); }
    L.lg.style.display = st ? 'block' : 'none'; }
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
{ const u = [...new Set(S.parts)]; S.parts.length = 0; S.parts.push(...u); }
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
