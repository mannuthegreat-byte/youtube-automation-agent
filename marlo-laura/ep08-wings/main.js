// Marlo & Laura · Ep. 8 · Held Up by Thin Air. How wings hold up a plane: the wing meets the air tilted up a little and
// shoves a lot of air downward, so the air pushes it up (lift); the air over the curved top also speeds up and its
// pressure drops. Engines only push forward; with all of them off, a jet glides. The fix: bend the paper plane's back
// edges up. Sets far apart in one scene: the park (x ≈ 0), a giant wing in a wind studio (x ≈ 100), the sky (x ≈ 200).
import * as THREE from 'three';
import { makeStage, toon, tree, cloud, W, H, clamp, seg, ss, eo, eio, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(53);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : t >= SEG.A ? 'A' : 'H';
const X = 100, X2 = 200, ALT = 60;

// ── park (x ≈ 0)
mesh(new THREE.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), '#5E9A55', [3, 0, -10]);
mesh(B(60, .02, 1.6), '#CDBB96', [3, .01, 1.6]);
for (const [x, z, h] of [[-3.4, -2.6, 4.2], [4.2, -3.2, 3.8], [-7, -4.5, 4.8], [9.5, -3.6, 4.4], [1.2, -7, 5], [13, -6, 5], [-11, -5, 4.6], [7, -9, 5.2]]) { const tr = tree(h, '#4F9A4A'); tr.position.set(x, 0, z); scene.add(S.outline(tr)); }
const flagPole = mesh(new THREE.CylinderGeometry(.04, .05, 3.2, 10), '#B9C1C9', [-2.4, 1.6, -1.6]);
const flag = mesh(B(.7, .45, .02), '#2C8C8A', [-2.04, 2.95, -1.6]);
for (const [x, y, s] of [[-4, 9, 3], [6, 10, 3.6]]) { const c = cloud(s); c.position.set(x, y, -12); scene.add(S.outline(c)); }

// the paper plane: nose along +x; two back flaps that Laura bends up
function paperPlane(s = 1) {
  const g = new THREE.Group(); scene.add(g);
  const tri = pts => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.computeVertexNormals(); return geo; };
  const mat = new THREE.MeshToonMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, gradientMap: toon('#fff').gradientMap });
  for (const k of [1, -1]) mesh(tri([[.22, 0, 0], [-.13, 0, 0], [-.13, 0, .15 * k]]), mat, [0, 0, 0], g);
  mesh(tri([[.22, 0, 0], [-.18, 0, 0], [-.18, -.06, 0]]), mat, [0, 0, 0], g);
  const flaps = [1, -1].map(k => { const p = new THREE.Group(); p.position.set(-.13, 0, 0); g.add(p); mesh(tri([[0, 0, .03 * k], [-.05, 0, .03 * k], [-.05, 0, .15 * k], [0, 0, .03 * k], [-.05, 0, .15 * k], [0, 0, .15 * k]]), mat, [0, 0, 0], p); return p; });
  g.scale.setScalar(s);
  return { g, flaps };
}
const pp = paperPlane(1.25);

// ── the wind studio (x ≈ 100): a giant wing seen end-on; air flows left to right past it
mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), '#33405E', [X, -1.6, 0]);
const foil = new THREE.Shape();
{ const N = 40, c = 3, up = [], lo = [];
  for (let i = 0; i <= N; i++) { const x = (1 - Math.cos(i / N * Math.PI)) / 2, yt = 5 * .18 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1015 * x ** 4), cam = .16 * x * (1 - x); up.push([x * c, (cam + yt) * c]); lo.push([x * c, (cam - yt * .6) * c]); }
  foil.moveTo(...up[0]); up.forEach(p => foil.lineTo(...p)); lo.reverse().forEach(p => foil.lineTo(...p)); }
const wing = new THREE.Group(); wing.position.set(X - .2, 1.2, 0); scene.add(wing);
const foilM = mesh(new THREE.ExtrudeGeometry(foil, { depth: 2.4, bevelEnabled: false }).translate(-1.5, 0, -2.4), '#E9ECEF', [0, 0, 0], wing);
mesh(new THREE.ExtrudeGeometry(foil, { depth: .02, bevelEnabled: false }).translate(-1.5, 0, 0), '#2C8C8A', [0, 0, .001], wing, false);
wing.traverse(o => { if (o.isMesh) o.castShadow = false; });

