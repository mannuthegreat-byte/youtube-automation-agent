// Marlo & Laura · Ep. 6 · The Bag That Called Home. How a lost-item tracker tag is found with no GPS, SIM or internet:
// it whispers a short-range radio "I'm here", and passing strangers' phones relay its place, locked, to the owner.
// Two sets far apart in one scene: a city park at dusk (x ≈ 0) and Marlo's living room (x ≈ 100). Times in story.js.
import * as THREE from 'three';
import { makeStage, toon, tree, cloud, W, H, clamp, seg, ss, eio, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(23);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const homeT = t => (t >= 5.6 && t < SEG.B) || (t >= 36.5 && t < 39.8);

// ── park (x ≈ 0): lawn, a path along z ≈ 1.4, the bench with Marlo's bag, trees, lamps
mesh(new THREE.PlaneGeometry(80, 60).rotateX(-Math.PI / 2), '#5E9A55', [0, 0, -10]);
mesh(B(60, .02, 1.6), '#CDBB96', [0, .01, 1.4]);
const bench = new THREE.Group(); bench.position.set(0, 0, -.2); scene.add(bench);
mesh(B(1.8, .07, .5), '#8A5A3A', [0, .48, 0], bench); mesh(B(1.8, .4, .06), '#8A5A3A', [0, .8, -.24], bench);
for (const x of [-.8, .8]) mesh(B(.08, .48, .45), '#3A3F46', [x, .24, 0], bench);
for (const [x, z, h] of [[-3.2, -2.2, 4.2], [3.4, -2.6, 3.6], [-6.5, -4, 4.8], [6.8, -3.5, 4.4], [-1.2, -6, 5], [10, -6, 5], [-10, -5, 4.6]]) { const tr = tree(h, '#4F9A4A'); tr.position.set(x, 0, z); scene.add(S.outline(tr)); }
for (const x of [-4.5, 4.5]) { mesh(new THREE.CylinderGeometry(.05, .07, 3, 10), '#3A3F46', [x, 1.5, .4]); mesh(new THREE.SphereGeometry(.18, 14, 10), basic('#FFE9A8'), [x, 3.05, .4], scene, false); }
const sky1 = cloud(3); sky1.position.set(1.5, 8.5, -8); scene.add(S.outline(sky1));
// the bag, with the tag on its strap
const bag = new THREE.Group(); scene.add(bag);
mesh(B(.42, .5, .24), '#D8453A', [0, .25, 0], bag); mesh(B(.32, .22, .08), '#B8382F', [0, .17, .15], bag);
mesh(new THREE.SphereGeometry(.21, 16, 10, 0, 6.3, 0, 1.6), '#D8453A', [0, .5, 0], bag).scale.set(1, .4, .58);
for (const x of [-.12, .12]) mesh(B(.05, .45, .04), '#7A2A22', [x, .28, -.14], bag);
const tagM = mesh(new THREE.CylinderGeometry(.06, .06, .02, 20).rotateX(Math.PI / 2), '#F7F7F4', [.16, .38, .14], bag);
mesh(new THREE.TorusGeometry(.035, .008, 6, 16), '#B9C1C9', [.16, .45, .14], bag);
const BAG0 = v3(.35, .52, -.15);
// the whisper: two expanding domes
const domeMat = () => new THREE.MeshBasicMaterial({ color: '#4FA8FF', transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide });
const domes = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeMat()); scene.add(S.unline(d)); return d; });
const RANGE = 3.2;
// a beam from a phone up to the cloud
const beams = [0, 1, 2].map(() => { const g = new THREE.Group(); scene.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), basic('#5BE07A', { transparent: true, opacity: .85 })); g.add(S.unline(c)); const dot = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), basic('#5BE07A')); scene.add(S.unline(dot)); return { g, c, dot }; });
function beam(b, a, z, k, on) { b.g.visible = b.dot.visible = on; if (!on) return; const d = z.clone().sub(a), L = d.length(); b.g.position.copy(a).addScaledVector(d, .5); b.g.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); b.c.scale.y = L; b.dot.position.copy(a).addScaledVector(d, k); }

