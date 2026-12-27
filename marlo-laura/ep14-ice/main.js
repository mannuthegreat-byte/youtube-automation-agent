// Marlo & Laura · Ep. 14 · Why Ice Is Slippery. Not pressure melting (a car's weight on one skate would only melt ice at
// about −1 °C, and ice stays slippery far colder): the molecules on the very top of the ice have nothing bonding them from
// above, so a layer a few molecules thick stays loose and mobile even below freezing, and they roll under a sole like tiny
// ball bearings. The safety bit is real: short steps, feet flat, weight over the front foot ("walk like a penguin").
// Sets far apart in one scene: a frozen pond (x ≈ 0), a studio with an ice slab (x ≈ 1000) and an ice lattice (x ≈ 1100).
import * as THREE from 'three';
import { makeStage, toon, tree, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(57);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 1000, X2 = 1100;

// ── the frozen pond (x ≈ 0)
mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), '#EEF3F7', [0, 0, 0]);
const iceM = toon('#BFE3F2');
mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), iceM, [0, .02, 0]);
for (let i = 0; i < 7; i++) { const g = mesh(new THREE.PlaneGeometry(2 + rnd() * 3, .07).rotateX(-Math.PI / 2), basic('#FFFFFF', { transparent: true, opacity: .7 }), [-5 + rnd() * 10, .03, -5 + rnd() * 10], scene, false); g.rotation.y = .5 + rnd() * .3; }
mesh(new THREE.TorusGeometry(9, .25, 8, 64).rotateX(-Math.PI / 2), '#F7FAFC', [0, .05, 0]);
for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, r = 13 + rnd() * 30, tr = tree(3.5 + rnd() * 3, rnd() < .55 ? '#E3ECF1' : '#3E6B4F', '#6B4A33'); tr.position.set(Math.cos(a) * r, 0, -Math.abs(Math.sin(a)) * r - 4); scene.add(S.outline(tr)); }
for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, r = 10 + rnd() * 6; const m = mesh(new THREE.SphereGeometry(.8 + rnd() * 1.2, 14, 10), '#F7FAFC', [Math.cos(a) * r, -.3, Math.sin(a) * r * .7 - 2], scene, false); m.scale.y = .5; }
const flakes = []; for (let i = 0; i < 60; i++) { const m = mesh(new THREE.SphereGeometry(.04, 6, 4), basic('#FFFFFF'), [0, 0, 0], scene, false); m.userData = { x: -16 + rnd() * 26, y: rnd() * 8, z: -4 + rnd() * 13, s: .4 + rnd() * .6 }; flakes.push(m); }

// ── the studio (x ≈ 1000): an ice slab, a boot, a car balanced on a skate, a thermometer
mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), '#2E3A57', [X + 50, 0, 0]);
const slabM = toon('#A9D8EE');
mesh(B(10, 1.6, 5), slabM, [X, .8, 0]);
function boot(blade = false) { const g = new THREE.Group();
  mesh(B(1.4, .25, .7), '#3A2E2A', [0, .125, 0], g); mesh(B(.8, 1.0, .65), '#8A5A3C', [-.3, .75, 0], g); mesh(B(.75, .45, .65), '#8A5A3C', [.4, .45, 0], g);
  if (blade) { mesh(B(1.7, .3, .07), '#C9D2DA', [0, -.15, 0], g); g.children.forEach(m => m.position.y += .3); }
  scene.add(g); return g; }
const bootA = boot(), skate = boot(true);
const puddle = mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), basic('#4FA8FF', { transparent: true, opacity: .8 }), [X - 1.5, 1.61, .3], scene, false);
function makeCar(col) { const g = new THREE.Group();
  mesh(B(4, .62, 1.8), col, [0, .62, 0], g); mesh(B(2.5, .7, 1.66), col, [-.45, 1.25, 0], g);
  const gl = basic('#BFDDF2'); for (const z of [.84, -.84]) mesh(B(2.1, .45, .02), gl, [-.45, 1.3, z], g, false); mesh(B(.02, .45, 1.5), gl, [.81, 1.3, 0], g, false);
  for (const [x, z] of [[1.25, .9], [1.25, -.9], [-1.25, .9], [-1.25, -.9]]) mesh(new THREE.CylinderGeometry(.36, .36, .26, 18).rotateX(Math.PI / 2), '#2A2A2E', [x, .36, z], g);
  scene.add(g); return g; }
