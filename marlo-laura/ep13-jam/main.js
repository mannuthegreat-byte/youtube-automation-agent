// Marlo & Laura · Ep. 13 · The Traffic Jam From Nowhere. A "phantom" jam needs no crash: one driver brakes a little, the
// driver behind reacts a moment late and brakes harder, the next harder still, until someone stops; the jam then rolls
// backwards against the traffic as a stop-and-go wave (shown here as a ring of 22 toy cars, like the 2008 ring-road
// experiment). Keeping a big gap and driving smoothly soaks the wave up. Marlo's huge gap gets cars squeezing in.
// Sets far apart in one scene: a motorway (x ≈ 0, two lanes along +x) and a studio with the ring of cars (x ≈ 1000).
import * as THREE from 'three';
import { makeStage, toon, tree, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(131);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 1000;
const bump = u => Math.exp(-u * u);

// ── the motorway (x ≈ 0): our lane at z 0, the fast lane at z −3.6, grass, trees, hills
const roadC = document.createElement('canvas'); roadC.width = 512; roadC.height = 128;
{ const g = roadC.getContext('2d'); g.fillStyle = '#545A62'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#F4F1EA'; g.fillRect(0, 6, 512, 5); g.fillRect(0, 117, 512, 5);
  g.fillStyle = '#F4F1EA'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 61, 70, 6); }
const roadTex = new THREE.CanvasTexture(roadC); roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(60, 1); roadTex.colorSpace = THREE.SRGBColorSpace;
const roadM = toon('#FFFFFF').clone(); roadM.map = roadTex;
mesh(new THREE.PlaneGeometry(600, 8.2).rotateX(-Math.PI / 2), roadM, [150, .01, -1.8]);
mesh(new THREE.PlaneGeometry(700, 300).rotateX(-Math.PI / 2), '#6FA055', [150, 0, 0]);
for (const z of [-6.2, 2.6]) mesh(B(600, .35, .12), '#B9BEC4', [150, .35, z]);
for (let i = 0; i < 70; i++) { const side = rnd() < .5 ? -1 : 1, tr = tree(3 + rnd() * 3, rnd() < .5 ? '#4F9A4A' : '#5DAA4F'); tr.position.set(-60 + rnd() * 420, 0, side < 0 ? -10 - rnd() * 30 : 6 + rnd() * 30); scene.add(S.outline(tr)); }
for (let i = 0; i < 6; i++) { const h = mesh(new THREE.SphereGeometry(30 + rnd() * 20, 20, 12), '#86B565', [-40 + i * 70, -18, -95 - rnd() * 20], scene, false); h.scale.y = .6; }