// ── the sky (x ≈ 200): a jet; a cloud layer below it at cruise
function jet() {
  const g = new THREE.Group(); scene.add(g);
  mesh(new THREE.CylinderGeometry(.36, .36, 5.2, 24).rotateZ(Math.PI / 2), '#F4F6F8', [0, 0, 0], g);
  mesh(new THREE.SphereGeometry(.36, 20, 14).scale(1.8, 1, 1), '#F4F6F8', [2.6, 0, 0], g);
  mesh(new THREE.ConeGeometry(.36, 1.4, 24).rotateZ(Math.PI / 2), '#F4F6F8', [-3.2, .08, 0], g);
  mesh(B(.5, .08, .02), basic('#2B3E66'), [2.9, .14, .33], g, false);
  for (let i = 0; i < 10; i++) mesh(new THREE.CircleGeometry(.05, 10), basic('#2B3E66'), [1.9 - i * .42, .12, .361], g, false);
  const wGeo = new THREE.BoxGeometry(1.1, .07, 3.6); for (const k of [1, -1]) { const w = mesh(wGeo, '#DDE2E7', [-.1, -.15, k * 1.9], g); w.rotation.y = k * -.35; }
  const eng = []; for (const k of [1, -1]) { const e = mesh(new THREE.CylinderGeometry(.2, .18, .8, 16).rotateZ(Math.PI / 2), '#9AA3AC', [.3, -.4, k * 1.35], g); eng.push(e); }
  mesh(B(1.0, 1.1, .06), '#2C8C8A', [-3.1, .65, 0], g).rotation.z = .5;
  for (const k of [1, -1]) mesh(B(.6, .05, 1.3), '#DDE2E7', [-3.3, .1, k * .65], g);
  return { g, eng };
}
const J = jet();
const puffs = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false })); m.userData = { ph: i / 16, k: i % 2 }; scene.add(S.unline(m)); puffs.push(m); }
const sea = []; for (let i = 0; i < 14; i++) { const c = cloud(2 + rnd() * 2); c.userData = { x: rnd() * 80 - 40, z: -4 - rnd() * 14, y: ALT - 6 - rnd() * 3 }; scene.add(S.outline(c)); sea.push(c); }
const hookClouds = []; for (const [x, y, z, s] of [[-6, 9, -10, 3], [7, 11, -14, 3.5]]) { const c = cloud(s); c.position.set(X2 + x, y, z); scene.add(S.outline(c)); hookClouds.push(c); }
mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), '#6FA35F', [X2, 0, -20]);

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const throwFn = a => (dt, P) => { const k = clamp(dt / .35); P.armFwdR = lerp(2.6, 1.3, k); P.elbowR = lerp(1.6, .1, k); P.armOutR = .1; P.lean = .1 * k; };
const mTrack = track([
  { t: 0, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.A, x: -.45, z: .1, face: 70, pose: 'idle', expr: 'happy', look: [.5, 0], fn: (dt, P) => { P.armFwdR = 2.6; P.elbowR = 1.6; P.armOutR = .1; } },
  { t: C.throw, pose: 'idle', expr: 'grin', look: [.5, 0], fn: throwFn() },
  { t: C.crash, face: 40, pose: 'idle', expr: 'shocked', look: [.8, -.5] },
  { t: C.up, face: 20, pose: 'pointUp', expr: 'smug', look: [0, .15] },
  { t: C.fwd, face: 35, pose: 'idle', expr: 'curious', look: [.7, 0] },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.45, z: .1, face: 35, pose: 'idle', expr: 'curious', look: [.7, -.1] },
  { t: C.throw2 - .5, face: 70, pose: 'idle', expr: 'happy', look: [.5, 0], fn: (dt, P) => { P.armFwdR = 2.6; P.elbowR = 1.6; P.armOutR = .1; } },
  { t: C.throw2, pose: 'idle', expr: 'grin', look: [.5, .1], fn: throwFn() },
  { t: C.smug, face: 20, pose: 'pointUp', expr: 'smug', look: [0, .15] },
  { t: C.nowind, pose: 'shrug', expr: 'grin', look: [.6, 0] },
]);
const lTrack = track([
  { t: 0, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.A, x: .8, z: -.4, face: -35, pose: 'idle', expr: 'neutral', look: [-.6, 0] },
  { t: C.crash, pose: 'crossed', expr: 'neutral', look: [.2, -.4] },
  { t: C.fwd, pose: 'point', expr: 'smug', look: [-.2, 0] },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: .8, z: -.4, face: -20, pose: 'hold', expr: 'neutral', look: [0, -.55] },
  { t: C.throw2 - .5, face: -35, pose: 'crossed', expr: 'neutral', look: [-.5, 0] },
  { t: C.throw2 + .4, face: -10, pose: 'crossed', expr: 'neutral', look: [.6, 0] },
  { t: C.smug, face: -35, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.nowind, pose: 'crossed', expr: 'smug', look: [-.6, .05] },
]);