const car = makeCar('#3F7FD0'); car.scale.setScalar(.55);
const thermo = new THREE.Group(); thermo.position.set(X - 4.2, 1.6, .4); scene.add(thermo);
mesh(new THREE.CylinderGeometry(.18, .18, 2.6, 16), '#F4F1EA', [0, 1.6, 0], thermo); mesh(new THREE.SphereGeometry(.32, 16, 12), '#E5483B', [0, .3, 0], thermo);
const merc = mesh(new THREE.CylinderGeometry(.09, .09, 1, 12), '#E5483B', [0, 0, .12], thermo, false);
const arrowW = new THREE.Group(); scene.add(arrowW); { const m = toon('#FFD23F'); mesh(new THREE.CylinderGeometry(.1, .1, 1.1, 12), m, [0, .9, 0], arrowW); mesh(new THREE.ConeGeometry(.26, .5, 16).rotateZ(Math.PI), m, [0, .2, 0], arrowW); }

// ── the lattice (x ≈ 1100): water molecules in a neat grid, inside a faint block of ice
const NX = 8, NY = 4, NZ = 3, SP = .9, Y0 = .6, TOPY = Y0 + (NY - 1) * SP;
mesh(B(NX * SP + .4, TOPY + .25, NZ * SP + .4), new THREE.MeshBasicMaterial({ color: '#BFE6F7', transparent: true, opacity: .16, depthWrite: false }), [X2, (TOPY + .25) / 2, 0], scene, false);
mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), '#2E3A57', [X2 + 10, 0, 0]);
const oM = toon('#E5483B'), oTop = toon('#FFB03A'), hM = toon('#F4F1EA');
const mols = [], gpos = (i, j, k) => v3(X2 + (i - (NX - 1) / 2) * SP, Y0 + j * SP, (k - (NZ - 1) / 2) * SP);
for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
  const g = new THREE.Group(); const o = mesh(new THREE.SphereGeometry(.24, 16, 12), oM, [0, 0, 0], g);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.13, 12, 8), hM, [s * .19, .17, .06], g);
  g.position.copy(gpos(i, j, k)); g.rotation.y = (i + k) % 2 ? .6 : -.6; scene.add(g);
  mols.push({ g, o, i, j, k, home: gpos(i, j, k), ph: rnd() * 6.28, ph2: rnd() * 6.28, ry: g.rotation.y }); }
const bondM = basic('#9FD3F0'), bonds = [], topBonds = [];
const bond = (a, b, top) => { const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(.035, .035, d.length() - .4, 6), bondM, [0, 0, 0], scene, false);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); (top ? topBonds : bonds).push(m); };
for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
  const top = j === NY - 1;
  if (i + 1 < NX) bond(gpos(i, j, k), gpos(i + 1, j, k), top); if (k + 1 < NZ) bond(gpos(i, j, k), gpos(i, j, k + 1), top);
  if (j + 1 < NY) bond(gpos(i, j, k), gpos(i, j + 1, k), j + 1 === NY - 1); }