// ── cars (front +x). Marlo's is a little open-top, so we can see them; the rest are boxy hatchbacks.
const tailMat = () => new THREE.MeshBasicMaterial({ color: '#6E1A14' });
function makeCar(col, open = false) {
  const g = new THREE.Group(); g.userData.tail = tailMat();
  if (open) {
    mesh(B(4, .4, 1.8), col, [0, .45, 0], g);
    mesh(B(1.3, .42, 1.8), col, [1.35, .86, 0], g); mesh(B(.9, .4, 1.8), col, [-1.55, .85, 0], g);
    for (const z of [.86, -.86]) mesh(B(1.8, .32, .1), col, [-.2, .8, z], g);
    for (const z of [.42, -.42]) { mesh(B(.6, .1, .6), '#3A3F4A', [-.3, .7, z], g); mesh(B(.14, .7, .6), '#3A3F4A', [-.62, 1.0, z], g); }
    const wheel = mesh(new THREE.TorusGeometry(.17, .03, 8, 20).rotateY(Math.PI / 2), '#2A2A2E', [.38, 1.12, .42], g); wheel.rotation.z = .5;
  } else {
    mesh(B(4, .62, 1.8), col, [0, .62, 0], g); mesh(B(2.5, .7, 1.66), col, [-.45, 1.25, 0], g);
    const gl = new THREE.MeshBasicMaterial({ color: '#BFDDF2' });
    for (const z of [.84, -.84]) mesh(B(2.1, .45, .02), gl, [-.45, 1.3, z], g, false);
    mesh(B(.02, .45, 1.5), gl, [.81, 1.3, 0], g, false); mesh(B(.02, .45, 1.5), gl, [-1.71, 1.3, 0], g, false);
  }
  for (const [x, z] of [[1.25, .9], [1.25, -.9], [-1.25, .9], [-1.25, -.9]]) mesh(new THREE.CylinderGeometry(.36, .36, .26, 18).rotateX(Math.PI / 2), '#2A2A2E', [x, .36, z], g);
  for (const z of [.6, -.6]) { mesh(B(.05, .14, .3), '#FFF4C2', [2.01, .72, z], g, false); mesh(B(.05, .16, .34), g.userData.tail, [-2.01, .78, z], g, false); }
  return g;
}
const brake = (car, on) => car.userData.tail.color.set(on ? '#FF2A1A' : '#6E1A14');
const COLS = ['#D8453A', '#3F7FD0', '#F2C14E', '#7A5FC0', '#E8E4DC', '#3BA37A', '#E58A3A', '#5B6575', '#C44D8F', '#9AC8E8'];
const marloCar = makeCar('#E0592A', true); scene.add(marloCar);
const NA = 14, MI = 7;                         // A: one lane of 14 cars, Marlo's is the 8th from the front
const carsA = []; for (let i = 0; i < NA; i++) { if (i === MI) { carsA.push(marloCar); continue; } const c = makeCar(COLS[i % COLS.length]); scene.add(c); carsA.push(c); }
// A motion: stopped, then each car pulls away a moment after the one in front
const P = tau => tau <= 0 ? 0 : tau < 2.5 ? 1.6 * tau * tau : 10 + 8 * (tau - 2.5);
const xA = (i, t) => (MI - i) * 6.5 + P(t - 5.8 - (i - MI) * .14);
// E motion: Marlo's speed dips each time a car cuts in; cars behind copy his speed a little later
const DT = 1 / 120, E0 = SEG.E - 4, vm = t => 8 - C.brakes.reduce((a, b) => a + 6.2 * bump((t - b) / .32), 0);
const XM = [0]; for (let i = 1; i * DT <= FULL - E0 + 1; i++) XM.push(XM[i - 1] + vm(E0 + i * DT) * DT);
const Xm = t => { const u = clamp((t - E0) / DT, 0, XM.length - 1), i = Math.floor(u), f = u - i; return lerp(XM[i], XM[Math.min(i + 1, XM.length - 1)], f) - 8 * (SEG.E - E0); };
const Xm0 = t => 8 * (t - SEG.E);
const behind = []; for (let k = 1; k <= 8; k++) { const c = S.outline(makeCar(COLS[(k + 3) % COLS.length])); scene.add(c); behind.push(c); }
const lead = makeCar('#3F7FD0'); scene.add(lead);
const CUT = [15.5, 11, 6.5], cutCars = CUT.map((o, j) => { const c = makeCar(['#7A5FC0', '#F2C14E', '#3BA37A'][j]); scene.add(c); return c; });
const fast = []; for (let k = 0; k < 4; k++) { const c = S.outline(makeCar(COLS[(k + 6) % COLS.length])); scene.add(c); fast.push(c); }

// ── the studio (x ≈ 1000): a ring road with 22 toy cars, coloured by speed
mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), '#2E3A57', [X, 0, 0]);
const R = 7, NR = 22, W0 = .36, WAVE = .12, SIG = .38;
mesh(new THREE.RingGeometry(R - .55, R + .55, 96).rotateX(-Math.PI / 2), '#4A5160', [X, .01, 0], scene, false);
for (const r of [R - .55, R + .55]) mesh(new THREE.RingGeometry(r - .04, r + .04, 96).rotateX(-Math.PI / 2), basic('#E8E4DC'), [X, .015, 0], scene, false);
mesh(new THREE.CircleGeometry(R - .6, 64).rotateX(-Math.PI / 2), '#3D7A4A', [X, .012, 0], scene, false);
const ringCars = []; for (let i = 0; i < NR; i++) { const g = new THREE.Group(); g.scale.setScalar(1.4); const m = toon('#3DBB5C').clone();
  mesh(B(.46, .2, .26), m, [0, .14, 0], g); mesh(B(.24, .14, .22), m, [-.04, .3, 0], g); scene.add(g); ringCars.push({ g, m }); }