// ── passers-by (simple figures, not Marlo or Laura): a jogger, a dog walker, a cyclist, each with a phone
function person(body, skin, hair) {
  const g = new THREE.Group(); scene.add(g);
  const legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .1, .75, 0); g.add(p); mesh(new THREE.CapsuleGeometry(.07, .55, 4, 8), '#2E3B55', [0, -.37, 0], p); return p; });
  mesh(new THREE.CapsuleGeometry(.2, .4, 6, 12), body, [0, 1.12, 0], g); mesh(new THREE.SphereGeometry(.19, 16, 12), skin, [0, 1.6, 0], g);
  mesh(new THREE.SphereGeometry(.2, 16, 10, 0, 6.3, 0, 1.4), hair, [0, 1.64, -.02], g);
  const ph = mesh(B(.06, .11, .015), '#222', [.22, 1.08, .16], g);
  return { g, legs, ph };
}
const jog = person('#E07AB0', '#C98D6A', '#3A2A20'), walker = person('#7FA7A3', '#E9C2A0', '#9A7B4F'), cyc = person('#F2C230', '#8E5B3E', '#1F1A17');
const dog = new THREE.Group(); scene.add(dog); mesh(B(.45, .2, .2), '#C9A27A', [0, .3, 0], dog); mesh(new THREE.SphereGeometry(.12, 12, 10), '#C9A27A', [.28, .42, 0], dog); for (const x of [-.15, .15]) for (const z of [-.07, .07]) mesh(B(.05, .22, .05), '#A9825A', [x, .11, z], dog);
const bike = new THREE.Group(); scene.add(bike);
for (const x of [-.5, .5]) mesh(new THREE.TorusGeometry(.33, .035, 8, 24), '#2A2A2E', [x, .35, 0], bike);
mesh(B(.9, .05, .05), '#2C8C8A', [0, .62, 0], bike); mesh(B(.05, .4, .05), '#2C8C8A', [-.1, .5, 0], bike);
// each walks the path: x(t) from far left to far right, crossing the bench at x = 0 at time tc
const PASS = [{ p: jog, t0: C.jog0, v: 2.4, z: 1.3, run: 1 }, { p: walker, t0: C.dog0, v: 1.3, z: 1.5 }, { p: cyc, t0: C.bike0, v: 3.2, z: 1.2, bike: 1 }];
PASS.forEach(o => { o.tc = o.t0 + 6 / o.v; });       // starts at x = -6
const passX = (o, t) => -6 + (t - o.t0) * o.v;