const sole = new THREE.Group(); scene.add(sole); mesh(B(4.2, .4, 3.4), '#3A2E2A', [0, 0, 0], sole); for (let i = 0; i < 6; i++) mesh(B(.25, .12, 3.2), '#2A221F', [-1.8 + i * .72, -.24, 0], sole);
mesh(B(3.2, 1.6, 3.0), '#8A5A3C', [-.4, 1.0, 0], sole);

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const fallPose = (dt, P) => { P.thighL = 1.35; P.thighR = 1.5; P.kneeL = .3; P.kneeR = .55; P.armOutL = 1.25; P.armOutR = 1.25; P.armFwdL = 1.7; P.armFwdR = 1.5; P.elbowL = .3; P.elbowR = .3; };
const penguin = (dt, P) => { P.armOutL = .6; P.armOutR = .6; P.armFwdL = -.1; P.armFwdR = -.1; P.elbowL = .15; P.elbowR = .15; P.lean = .2; };
const wave = (dt, P) => { P.armFwdR = 2.5; P.armOutR = .5 + .3 * Math.sin(dt * 13); P.elbowR = .45; };
const mTrack = track([
  { t: 0, x: -9.9, z: 3, face: 90, pose: 'idle', expr: 'happy', look: [.3, 0] },
  { t: C.step, x: -9.9, z: 3, face: 90, pose: 'idle', expr: 'grin', look: [.3, -.2] },
  { t: C.slip - .1, x: -7.8, z: 3, face: 90, pose: 'idle', expr: 'grin', look: [.3, -.2] },
  { t: C.slip, x: -7.6, z: 3, face: 90, pose: 'idle', expr: 'shocked', look: [0, .6], fly: 1, fn: fallPose },
  { t: C.slip + 1.2, x: -7.5, z: 3, face: 90, pose: 'idle', expr: 'dazed', look: [0, .8], fly: 1, fn: fallPose },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -5.8, z: 2.2, face: 90, pose: 'idle', expr: 'worried', look: [.2, -.4], fn: penguin },
  { t: C.works, x: 1.6, z: 2.2, face: 90, pose: 'idle', expr: 'grin', look: [.3, 0], fn: penguin },
  { t: C.works + .5, x: 1.8, z: 2.2, face: 70, pose: 'thumbsUp', expr: 'grin', look: [0, 0] },
  { t: C.wave - .3, x: 1.8, z: 2.2, face: 95, pose: 'idle', expr: 'happy', look: [.5, 0], fn: wave },
  { t: C.slip2, x: 1.85, z: 2.2, face: 95, pose: 'idle', expr: 'shocked', look: [0, .6], fly: 1, fn: fallPose },
  { t: C.slip2 + 1.2, x: 1.9, z: 2.2, face: 95, pose: 'idle', expr: 'dazed', look: [0, .8], fly: 1, fn: fallPose },
]);
const lTrack = track([
  { t: 0, x: -11.2, z: 1.6, face: 70, pose: 'idle', expr: 'neutral', look: [.4, 0] },
  { t: C.slip + .3, x: -11.2, z: 1.6, face: 70, pose: 'idle', expr: 'shocked', look: [.5, -.3] },
  { t: C.shoes, x: -9.4, z: 1.7, face: 95, pose: 'crossed', expr: 'smug', look: [.3, -.5] },
  { t: C.top, x: -9.4, z: 1.7, face: 95, pose: 'point', expr: 'smug', look: [.4, -.6] },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: 9.9, z: 1.4, face: -90, pose: 'crossed', expr: 'neutral', look: [-.4, 0] },
  { t: C.works, x: 9.9, z: 1.4, face: -90, pose: 'idle', expr: 'happy', look: [-.4, 0] },
  { t: C.slip2 + .2, x: 9.9, z: 1.4, face: -90, pose: 'facepalm', expr: 'annoyed', look: [-.4, -.2] },
]);
const fallAt = t => t >= C.slip2 ? t - C.slip2 : (t >= C.slip && t < SEG.B) ? t - C.slip : -1;