// the jam: a slow patch that grows, rolls backwards (−θ), and is soaked up at the end
const jamS = t => t < C.jam ? 0 : t < C.brake1 ? .45 * ss(seg(t, C.jam, C.brake1)) : t < C.soak - 2 ? lerp(.45, 1, ss(seg(t, C.brake1, C.stop))) : (1 - ss(seg(t, C.soak - 2, C.soak + .8)));
const PHI0 = 2.9, phi = t => PHI0 - WAVE * Math.max(0, t - C.jam);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const omega = (th, t) => W0 * (1 - .98 * jamS(t) * Math.exp(-(((wrap(th - phi(t)) + .1) / SIG) ** 2)) * .92 / .98);
const RT0 = SEG.B, RN = Math.ceil((SEG.E - RT0) / DT) + 2, TH = [];
{ let th = Array.from({ length: NR }, (_, i) => i / NR * Math.PI * 2 + .05); TH.push(th.slice());
  for (let n = 1; n < RN; n++) { const t = RT0 + n * DT; th = th.map(a => a + omega(a, t) * DT); TH.push(th.slice()); } }
const thAt = (i, t) => { const u = clamp((t - RT0) / DT, 0, RN - 1), n = Math.floor(u), f = u - n; return lerp(TH[n][i], TH[Math.min(n + 1, RN - 1)][i], f); };
const ringPos = (th, r = R) => v3(X + r * Math.cos(th), 0, -r * Math.sin(th));
const enter = t => { let best = 0, bd = 9; for (let i = 0; i < NR; i++) { const d = Math.abs(wrap(thAt(i, t) - phi(t)) + .45); if (d < bd) { bd = d; best = i; } } return best; };
const pick = { b1: enter(C.brake1), b2: enter(C.behind), b3: enter(C.next), b4: enter(C.stop) };
const first = enter(C.jam + .3), gapCar = enter(C.gap - .3);
// the wave arrow: an arc just outside the ring that ends in a cone pointing backwards
const arcM = toon('#FF8A3D');
const arc = mesh(new THREE.TorusGeometry(R + 1.3, .1, 8, 40, .9).rotateX(-Math.PI / 2), arcM, [X, .3, 0]);
const cone = mesh(new THREE.ConeGeometry(.3, .7, 16), arcM, [0, 0, 0]);
const dirA = mesh(new THREE.TorusGeometry(R - 1.6, .07, 8, 40, .9).rotateX(-Math.PI / 2), '#3DBB5C', [X, .3, 0]);
const dirC = mesh(new THREE.ConeGeometry(.22, .5, 16), '#3DBB5C', [0, 0, 0]);

// ── characters: in the car (car-local, front +x) in A and E, by the ring in the studio
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const drive = (dt, P) => { P.armFwdL = 1.15; P.armFwdR = 1.15; P.elbowL = .55; P.elbowR = .55; P.armOutL = .05; P.armOutR = -.05; };
const point = (dt, P) => { P.armFwdR = 1.5; P.elbowR = .25; P.armOutR = .15; };
const SY = .37;
const mTrack = track([
  { t: 0, x: -.3, z: .42, face: 90, y: SY, pose: 'seated', expr: 'annoyed', look: [0, -.1], fn: drive },
  { t: C.go, y: SY, pose: 'seated', expr: 'shocked', look: [0, .1], fn: drive },
  { t: C.go + 1.6, y: SY, pose: 'seated', expr: 'curious', look: [0, 0], fn: drive },
  { t: 8.4, y: SY, pose: 'seated', expr: 'curious', look: [-.6, 0], fn: drive },
  { jump: 1, t: SEG.B, x: X - 2.2, z: 9.4, y: 0, face: 180, pose: 'idle', expr: 'curious', look: [0, -.4] },
  { t: C.jam + .3, x: X - 2.2, z: 9.4, face: 180, pose: 'idle', expr: 'shocked', look: [.4, -.4] },
  { jump: 1, t: SEG.C, x: 30, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.3, z: .42, face: 90, y: SY, pose: 'seated', expr: 'smug', look: [0, 0], fn: drive },
  { t: C.cuts[0], y: SY, pose: 'seated', expr: 'worried', look: [.3, 0], fn: drive },
  { t: C.brakes[0] - .1, y: SY, pose: 'seated', expr: 'shocked', look: [0, 0], fn: drive },
  { t: 47.8, y: SY, pose: 'seated', expr: 'dazed', look: [0, 0], fn: drive },
]);
const lTrack = track([
  { t: 0, x: -.3, z: -.42, face: 90, y: SY, pose: 'seated', expr: 'neutral', look: [0, 0] },
  { t: C.go + .5, y: SY, pose: 'seated', expr: 'happy', look: [.4, 0] },
  { t: 8.4, y: SY, pose: 'seated', expr: 'smug', look: [.6, 0], fn: point },
  { jump: 1, t: SEG.B, x: X + 2.2, z: 9.4, y: 0, face: 180, pose: 'idle', expr: 'smug', look: [0, -.4], fn: point },
  { t: C.cars + .6, x: X + 2.2, z: 9.4, face: 180, pose: 'idle', expr: 'neutral', look: [-.3, -.4] },
  { jump: 1, t: SEG.C, x: 31, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.3, z: -.42, face: 90, y: SY, pose: 'seated', expr: 'neutral', look: [0, 0] },
  { t: C.cuts[1], y: SY, pose: 'seated', expr: 'worried', look: [0, 0] },
  { t: C.brakes[0] - .1, y: SY, pose: 'seated', expr: 'shocked', look: [0, 0] },
  { t: 47.0, y: SY, pose: 'seated', expr: 'annoyed', look: [.6, 0] },
]);