// ── living room (x ≈ 100), evening
const X = 100;
mesh(B(8, .1, 6), '#B98B5E', [X, -.05, 0]); noShadow(mesh(B(8, 3, .1), '#E7D7B9', [X, 1.5, -1.8]));
mesh(B(1.4, 1.1, .06), '#FFFFFF', [X - 1.8, 1.7, -1.74]); mesh(B(1.25, .95, .04), basic('#2B3E66'), [X - 1.8, 1.7, -1.71], scene, false);
mesh(B(2.2, .45, .8), '#5E7FA8', [X + .6, .3, -1.25]); mesh(B(2.2, .55, .2), '#4E6B8F', [X + .6, .78, -1.6]); for (const x of [-.5, 1.7]) mesh(B(.2, .65, .8), '#4E6B8F', [X + x, .38, -1.25]);
mesh(B(2.4, .02, 1.6), '#D8453A', [X + .3, .01, -.4]);
mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 8), '#3A3F46', [X - .9, .8, -1.4]); mesh(new THREE.ConeGeometry(.25, .3, 16, 1, true), '#F2C230', [X - .9, 1.7, -1.4]);

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const mPhone = mesh(B(.07, .13, .015), '#222', [0, -.05, .06], M.arms.R.hand); mesh(B(.06, .11, .005), basic('#9FE7FF'), [0, 0, .01], mPhone, false);
const look = (dt, P) => { P.armFwdR = 1.15; P.elbowR = 1.45; P.armOutR = -.15; P.twistR = .3; P.headPitch = .3; };
const mTrack = track([
  { t: 0, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: 5.6, x: X - .5, z: -.3, face: 20, pose: 'panic', expr: 'shocked', look: [0, .3] },
  { t: C.map - .3, pose: 'idle', expr: 'worried', look: [0, -.6], fn: look },
  { t: C.gps, pose: 'idle', expr: 'smug', look: [.6, 0], fn: (dt, P) => { P.armFwdL = 2.6; P.elbowL = .3; P.armOutL = .1; look(dt, P); } },
  { t: 12.0, pose: 'idle', expr: 'curious', look: [.6, 0], fn: look },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: 36.5, x: X - .5, z: -.3, face: 15, pose: 'idle', expr: 'happy', look: [0, -.6], fn: look },
  { jump: 1, t: 39.8, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.walk0, x: -3.2, z: 1.3, face: 90, pose: 'idle', expr: 'curious', look: [0, -.4], fn: look },
  { t: C.pick - .6, x: .35, z: .35, face: 180, pose: 'idle', expr: 'happy', look: [0, -.4], fn: look },
  { t: C.pick, x: .35, z: .35, face: 170, pose: 'crouchReach', expr: 'happy', look: [0, -.4] },
  { t: C.pick + .7, x: .35, z: .35, face: 20, pose: 'hold', expr: 'grin', look: [0, .1], fn: (dt, P) => { P.armFwdL = .2; } },
  { t: 49.6, pose: 'shrug', expr: 'grin', look: [.6, 0] },
  { t: C.card, pose: 'shrug', expr: 'smug', look: [.6, 0] },
]);
const lTrack = track([
  { t: 0, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: 5.6, x: X + .55, z: -1.2, face: -10, y: .17, pose: 'seated', expr: 'neutral', look: [-.6, 0] },
  { t: C.gps + .4, y: .17, pose: 'seated', expr: 'smug', look: [-.6, 0], fn: (dt, P) => { P.armFwdL = .55; P.elbowL = 1.95; P.twistL = .9; P.armFwdR = .55; P.elbowR = 1.95; P.twistR = .9; } },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, y: 0, pose: 'idle' },
  { jump: 1, t: 36.5, x: X + .55, z: -1.2, face: -10, y: .17, pose: 'seated', expr: 'happy', look: [-.6, 0] },
  { jump: 1, t: 39.8, x: 31, z: 0, face: 0, y: 0, pose: 'idle' },
  { jump: 1, t: C.walk0, x: -4.0, z: 1.5, face: 90, y: 0, pose: 'idle', expr: 'neutral', look: [.4, 0] },
  { t: C.pick - .4, x: -.6, z: .7, face: 60, pose: 'idle', expr: 'neutral', look: [.5, 0] },
  { t: C.pick, pose: 'crossed', expr: 'neutral', look: [.6, 0] },
  { t: 51.1, pose: 'crossed', expr: 'smug', look: [.3, 0] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [1.4, 1.3, 3.2], p1: [1.0, 1.05, 2.3], l0: [.2, .6, -.2], l1: [.3, .6, -.2], fov: 40 },
  { t0: 5.6, p0: [X + .1, 1.5, 3.6], p1: [X + .05, 1.45, 3.2], l0: [X, 1.0, -.8], l1: [X, 1.0, -.8], fov: 46 },
  { t0: C.map - .3, p0: [X - .1, 1.45, 2.4], p1: [X - .1, 1.42, 2.2], l0: [X - .05, 1.1, -.3], l1: [X - .05, 1.1, -.3], fov: 44 },
  { t0: C.gps - .2, p0: [X + .1, 1.4, 3.3], p1: [X + .05, 1.35, 3.0], l0: [X, 1.0, -.8], l1: [X, 1.0, -.8], fov: 44 },
  { t0: SEG.B, p0: [1.4, 1.0, 2.6], p1: [1.25, .95, 2.3], l0: [.35, .55, -.15], l1: [.35, .55, -.15], fov: 38 },
  { t0: 17.7, p0: [0, 4.0, 9.5], p1: [0, 3.6, 8.6], l0: [0, .6, 0], l1: [0, .6, 0], fov: 44 },
  { t0: 21.7, p0: [.4, 1.5, 6.6], p1: [.6, 1.5, 6.1], l0: [-.6, 1.0, .6], l1: [.3, 1.1, .6], fov: 50 },
  { t0: 24.1, p0: [0, 2.2, 9], p1: [0, 2.6, 9.5], l0: [.5, 3.5, -2], l1: [.5, 4.0, -2], fov: 56 },
  { t0: 28.4, p0: [0, 3.2, 10.5], p1: [0, 3.0, 9.8], l0: [0, 1.5, 0], l1: [0, 1.5, 0], fov: 52 },
  { t0: SEG.C, p0: [1.5, 6.6, 4], p1: [1.5, 7.0, 3.2], l0: [1.5, 8.2, -8], l1: [1.5, 8.4, -8], fov: 46 },
  { t0: 36.5, p0: [X - .1, 1.45, 2.4], p1: [X - .1, 1.42, 2.2], l0: [X - .05, 1.1, -.3], l1: [X - .05, 1.1, -.3], fov: 44 },
  { t0: 39.8, p0: [1.3, 1.1, 2.2], p1: [1.2, 1.05, 2.0], l0: [.4, .75, -.1], l1: [.4, .75, -.1], fov: 36 },
  { t0: 42.7, p0: [0, 2.6, 8.4], p1: [0, 2.4, 7.8], l0: [0, 1.0, 0], l1: [0, 1.0, 0], fov: 46 },
  { t0: SEG.E, p0: [1.2, 1.5, 5.6], p1: [.9, 1.4, 4.8], l0: [.2, 1.0, .6], l1: [.9, .9, .3], fov: 50 },
  { t0: C.pick - .4, p0: [2.0, 1.35, 3.4], p1: [1.8, 1.3, 3.1], l0: [-.3, .9, .3], l1: [-.3, .9, .3], fov: 46 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:600px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 52px/1 "Lilita";color:#fff;background:#221B18;border-radius:16px;padding:12px 18px 8px;white-space:nowrap}
.phone{position:absolute;left:560px;top:260px;width:470px;height:860px;background:#1D1D22;border:10px solid #221B18;border-radius:60px;padding:22px;box-sizing:border-box;transform-origin:50% 100%}
.scr{position:relative;width:100%;height:100%;border-radius:40px;overflow:hidden;background:#CFE8C9}
.scr .rd{position:absolute;background:#FFFFFF}.scr .pk{position:absolute;left:150px;top:300px;width:180px;height:200px;background:#7CC46A;border-radius:24px}
.scr .pin{position:absolute;left:205px;top:330px;font-size:90px;line-height:1}.scr .cap{position:absolute;left:0;right:0;bottom:0;background:#FFFDF6;padding:22px 20px 26px;font:400 40px/1.2 "Lilita";color:#221B18;text-align:center}
.scr .cap small{display:block;font-size:30px;color:#6c6158}
.scr .arr{position:absolute;inset:0;background:#2C8C8A;display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 120px/1 "Lilita";color:#fff}.scr .arr b{font-weight:400;font-size:250px;line-height:1}
.alert{position:absolute;left:90px;right:90px;top:330px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:26px 30px;font:400 50px/1.2 "Lilita";color:#221B18;transform-origin:50% 0}.alert b{color:#D8453A;font-weight:400}.alert small{display:block;font-size:36px;color:#6c6158;margin-top:8px}
.code{position:absolute;font:700 64px/1 "Inter";color:#fff;background:#221B18;border-radius:16px;padding:14px 22px;letter-spacing:4px}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:48px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const roads = [[0, 120, 460, 28], [0, 560, 460, 28], [100, 0, 28, 900], [360, 0, 28, 900], [0, 700, 460, 20]].map(([x, y, w, h]) => `<div class="rd" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`).join('');
const phoneUI = el('phone', `<div class="scr">${roads}<div class="pk"></div><div class="pin">📍</div><div class="cap">MARLO'S BAG<small id="seen">Park bench · just now</small></div><div class="arr" id="arr"><b>←</b>2 m</div></div>`);
const seen = phoneUI.querySelector('#seen'), arr = phoneUI.querySelector('#arr');
const hook = el('lb', 'NO GPS. NO SIM.<br><span style="color:#FFD23F">NO INTERNET.</span>', 'left:0;right:0;top:230px;font-size:100px;-webkit-text-stroke:16px #221B18');
const hook2 = el('lb', 'SO HOW WAS IT FOUND?', 'left:0;right:0;top:470px;font-size:68px');
const tease = el('tag', '<span>FOUND BY STRANGERS</span>');
const banners = [[SEG.B, 'HOW IT WORKS'], [SEG.C, 'BUT IS IT SAFE?'], [SEG.E, 'FOUND IT']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  gps: el('lb', 'GPS INSIDE? <span style="color:#FF6B5B">✗</span>', 'left:0;right:0;top:330px;font-size:84px'),
  here: el('lb y', '"I\'M HERE" 📡', 'left:0;right:0;top:330px;font-size:92px'),
  every: el('lb', 'EVERY FEW SECONDS', 'left:0;right:0;top:450px;font-size:64px'),
  range: el('lb', 'SHORT RANGE ONLY', 'left:0;right:0;top:330px;font-size:84px'),
  heard: el('pt', 'HEARD IT!', 'background:#2DB14F'),
  sent: el('lb', 'TAG + <span style="color:#5BE07A">HER LOCATION</span> → ☁', 'left:0;right:0;top:330px;font-size:70px'),
  never: el('lb y', 'SHE NEVER KNEW', 'left:0;right:0;top:450px;font-size:76px'),
  count: el('lb', 'REPORTS: <span id="n">1</span>', 'left:0;right:0;top:330px;font-size:84px'),
  lock: el('lb', '🔒 LOCKED', 'left:0;right:0;top:330px;font-size:100px'),
  noRead: el('lb', 'STRANGERS: <span style="color:#FF6B5B">???</span>', 'left:0;right:0;top:470px;font-size:72px'),
  key: el('lb', '🔑 ONLY MARLO\'S PHONE', 'left:0;right:0;top:120px;font-size:72px'),
  codeL: el('lb y', 'THE CODE KEEPS CHANGING', 'left:0;right:0;top:250px;font-size:70px'),
};
const nEl = L.count.querySelector('#n');
const code = el('code', '7F3A-21C9');
const alertC = el('alert', '⚠️ <b>Unknown tag</b> moving with you<small>Your phone checks for this</small>');
const card = el('card', `<h1>HOW IT FOUND<small>MARLO'S BAG</small></h1>${['The tag whispers: "I\'m here."', 'Passing phones hear it.', 'They send its place, locked.', 'Only Marlo\'s phone has the key.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
const HEX = '0123456789ABCDEF';
const codeAt = k => { let s = '', r = (k * 2654435761) >>> 0; for (let i = 0; i < 8; i++) { s += HEX[(r >>> (i * 4)) & 15]; if (i === 3) s += '-'; } return s; };

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('park', 0, { d: 5.6 }); add('park', SEG.B, { d: 36.5 - SEG.B }); add('park', 39.8, { d: 42.7 - 39.8 }); add('park', 42.7, { d: FULL - 42.7 });
  for (let t = .6; t < 5.4; t += 1.6) add('ping', t);
  for (let t = C.whisper; t < 21.4; t += 1.6) add('ping', t);
  add('gasp', 5.7); add('map', C.map); add('room', 5.6, { d: SEG.B - 5.6 }); add('room', 36.5, { d: 3.3 });
  for (const o of PASS) { const a = o.t0, b = o.t0 + 12 / o.v; if (o.bike) add('bike', a, { d: b - a }); else for (let t = a; t < b; t += o.run ? .32 : .5) add('step', t, { who: o.run ? 'run' : 'walk' }); }
  add('bark', PASS[1].tc - .4); add('bell', C.bike0 + 1.4);
  for (const o of PASS) add('relay', o.tc - .2);
  add('lock', C.lock + .2); add('key', C.key + .2); for (let t = C.code; t < 42.6; t += .5) add('blip', t); add('alert', C.warn);
  for (let t = C.walk0; t < C.pick - .6; t += .5) add('step', t, { who: 'walk' });
  add('found', C.arrow); add('zip', C.pick + .2);
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.gps, C.whisper + .2, C.range + .2, C.heard, C.sent, C.never, 28.6, C.lock + .2, 36.9, C.code + .2, C.warn + .2]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.heard - .1, { d: 1.2 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), home = homeT(t);
  if (home) { S.sky('#2B3E66', '#2B3E66', '#2B3E66'); S.sun.intensity = 1.3; S.hemi.intensity = 1.3; S.sun.color.set('#FFE6C4'); }
  else { S.sky('#5E7FBF', '#F2B880', '#F7C99A'); S.sun.intensity = 1.5; S.hemi.intensity = 1.25; S.sun.color.set('#FFD9A8'); }
  scene.fog.color.set(home ? '#2B3E66' : '#F2C49A'); scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');

  // the bag: on the bench, then in Marlo's hand
  // passers-by
  for (const o of PASS) {
    const x = passX(o, t), on = x > -6.5 && x < 7; o.p.g.visible = on; if (!on) { if (o.bike) bike.visible = false; if (o === PASS[1]) dog.visible = false; continue; }
    o.p.g.position.set(x, o.bike ? .25 : 0, o.z); o.p.g.rotation.y = Math.PI / 2;
    const sw = Math.sin((t - o.t0) * (o.run ? 11 : 7)); o.p.legs.forEach((l, i) => l.rotation.x = (i ? 1 : -1) * sw * (o.bike ? .6 : o.run ? .7 : .45));
    o.p.g.position.y += o.run ? .04 * Math.abs(sw) : 0;
    if (o.bike) { bike.visible = true; bike.position.set(x, 0, o.z); bike.children.forEach((c, i) => { if (i < 2) c.rotation.z = -t * 9; }); }
    if (o === PASS[1]) { dog.visible = true; dog.position.set(x + .8, .02 * Math.abs(Math.sin(t * 14)), o.z + .45); }
    o.p.ph.material = toon(Math.abs(x) < RANGE ? '#9FE7FF' : '#222');
  }
  if (!PASS[2].p.g.visible) bike.visible = false;
  // whisper domes
  const pinging = sg !== 'E' && !home;
  domes.forEach((d, i) => { const k = (((t + i * .8) % 1.6) / 1.6); d.visible = pinging; d.scale.setScalar(.05 + RANGE * eo(k)); d.position.copy(BAG0).add(v3(-.19, -.14, .29)).setY(.02); d.material.opacity = .32 * (1 - k); });
  // beams: a passer-by's phone → the cloud
  const cl = v3(1.5, 8.2, -8);
  PASS.forEach((o, i) => { const dt = t - o.tc + .2, on = dt > 0 && dt < 3.4 && !home; beam(beams[i], on ? wp(o.p.ph) : cl, cl, clamp(dt / 1.4), on); });

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  const holding = t >= C.pick + .35 && sg === 'E';
  scene.updateMatrixWorld(true);
  if (holding) { bag.position.copy(wp(M.arms.R.hand)).add(v3(0, -.45, .05)); bag.rotation.set(0, 0, 0); } else { bag.position.copy(BAG0); bag.rotation.set(0, .2, 0); }
  const phoneOut = !!(mTrack.findLast(k => k.t <= t)?.fn === look) || (t >= C.gps && t < SEG.B);
  mPhone.visible = phoneOut && M.root.visible;

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, 0, C.hookEnd); pop(hook2, t, 1.6, C.hookEnd); pop(tease, t, 2.6, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.8, 'translateX(-50%)');
  const PW = [[C.map, C.gps - .2], [36.6, 39.8], [C.arrow, C.pick - .3]], pw = PW.find(([a, b]) => t >= a && t < b) || [999, 0];
  pop(phoneUI, t, pw[0], pw[1]);
  arr.style.display = t >= C.arrow ? 'flex' : 'none';
  if (t >= C.arrow) arr.innerHTML = `<b>←</b>${Math.max(1, Math.round(2 + 2.2 * (1 - seg(t, C.arrow, C.pick - .4))))} m`;
  seen.textContent = t < 30 ? 'Park bench · just now' : 'Park bench · 3 reports';
  pop(L.gps, t, C.gps, SEG.B);
  pop(L.here, t, C.whisper + .2, 17.6); pop(L.every, t, C.whisper + .9, 17.6); pop(L.range, t, C.range + .2, 21.6);
  pop(L.heard, t, C.heard, C.sent); if (t >= C.heard && t < C.sent) { const [x, y] = proj(wp(jog.ph)); L.heard.style.left = (x - 140) + 'px'; L.heard.style.top = (y - 160) + 'px'; }
  pop(L.sent, t, C.sent, 28.3); pop(L.never, t, C.never, 28.3);
  pop(L.count, t, 28.6, SEG.C); nEl.textContent = t < PASS[1].tc + 1 ? 1 : t < PASS[2].tc + 1 ? 2 : 3;
  pop(L.lock, t, C.lock + .2, 36.5); pop(L.noRead, t, C.lock + 1.4, 36.5);
  pop(L.key, t, 36.9, 39.8);
  pop(L.codeL, t, C.code + .2, 42.7); pop(code, t, C.code, 42.7, 'translate(-50%,-50%)');
  if (t >= C.code && t < 42.7) { const [x, y] = proj(wp(tagM)); code.style.left = x + 'px'; code.style.top = (y - 130) + 'px'; code.textContent = codeAt(Math.floor((t - C.code) * 2) + 3); }
  pop(alertC, t, C.warn + .2, SEG.E);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