// ── shots ({ rel: 1 }: relative to Marlo's x)
const SH = [
  { t0: 0, p0: [-12.6, 2.5, 11], p1: [-12.3, 2.4, 10.4], l0: [-9.6, 1.0, 1.8], l1: [-9.4, 1.0, 1.8], fov: 46 },
  { t0: C.hookEnd, p0: [-8.4, 1.7, 9.2], p1: [-8.2, 1.6, 8.6], l0: [-8.4, .9, 2.6], l1: [-8.2, .7, 2.6], fov: 42 },
  { t0: 7.4, p0: [-6.2, 2.6, 7.6], p1: [-6.4, 2.5, 7.2], l0: [-8.6, .6, 2.4], l1: [-8.6, .6, 2.4], fov: 46 },
  { t0: SEG.B, p0: [X + 1, 4.4, 10.5], p1: [X + .6, 4.2, 9.6], l0: [X - .8, 1.8, 0], l1: [X - .8, 1.8, 0], fov: 44 },
  { t0: 14.3, p0: [X + 3.6, 4.6, 9.5], p1: [X + 3.2, 4.4, 9], l0: [X + 2, 2.6, 0], l1: [X + 2, 2.6, 0], fov: 44 },
  { t0: 17.8, p0: [X - 2.4, 4.6, 14], p1: [X - 2.4, 4.5, 13.4], l0: [X - 2.2, 2.2, 0], l1: [X - 2.2, 2.2, 0], fov: 44 },
  { t0: 20.2, p0: [X2, 2.4, 10], p1: [X2, 2.7, 8.4], l0: [X2, 1.8, 0], l1: [X2, 2, 0], fov: 42 },
  { t0: 23.5, p0: [X2 + 1, 5, 7.4], p1: [X2 + .8, 4.8, 7], l0: [X2, 2.6, 0], l1: [X2, 2.6, 0], fov: 44 },
  { t0: SEG.C, p0: [X2, 4.2, 7], p1: [X2 + .4, 4.0, 6.6], l0: [X2, 2.7, 0], l1: [X2, 2.7, 0], fov: 44 },
  { t0: 31.7, p0: [X2 + .5, 4.6, 11.5], p1: [X2 + .2, 4.5, 11], l0: [X2, 3.0, 0], l1: [X2, 3.0, 0], fov: 44 },
  { t0: SEG.E, rel: 1, p0: [.4, 1.8, 8.6], p1: [.4, 1.7, 8.2], l0: [.2, .9, 2], l1: [.2, .9, 2], fov: 42 },
  { t0: C.works - .1, rel: 1, p0: [3.2, 1.5, 5.4], p1: [3, 1.45, 5.1], l0: [0, 1.0, 2.2], l1: [0, 1.0, 2.2], fov: 42 },
  { t0: 43.5, rel: 1, p0: [2.4, 1.9, 7.4], p1: [2.2, 1.8, 7.0], l0: [-.2, .7, 2.2], l1: [-.3, .5, 2.2], fov: 44 },
  { t0: 45.7, p0: [7.4, 1.7, 4.6], p1: [7.6, 1.65, 4.3], l0: [9.9, 1.15, 1.4], l1: [9.9, 1.15, 1.4], fov: 40 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const hook = el('lb', 'YOUR WEIGHT MELTS IT?', 'left:0;right:0;top:250px;font-size:86px');
const wrong = el('tag', '<span>❌ WRONG</span>');
const banners = [[SEG.B, 'THE MYTH'], [20.3, 'INSIDE THE ICE'], [SEG.C, 'THE LOOSE LAYER'], [SEG.E, 'THE PENGUIN WALK']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  up: el('lb', 'FEET: STRAIGHT UP', 'left:0;right:0;top:330px;font-size:84px'),
  shoes: el('pt', 'BLAMES: HIS SHOES', 'background:#8A5A3C'), topL: el('pt', 'LAURA: THE TOP OF THE ICE', 'background:#2C8C8A'),
  old: el('lb', 'THE OLD IDEA', 'left:0;right:0;top:330px;font-size:84px'),
  weight: el('pt', 'WEIGHT ↓', 'background:#C9A227'), melts: el('pt', 'MELTS?', 'background:#2C6FB8'),
  car: el('lb', '1 CAR ON 1 SKATE…', 'left:0;right:0;top:330px;font-size:84px'),
  minus: el('lb y', '…MELTS AT ONLY −1°C', 'left:0;right:0;top:450px;font-size:76px'),
  cold: el('pt', '−20°C', 'background:#2C6FB8;font-size:56px'), still: el('lb y', 'STILL SLIPPERY 😬', 'left:0;right:0;top:330px;font-size:88px'),
  myth: el('tag', '<span>MYTH ❌</span>'),
  grid: el('lb', 'A NEAT, LOCKED GRID', 'left:0;right:0;top:330px;font-size:84px'),
  mol: el('pt', 'WATER MOLECULE', 'background:#C0392B'),
  topRow: el('pt', 'THE TOP LAYER', 'background:#E0882A'), above: el('pt', 'NOTHING ABOVE ↑', 'background:#5B6575'),
  wob: el('lb y', 'LOOSE, EVEN BELOW 0°C', 'left:0;right:0;top:330px;font-size:78px'),
  thin: el('pt', 'A FEW MOLECULES THICK', 'background:#E0882A'),
  balls: el('lb', 'TINY BALL BEARINGS ⚪⚪⚪', 'left:0;right:0;top:330px;font-size:72px'),
  small: el('pt', 'SMALL STEPS', 'background:#2C8C8A'), flat: el('pt', 'FEET FLAT', 'background:#2C8C8A'), weightF: el('pt', 'WEIGHT FORWARD', 'background:#2C8C8A'),
  works: el('lb y', 'IT WORKED! 🐧', 'left:0;right:0;top:330px;font-size:96px'),
  hi: el('tag', '<span>"HI LAURA!" 👋</span>'),
};
const card = el('card', `<h1>SLIPPERY ICE</h1>${['Not melted by your weight.', 'Top molecules are loose.', 'They roll like ball bearings.', 'Walk like a penguin.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
function pin(d, t, a, b, obj, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(obj.isVector3 ? obj : wp(obj)); const hw = d.offsetWidth / 2 + 24; d.style.left = clamp(x + dx, hw, W - hw) + 'px'; d.style.top = (y + dy) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('wind', 0, { d: SEG.B }); add('wind', SEG.E, { d: FULL - SEG.E }); add('studio', SEG.B, { d: SEG.E - SEG.B });
  for (const t of [4.5, 5.0, 5.5]) add('crunch', t);
  add('whoosh', C.slip - .05); add('thud', C.slip + .4); add('whoosh', C.slip2 - .05); add('thud', C.slip2 + .4);
  add('thud', C.car + .45); add('creak', C.car + .6); add('whoosh', C.cold + .2);
  for (const t of [SEG.B, 20.3, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.wrong, C.slip + .5, C.shoes, C.top, C.old, C.squeeze, C.water, C.minus, C.cold, C.grid, C.grid + 1, C.topRow, C.above, C.wobble, C.layer, C.balls, C.small, C.flat, C.weight, C.works, C.wave]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.slip2 - .1, { d: 1.6 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), pond = sg === 'A' || sg === 'E';
  if (pond) { S.sky('#9CC4E4', '#DDEAF3', '#EEF4F8'); S.sun.intensity = 1.35; S.hemi.intensity = 1.35; S.sun.color.set('#FFF6EA'); scene.fog.color.set('#E4EEF5'); scene.fog.near = 30; scene.fog.far = 120; }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); scene.fog.near = 30; scene.fog.far = 140; }
  S.hemi.color.set('#FFFFFF');
  flakes.forEach(m => { const u = m.userData; m.visible = pond; m.position.set(u.x + .3 * Math.sin(t * u.s + u.y), 8 - ((u.y + t * .55 * u.s) % 8), u.z); });

  // characters, with the slip: tilt back about the feet, a little hop, then flat on the ice
  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  M.root.rotation.set(0, M.root.rotation.y, 0);
  const fu = fallAt(t);
  if (fu >= 0) { M.root.rotateX(-1.32 * eo(clamp(fu / .38))); M.root.position.y = .45 * Math.sin(Math.PI * clamp(fu / .42)) - .18 * ss(clamp((fu - .2) / .25)); }

  // studio · myth
  const b = sg === 'B';
  bootA.visible = b && t < C.car; skate.visible = car.visible = b && t >= C.car - .6 && t < C.cold;
  bootA.position.set(X - 1.5 + (t >= C.cold ? 9 * eo(seg(t, C.cold, C.cold + 1.2)) : 0), 1.6 + 1.2 * (1 - eo(seg(t, SEG.B, SEG.B + .5))) - .06 * ss(seg(t, C.squeeze, C.squeeze + .4)), .3);
  if (t >= C.cold) { bootA.visible = b; bootA.position.x = X - 2.6 + 5 * eo(seg(t, C.cold, C.cold + 1.4)); bootA.rotation.z = -.15 * Math.sin(Math.PI * seg(t, C.cold, C.cold + 1.4)); } else bootA.rotation.z = 0;
  arrowW.visible = b && t >= C.squeeze && t < C.car - .6; arrowW.position.set(X - 1.6, 3.0 + .15 * Math.sin(t * 6), .3);
  puddle.visible = b && t >= C.water && t < C.car - .6; puddle.scale.setScalar(.2 + .8 * eo(seg(t, C.water, C.water + .6)));
  skate.position.set(X + 2, 1.6, .2);
  car.position.set(X + 2.1, 3.1 + 5 * (1 - eo(seg(t, C.car - .6, C.car + .45))), .2); car.rotation.z = .05 * Math.sin(t * 5) * (t > C.car + .45 ? 1 : 0);
  const temp = t < C.cold ? 0 : ss(seg(t, C.cold - .6, C.cold + .4)); thermo.visible = b && t >= C.cold - 1;
  const mh = lerp(2.0, .5, temp); merc.scale.y = mh; merc.position.y = .45 + mh / 2;

  // lattice: locked, then the top layer comes loose, then a sole rolls it like ball bearings
  const wob = ss(seg(t, C.wobble - .3, C.wobble + .8)), soleX = X2 - 6.5 + 13 * ss(seg(t, C.stepOn, C.balls + 1.0));
  mols.forEach(m => { const top = m.j === NY - 1; m.o.material = top && t >= C.topRow ? oTop : oM;
    m.g.position.copy(m.home); m.g.rotation.set(0, m.ry, 0);
    if (top && t >= C.wobble - .3) { m.g.position.x += wob * .12 * Math.sin(t * 7 + m.ph); m.g.position.y += wob * (.07 * Math.sin(t * 9 + m.ph2) + .08); m.g.position.z += wob * .1 * Math.sin(t * 6 + m.ph2);
      m.g.rotation.z = wob * .5 * Math.sin(t * 5 + m.ph); m.g.rotation.x = wob * .4 * Math.sin(t * 4 + m.ph2);
      if (t >= C.stepOn) { const under = clamp(1 - Math.abs(m.g.position.x - soleX) / 2.6); m.g.rotation.z -= (t - C.stepOn) * 6 * under; m.g.position.x += .35 * under; } } });
  topBonds.forEach(m => { m.visible = t < C.above; m.material.opacity = 1; });
  sole.visible = sg === 'C' && t >= C.stepOn; sole.position.set(soleX, TOPY + .55, 0);

  scene.updateMatrixWorld(true);
  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const Pc = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek); if (s.rel) { const mx = M.root.position.x; Pc.x += mx; Lk.x += mx; }
  camera.fov = s.fov || 32; camera.position.copy(Pc); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, .3, C.hookEnd); pop(wrong, t, C.wrong, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.6, 'translateX(-50%)');
  pop(L.up, t, C.slip + .5, 7.4);
  pin(L.shoes, t, C.shoes + .3, C.top, M.head || M.root, 0, -200); pin(L.topL, t, C.top, SEG.B, v3(-7.2, .1, 3), 0, -300);
  pop(L.old, t, C.old, 14.3); pin(L.weight, t, C.squeeze, 14.3, v3(X - 1.6, 3.6, .3), 0, -40); pin(L.melts, t, C.water, 14.3, v3(X - 1.5, 1.6, .8), 0, 70);
  pop(L.car, t, C.car, 17.8); pop(L.minus, t, C.minus, 17.8);
  pin(L.cold, t, C.cold - .4, 20.2, v3(X - 4.2, 4.6, .4), 0, -40); pop(L.still, t, C.cold + .3, 20.2); pop(L.myth, t, 19.0, 20.2);
  pop(L.grid, t, C.grid + .4, 23.5); pin(L.mol, t, C.grid + 1, 23.5, mols[NY * NZ * 4 + 1].g, 0, 120);
  pin(L.topRow, t, C.topRow, SEG.C, v3(X2 - 1.5, TOPY, 1.2), 0, 110); pin(L.above, t, C.above - .3, SEG.C, v3(X2 + .5, TOPY + 1.4, 0), 0, -20);
  pop(L.wob, t, C.wobble, 31.7); pin(L.thin, t, C.layer, 31.7, v3(X2, TOPY, 1.4), 0, 120);
  pop(L.balls, t, C.balls, SEG.E);
  pin(L.small, t, C.small, C.flat, M.root, 0, 90); pin(L.flat, t, C.flat, C.weight, M.root, 0, 90); pin(L.weightF, t, C.weight, C.works - .1, M.root, 0, 90);
  pop(L.works, t, C.works, 43.5); pop(L.hi, t, C.wave, C.slip2 + .2);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
{ const u = [...new Set(S.parts)]; S.parts.length = 0; S.parts.push(...u); }
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