// ── shots (cam / look given relative to Marlo's car in the motorway shots: { rel: 1 })
const SH = [
  { t0: 0, rel: 1, p0: [3.2, 2.45, .25], p1: [3.0, 2.4, .15], l0: [-.3, 1.05, 0], l1: [-.3, 1.05, 0], fov: 46 },
  { t0: SEG.A, p0: [14, 15, 15], p1: [17, 16, 15], l0: [52, 0, -1.5], l1: [54, 0, -1.5], fov: 46 },
  { t0: C.hookEnd, rel: 1, p0: [1.5, 2.2, 10.5], p1: [.5, 2.2, 10.5], l0: [1.5, 1, -.5], l1: [.5, 1, -.5], fov: 42 },
  { t0: 8.3, rel: 1, p0: [3.2, 2.45, .2], p1: [3.0, 2.4, .1], l0: [-.3, 1.05, 0], l1: [-.3, 1.05, 0], fov: 46 },
  { t0: SEG.B, p0: [X, 7, 21], p1: [X, 8.5, 20], l0: [X, 0, 2], l1: [X, 0, 1], fov: 46 },
  { t0: C.same + .9, p0: [X, 30, 15], p1: [X, 31, 14], l0: [X, 0, 3.2], l1: [X, 0, 3.2], fov: 44 },
  { t0: 21.0, jam: 1, p0: [0, 13, 9], p1: [0, 12.5, 8.5], fov: 44 },
  { t0: 29.5, p0: [X, 31, 14], p1: [X, 32, 13], l0: [X, 0, 3.2], l1: [X, 0, 3.2], fov: 44 },
  { t0: SEG.C, p0: [X, 32, 13], p1: [X, 32, 12], l0: [X, 0, 3.2], l1: [X, 0, 3.2], fov: 44 },
  { t0: 36.2, p0: [X, 26, 17], p1: [X, 25, 16], l0: [X, 0, 3], l1: [X, 0, 3], fov: 46 },
  { t0: SEG.E, rel: 1, p0: [5, 8, 26], p1: [6, 8.5, 26], l0: [8, 0, -1], l1: [8, 0, -1.2], fov: 44 },
  { t0: 44.3, rel: 1, p0: [3.2, 2.45, .2], p1: [3.1, 2.4, .15], l0: [-.3, 1.05, 0], l1: [-.3, 1.05, 0], fov: 46 },
  { t0: 46.2, rel: 1, p0: [6, 17, 15], p1: [5, 18, 16], l0: [-22, 0, -1], l1: [-24, 0, -1], fov: 44 },
  { t0: 47.7, rel: 1, p0: [3.2, 2.45, .2], p1: [3.0, 2.4, .1], l0: [-.3, 1.05, 0], l1: [-.3, 1.05, 0], fov: 46 },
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
const hook = el('lb', 'STUCK FOR NO REASON? 😩', 'left:0;right:0;top:250px;font-size:84px');
const banners = [[SEG.B, 'THE RING TEST'], [SEG.C, 'THE FIX'], [SEG.E, 'MARLO TRIES IT']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  min: el('tag', '<span>20 MINUTES</span>'),
  crash: el('pt', '✗ NO CRASH', 'background:#C0392B'), works: el('pt', '✗ NO ROADWORKS', 'background:#C0392B'),
  nothing: el('lb y', 'NOTHING.', 'left:0;right:0;top:330px;font-size:110px'),
  moving: el('lb', 'MOVING AGAIN?!', 'left:0;right:0;top:330px;font-size:96px'),
  tap: el('lb y', '1 TAP ON THE BRAKES 🦶', 'left:0;right:0;top:330px;font-size:76px'),
  cars: el('lb', '22 CARS · 1 CIRCLE', 'left:0;right:0;top:330px;font-size:84px'),
  same: el('pt', 'ALL THE SAME SPEED', 'background:#2DB14F'),
  jam: el('pt', 'JAM!', 'background:#C0392B;font-size:60px'),
  b1: el('pt', 'BRAKES A LITTLE', 'background:#C9A227'), b2: el('pt', 'BRAKES HARDER', 'background:#E07A2E'),
  b3: el('pt', 'HARDER STILL', 'background:#D9532B'), b4: el('pt', 'STOP!', 'background:#C0392B;font-size:56px'),
  wave: el('pt', '← JAM ROLLS BACKWARDS', 'background:#E0702A'), dir: el('pt', 'TRAFFIC →', 'background:#2DB14F'),
  gone: el('lb', 'THE CAUSE? LONG GONE', 'left:0;right:0;top:330px;font-size:80px'), still: el('pt', 'JAM: STILL HERE', 'background:#C0392B'),
  gap: el('lb', 'BIG GAP + SMOOTH', 'left:0;right:0;top:330px;font-size:84px'), gapPt: el('pt', 'BIG GAP', 'background:#2C6FB8'),
  soak: el('lb y', 'WAVE SOAKED UP ✓', 'left:0;right:0;top:450px;font-size:76px'),
  huge: el('pt', 'HUGE GAP 😎', 'background:#2C6FB8'),
  cut: ['1', '2', '3'].map(n => el('pt', n, 'background:#C0392B;font-size:56px')),
  newJam: el('lb', 'A BRAND NEW JAM', 'left:0;right:0;top:330px;font-size:90px'),
  train: el('tag', '<span>🚆 TOMORROW</span>'),
};
const card = el('card', `<h1>PHANTOM JAMS</h1>${['No crash needed.', 'Each driver brakes harder.', 'The jam rolls backwards.', 'Big gap, smooth driving.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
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
  add('road', 0, { d: SEG.B }); add('road', SEG.E, { d: FULL - SEG.E }); add('studio', SEG.B, { d: SEG.E - SEG.B });
  add('horn', 1.6); add('horn', C.cuts[1] + .2); C.brakes.forEach(t => add('squeal', t - .15));
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.crash, C.works, C.nothing, C.go, C.tap, C.cars, C.same, C.jam + .6, C.brake1, C.behind, C.next, C.stop, C.wave, C.gone, C.gap, C.soak, C.bigGap, ...C.cuts, C.newJam, C.train]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.brakes[0] - .2, { d: 1.6 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;
{ const u = [...new Set(S.parts)]; window.DUPS = S.parts.length - u.length; S.parts.length = 0; S.parts.push(...u); }

const place = (car, x, z = 0, yaw = 0) => { car.visible = true; car.position.set(x, 0, z); car.rotation.set(0, yaw, 0); };
const spd = (f, t) => (f(t + .03) - f(t - .03)) / .06;

function render(t) {
  const sg = segOf(t), road = sg === 'A' || sg === 'E';
  if (road) { S.sky('#5FA8E8', '#CFE6F5', '#E8F2F8'); S.sun.intensity = 1.5; S.hemi.intensity = 1.25; S.sun.color.set('#FFF4E0'); scene.fog.color.set('#CFE6F5'); scene.fog.near = 60; scene.fog.far = 260; }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); scene.fog.near = 40; scene.fog.far = 160; }
  S.hemi.color.set('#FFFFFF');

  // motorway traffic
  const all = [...carsA, ...behind, lead, ...cutCars, ...fast]; all.forEach(c => c.visible = false);
  let mx = 0, mv = 0;
  if (sg === 'A') { carsA.forEach((c, i) => { const x = xA(i, t); place(c, x); brake(c, spd(tt => xA(i, tt), t) < 3); }); mx = xA(MI, t); }
  if (sg === 'E') {
    mx = Xm(t); mv = vm(t); place(marloCar, mx); brake(marloCar, mv < 6.5);
    marloCar.rotation.z = -.04 * (8 - mv) / 6.2;
    behind.forEach((c, k) => { const tk = t - (k + 1) * .42; place(c, Xm(tk) - (k + 1) * 6.6); brake(c, vm(tk) < 6.5); });
    place(lead, Xm0(t) + 20.5); brake(lead, false);
    cutCars.forEach((c, j) => { const tj = C.cuts[j], u = ss(seg(t, tj, tj + .7));
      place(c, Xm0(t) + CUT[j] - 4 * (1 - ss(seg(t, tj - 2.5, tj + .5))), lerp(-3.6, 0, u), -.24 * Math.sin(Math.PI * u)); brake(c, false); });
    fast.forEach((c, k) => { place(c, Xm0(t) + 1.6 * (t - SEG.E) - 8 - k * 9, -3.6); brake(c, false); });
  }
  if (road) marloCar.position.x = mx;

  // ring cars
  const jamOn = jamS(t);
  ringCars.forEach(({ g, m }, i) => { g.visible = !road; if (road) return; const th = thAt(i, t), p = ringPos(th); g.position.copy(p); g.rotation.y = th + Math.PI / 2;
    const v = omega(th, t) / W0; m.color.set(i === gapCar && t >= C.gap - .3 && sg === 'C' ? '#3F8FE8' : v > .8 ? '#3DBB5C' : v > .45 ? '#F2C14E' : v > .15 ? '#E8833A' : '#E5483B'); });
  const ph = phi(t), waveOn = !road && t >= C.wave && t < SEG.C + 3;
  arc.visible = cone.visible = waveOn; dirA.visible = dirC.visible = !road && t >= C.wave && t < SEG.C;
  if (waveOn) { arc.rotation.y = ph - .9; const a = ph - .95; cone.position.copy(ringPos(a, R + 1.3)).setY(.3); cone.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(Math.sin(a), 0, Math.cos(a))); }
  if (dirA.visible) { const a0 = ph + 2.4; dirA.rotation.y = a0; const a = a0 + .95; dirC.position.copy(ringPos(a, R - 1.6)).setY(.3); dirC.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(-Math.sin(a), 0, -Math.cos(a))); }

  // characters
  for (const r of [M, La]) { const want = road ? marloCar : scene; if (r.root.parent !== want) want.add(r.root); }
  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  scene.updateMatrixWorld(true);

  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  let Pc, Lk;
  if (s.jam) { const jc = ringPos(ph + .1); Pc = V(s.p0, s.p1, ek).add(jc); Lk = jc.clone(); }
  else { Pc = V(s.p0, s.p1, ek); Lk = V(s.l0, s.l1, ek); if (s.rel) { Pc.x += mx; Lk.x += mx; } }
  camera.fov = s.fov || 32; camera.position.copy(Pc); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, 0, C.crash - .1); pop(L.min, t, 1.3, C.crash - .1);
  pin(L.crash, t, C.crash, C.hookEnd, v3(xA(0, t) + 14, 0, -1.8), 0, -60); pin(L.works, t, C.works, C.hookEnd, v3(xA(0, t) + 26, 0, -1.8), 0, -60);
  pop(L.nothing, t, C.nothing, C.hookEnd);
  pop(L.moving, t, C.go + .2, 8.3); pop(L.tap, t, C.tap, SEG.B);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.6, 'translateX(-50%)');
  pop(L.cars, t, C.cars, C.same + .9); pin(L.same, t, C.same, C.same + 2.6, ringPos(Math.PI / 2, R + 1), 0, -40);
  pin(L.jam, t, C.jam + .6, 21.0, ringPos(ph), 0, -90);
  pin(L.b1, t, C.brake1, C.behind, ringCars[pick.b1].g, 0, -110); pin(L.b2, t, C.behind, C.harder + 1.1, ringCars[pick.b2].g, 0, -110);
  pin(L.b3, t, C.next, C.stop, ringCars[pick.b3].g, 0, -110); pin(L.b4, t, C.stop, 29.5, ringCars[pick.b4].g, 0, -110);
  pin(L.wave, t, C.wave, SEG.C, ringPos(ph - .9, R + 2.6), 0, -60); pin(L.dir, t, C.wave + .5, SEG.C, ringPos(ph + 2.4 + .45, R - 3), 0, 0);
  pop(L.gone, t, C.gone, 36.2); pin(L.still, t, C.gone + .6, 36.2, ringPos(ph), 0, -100);
  pop(L.gap, t, C.gap - .4, C.soak); pin(L.gapPt, t, C.gap, SEG.E, ringCars[gapCar].g, 0, -100); pop(L.soak, t, C.soak, SEG.E);
  pin(L.huge, t, C.bigGap, C.cuts[0] + .3, v3(mx + 10.5, 1.2, 0), 0, -80);
  L.cut.forEach((d, j) => pin(d, t, C.cuts[j] + .5, 44.3, cutCars[j], 0, -110));
  pop(L.newJam, t, C.newJam, 47.7);
  pop(L.train, t, C.train, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