// the paper plane's flights: a nosedive, then (after the fix) a long glide across the park
const hand = () => { const p = v3(0, 0, 0); M.arms.R.hand.getWorldPosition(p); return p; };
function flight(t) {
  if (t >= C.throw && t < SEG.B) { const u = clamp((t - C.throw) / (C.crash - C.throw)), a = v3(-.35, 1.55, .25); return { p: v3(a.x + 1.7 * u, Math.max(.05, a.y + .4 * u - 1.9 * u * u), a.z + .2 * u), pitch: -1.3 * u, roll: .4 * u }; }
  if (t >= C.throw2 && t < FULL) { const u = clamp((t - C.throw2) / (C.land - C.throw2)), a = v3(-.35, 1.55, .25); return { p: v3(a.x + 9 * eo(u) * 1.0, a.y + .5 * Math.sin(u * Math.PI) - 1.45 * u ** 3, a.z + .4 * u), pitch: .12 - .3 * u, roll: .05 * Math.sin(u * 6) }; }
  return null;
}

// ── shots
const SH = [
  { t0: 0, p0: [X2 - 2, 1.0, 9], p1: [X2 - 1.4, 1.1, 8.6], l0: [X2, 5.2, 0], l1: [X2 - .6, 5.4, 0], fov: 52 },
  { t0: SEG.A, p0: [.15, 1.45, 4.6], p1: [.3, 1.35, 4.2], l0: [.15, .9, 0], l1: [.3, .8, 0], fov: 48 },
  { t0: C.up - .1, p0: [.2, 1.45, 3.7], p1: [.2, 1.42, 3.4], l0: [.17, 1.1, -.2], l1: [.17, 1.1, -.2], fov: 48 },
  { t0: SEG.B, p0: [X + .1, 1.4, 8.2], p1: [X + .05, 1.35, 7.6], l0: [X + .05, 1.35, 0], l1: [X + .05, 1.35, 0], fov: 44 },
  { t0: SEG.C, p0: [X2 + 1.5, ALT + 1.6, 13], p1: [X2 + 1, ALT + 1.4, 12], l0: [X2, ALT, 0], l1: [X2, ALT, 0], fov: 46 },
  { t0: C.off, p0: [X2 + 4, ALT + .8, 13], p1: [X2 + 3, ALT + .3, 12.5], l0: [X2, ALT - .3, 0], l1: [X2, ALT - .6, 0], fov: 48 },
  { t0: SEG.E, p0: [.75, 1.3, 1.9], p1: [.75, 1.28, 1.65], l0: [.85, 1.05, -.3], l1: [.85, 1.05, -.3], fov: 40 },
  { t0: C.throw2 - .6, p0: [.4, 1.5, 4.2], p1: [.4, 1.5, 4.2], l0: [.3, 1.2, 0], l1: [.3, 1.2, 0], fov: 50, follow: 1 },
  { t0: C.smug, p0: [.2, 1.45, 3.7], p1: [.2, 1.42, 3.4], l0: [.17, 1.1, -.2], l1: [.17, 1.1, -.2], fov: 48 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:600px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 52px/1 "Lilita";color:#fff;background:#221B18;border-radius:16px;padding:12px 18px 8px;white-space:nowrap}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:48px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const NS = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
const pathEl = (stroke, w, dash) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if (dash) p.setAttribute('stroke-dasharray', dash); svg.appendChild(p); return p; };
// streamlines: a soft outline plus a dashed line whose dashes run with the air
const flows = []; for (let i = 0; i < 9; i++) flows.push({ o: pathEl('rgba(34,27,24,.35)', 16), c: pathEl('#BFE6FF', 8, '34 26'), h: -1.4 + i * .35 });
// a big arrow drawn between two screen points
function arrowEl(col) { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', col); p.setAttribute('stroke', '#221B18'); p.setAttribute('stroke-width', 8); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p); return p; }
function arrowAt(p, a, b, w = 34, on = true) {
  if (!on) { p.setAttribute('d', ''); return; }
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, hl = Math.min(L * .45, w * 2.2), hw = w * 1.6;
  const q = [[a[0] + nx * w / 2, a[1] + ny * w / 2], [b[0] - ux * hl + nx * w / 2, b[1] - uy * hl + ny * w / 2], [b[0] - ux * hl + nx * hw, b[1] - uy * hl + ny * hw], b, [b[0] - ux * hl - nx * hw, b[1] - uy * hl - ny * hw], [b[0] - ux * hl - nx * w / 2, b[1] - uy * hl - ny * w / 2], [a[0] - nx * w / 2, a[1] - ny * w / 2]];
  p.setAttribute('d', 'M' + q.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L') + ' Z');
}
const aDown = arrowEl('#4FA8FF'), aLift = arrowEl('#5BE07A'), aThrust = arrowEl('#FF9A3D'), aLift2 = arrowEl('#5BE07A'), aUp = arrowEl('#FF6B5B');
const hook = el('lb', '400 TONNES<br><span style="color:#FFD23F">ON THIN AIR?</span>', 'left:0;right:0;top:230px;font-size:104px;-webkit-text-stroke:16px #221B18');
const tease = el('tag', '<span>A PAPER PLANE EXPLAINS IT</span>');
const banners = [[SEG.B, 'HOW IT WORKS'], [SEG.C, 'THE ENGINES?'], [SEG.E, 'THE FIX']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  rock: el('lb', 'DROPPED LIKE A ROCK', 'left:0;right:0;top:330px;font-size:84px'),
  up: el('lb', 'ENGINES PUSH UP?', 'left:0;right:0;top:330px;font-size:90px'),
  no: el('lb', '<span style="color:#FF6B5B">✗</span>', 'left:0;right:0;top:450px;font-size:120px'),
  fwd: el('lb y', 'ENGINES PUSH FORWARD →', 'left:0;right:0;top:470px;font-size:76px'),
  wing: el('lb y', 'THE WING', 'left:0;right:0;top:330px;font-size:110px'),
  tilt: el('pt', 'TILTED UP A LITTLE'),
  push: el('lb', 'AIR SHOVED DOWN ⬇', 'left:0;right:0;top:330px;font-size:88px'),
  lift: el('lb y', 'LIFT ⬆', 'left:0;right:0;top:330px;font-size:120px'),
  low: el('pt', 'LOW PRESSURE · FAST', 'background:#3E7FB8'), high: el('pt', 'HIGH PRESSURE', 'background:#D8453A'),
  thrust: el('pt', 'THRUST', 'background:#E07A1F'), liftJ: el('pt', 'LIFT', 'background:#2DB14F'),
  enough: el('lb', 'JUST KEEP IT FAST', 'left:0;right:0;top:330px;font-size:84px'),
  off: el('lb', 'ALL ENGINES OFF', 'left:0;right:0;top:330px;font-size:88px'),
  glide: el('lb y', 'GLIDE: <span id="km">0</span> km', 'left:0;right:0;top:450px;font-size:96px'),
  bend: el('pt', 'BEND UP ↑', 'background:#2DB14F'),
  far: el('lb y', 'ACROSS THE PARK!', 'left:0;right:0;top:330px;font-size:88px'),
  wind: el('lb', 'WIND: 0 km/h', 'left:0;right:0;top:330px;font-size:88px'),
};
const km = L.glide.querySelector('#km');
const card = el('card', `<h1>HOW WINGS WORK<small>BIG JETS &amp; PAPER PLANES</small></h1>${['The wing tilts up a little.', 'It shoves air down.', 'The air pushes the wing up.', 'Engines only push forward.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
function pin(d, t, a, b, obj, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(obj.isVector3 ? obj : wp(obj)); d.style.left = (x + dx) + 'px'; d.style.top = (y + dy) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('jet', 0, { d: SEG.A + .4 }); add('park', SEG.A, { d: SEG.B - SEG.A }); add('wind', SEG.B, { d: SEG.C - SEG.B }); add('cabin', SEG.C, { d: C.off - SEG.C }); add('glide', C.off, { d: SEG.E - C.off }); add('park', SEG.E, { d: FULL - SEG.E });
  add('swoosh', C.throw); add('thud', C.crash - .05); add('swoosh', C.throw2); add('glidepaper', C.throw2 + .2, { d: C.land - C.throw2 - .2 }); add('land', C.land);
  add('fold', C.bend); add('fold', C.bend + .35); add('spool', C.off);
  add('rush', C.push); add('whoomp', C.lift);
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.crash + .2, C.up, C.fwd - .5, C.fwd, C.wing + .1, C.tilt + .3, C.push, C.liftL, C.low, C.low + .4, C.thrust + .2, C.enough, C.off + .2, C.glide, C.bend, C.land - .3, C.nowind]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.off - .1, { d: 1.4 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), studio = sg === 'B', high = sg === 'C';
  if (studio) { S.sky('#1E2740', '#33405E', '#3E4C70'); scene.fog.color.set('#33405E'); }
  else if (high) { S.sky('#1F5FB8', '#5B95E0', '#BFDDF7'); scene.fog.color.set('#BFDDF7'); }
  else { S.sky('#3F86D8', '#86BDF0', '#D6ECFA'); scene.fog.color.set('#CFE6F5'); }
  S.sun.intensity = 1.45; S.hemi.intensity = 1.3; S.sun.color.set('#FFF4E0'); scene.fog.near = 30; scene.fog.far = 160; S.hemi.color.set('#FFFFFF');
  flag.rotation.y = .03 * Math.sin(t * 1.3);

  // the jet: flies over in the hook; cruises at altitude in C (clouds stream past), then glides with engines off
  const glideK = ss(seg(t, C.off, C.off + 1.5));
  if (sg === 'H') { J.g.position.set(X2 + 16 - 34 * (t / SEG.A), 6.5, -2); J.g.rotation.set(0, Math.PI, .05); J.g.scale.setScalar(1); }
  else { J.g.position.set(X2, ALT - .6 * glideK * seg(t, C.off, SEG.E), 0); J.g.rotation.set(0, 0, .05 - .1 * glideK); }
  J.g.visible = sg === 'H' || high;
  const spd = high ? 14 : 0;
  sea.forEach(c => { const u = c.userData; c.visible = high; c.position.set(X2 + ((((u.x - (t - SEG.C) * spd) % 80) + 120) % 80) - 40, u.y, u.z); });
  const exhaust = (sg === 'H') || (high && t < C.off + .4);
  puffs.forEach(m => { const k = (t * 1.6 + m.userData.ph) % 1; m.visible = exhaust; if (!exhaust) return; const e = wp(J.eng[m.userData.k]); const dir = sg === 'H' ? 1 : -1; m.position.copy(e).add(v3(dir * (.5 + k * 3.5), 0, 0)); m.scale.setScalar(.6 + k * 2); m.material.opacity = .55 * (1 - k); });

  // the wing: level, then tilted up a little (angle of attack)
  wing.rotation.z = .12 * ss(seg(t, C.tilt, C.tilt + 1.0));

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  scene.updateMatrixWorld(true);
  // the paper plane: in a hand, flying, or lying on the grass
  const f = flight(t); pp.g.visible = sg === 'A' || sg === 'E';
  if (f) { pp.g.position.copy(f.p); pp.g.rotation.set(f.roll, 0, f.pitch); }
  else if (sg === 'A' && t < C.throw) { pp.g.position.copy(hand()).add(v3(0, .08, 0)); pp.g.rotation.set(0, 0, .2); }
  else if (sg === 'E' && t < C.throw2 - .5) { const p = v3(0, 0, 0); La.arms.R.hand.getWorldPosition(p); const q = v3(0, 0, 0); La.arms.L.hand.getWorldPosition(q); pp.g.position.copy(p.add(q).multiplyScalar(.5)).add(v3(0, .06, .05)); pp.g.rotation.set(.25, .5, 0); }
  else if (sg === 'E') { pp.g.position.copy(hand()).add(v3(0, .08, 0)); pp.g.rotation.set(0, 0, .2); }
  const bendK = sg === 'E' ? ss(seg(t, C.bend, C.bend + .6)) : 0;
  pp.flaps.forEach((p, i) => p.rotation.z = bendK * .5);
  if (t >= C.land && sg === 'E') { const p = flight(C.land - .001).p; pp.g.position.set(p.x, .05, p.z); pp.g.rotation.set(0, 0, 0); }

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  let P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  if (s.follow) { const f2 = flight(Math.min(t, C.land - .01)); if (f2 && t >= C.throw2) { const k = ss(seg(t, C.throw2, C.throw2 + .5)); Lk = Lk.lerp(f2.p, k); P = P.lerp(f2.p.clone().add(v3(-.6, .35, 3.2)), k); } }
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // air past the wing: each line bulges over the top (faster above), and leaves bent downward once the wing tilts
  const aoa = wing.rotation.z / .12, down = ss(seg(t, C.push, C.push + 1.2)) * aoa;
  flows.forEach((fl, i) => {
    if (!studio || t < C.wing + .3) { fl.o.setAttribute('d', ''); fl.c.setAttribute('d', ''); return; }
    let d = ''; for (let j = 0; j <= 60; j++) {
      const x = -5 + j / 60 * 10, h = fl.h, above = h > -.05, g = Math.exp(-(((x + .1) / 1.3) ** 2));
      const bump = (above ? .45 : -.15) * g * Math.exp(-Math.abs(h) * .8) * (1 + .5 * aoa);
      const wash = -.7 * down * ss(clamp((x + .4) / 3)) * Math.exp(-Math.abs(h) * .55);
      const [sx, sy] = proj(v3(X + x, 1.25 + h + bump + wash, .9)); d += (j ? ' L' : 'M') + sx.toFixed(1) + ' ' + sy.toFixed(1);
    }
    fl.o.setAttribute('d', d); fl.c.setAttribute('d', d);
    const sp = fl.h > -.05 ? (t >= C.fast ? 230 : 150) : 120; fl.c.setAttribute('stroke-dashoffset', (-(t * sp) % 60).toFixed(1));
    fl.c.setAttribute('stroke', t >= C.fast ? (fl.h > -.05 ? '#9FD8FF' : '#FFB3A8') : '#BFE6FF');
  });
  arrowAt(aDown, proj(v3(X + 2.2, 1.0, .9)), proj(v3(X + 2.9, -.4, .9)), 40, studio && t >= C.down);
  arrowAt(aLift, proj(v3(X - .1, 1.6, 1.3)), proj(v3(X - .1, 1.6 + 1.6 * eo(seg(t, C.lift, C.lift + .6)), 1.3)), 46, studio && t >= C.lift);
  arrowAt(aUp, [0, 0], [0, 0], 1, false);
  const jetC = wp(J.g);
  arrowAt(aThrust, proj(jetC.clone().add(v3(-1.6, -1.0, 1))), proj(jetC.clone().add(v3(-1.6 + 3.4 * eo(seg(t, C.thrust, C.thrust + .5)), -1.0, 1))), 34, high && t >= C.thrust && t < C.off);
  arrowAt(aLift2, proj(jetC.clone().add(v3(-.1, .7, 0))), proj(jetC.clone().add(v3(-.1, 2.4, 0))), 34, high && t >= C.enough);

  // overlays
  pop(hook, t, .1, C.hookEnd); pop(tease, t, 1.5, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.8, 'translateX(-50%)');
  pop(L.rock, t, C.crash + .2, C.up); pop(L.up, t, C.up, SEG.B); pop(L.no, t, C.fwd - .5, C.fwd + .2); pop(L.fwd, t, C.fwd + .2, SEG.B);
  pop(L.wing, t, C.wing + .1, C.tilt); pin(L.tilt, t, C.tilt + .3, C.push, v3(X - .6, 1.5, .9), 0, -160);
  pop(L.push, t, C.push + .1, C.lift); pop(L.lift, t, C.liftL, C.fast);
  pin(L.low, t, C.low, SEG.C, v3(X - .2, 2.4, .9), 0, 0); pin(L.high, t, C.low + .4, SEG.C, v3(X - .4, .2, .9), 0, 0);
  pin(L.thrust, t, C.thrust + .2, C.off, jetC.clone().add(v3(0, -1.0, 1)), 0, -75); pin(L.liftJ, t, C.enough, C.off, jetC.clone().add(v3(-.1, 2.9, 0)), 0, -20);
  pop(L.enough, t, C.enough, C.off); pop(L.off, t, C.off + .2, SEG.E); pop(L.glide, t, C.glide, SEG.E);
  km.textContent = t >= C.glide ? (t >= SEG.E - 1 ? '100+' : Math.round(100 * eo(seg(t, C.glide, SEG.E - 1)))) : 0;
  pin(L.bend, t, C.bend, C.throw2 - .6, pp.g, 0, -130);
  pop(L.far, t, C.land - .3, C.smug); pop(L.wind, t, C.nowind, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
