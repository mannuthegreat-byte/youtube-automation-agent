// Marlo & Laura · Ep. 12 · The Tiny Hole in the Plane Window. A cabin window has three panes: a thin inner scratch guard,
// a middle pane with a tiny breather hole, and the outer pane. The hole lets cabin air into the gap so the outer pane
// carries the pressure difference while the middle pane stays as a fail-safe spare; it also lets moist air move so the
// window doesn't fog or frost. Marlo's tape can't reach it: the hole is behind the scratch guard.
// Sets far apart in one scene: a plane cabin (x ≈ 0) and a studio with a giant exploded window (x ≈ 100).
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(83);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 100;
const ellipse = (rx, ry) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0); return s; };

// ── the cabin (x ≈ 0): a wall with two windows behind the seats, the sky going past outside
mesh(new THREE.PlaneGeometry(8, 6).rotateX(-Math.PI / 2), '#5E6A82', [0, 0, 0]);
const wallMat = toon('#ECE8E0');
noShadow(mesh(B(1.2, 2.6, .1), wallMat, [-1.8, 1.3, -.85])); noShadow(mesh(B(.8, 2.6, .1), wallMat, [0, 1.3, -.85])); noShadow(mesh(B(1.2, 2.6, .1), wallMat, [1.8, 1.3, -.85]));
for (const x of [-.8, .8]) { noShadow(mesh(B(.8, .85, .1), wallMat, [x, .425, -.85])); noShadow(mesh(B(.8, 1.15, .1), wallMat, [x, 2.025, -.85])); mesh(new THREE.TorusGeometry(.32, .06, 8, 28), '#D9D3C8', [x, 1.15, -.79]).scale.set(.85, 1.15, 1); }
noShadow(mesh(B(4.4, .3, .9), '#D9D3C8', [0, 2.75, -.45]));
mesh(new THREE.PlaneGeometry(6, 4), basic('#7FB4EA'), [0, 1.2, -1.6], scene, false);
const puffs = []; for (let i = 0; i < 10; i++) { const m = mesh(new THREE.SphereGeometry(.22 + rnd() * .2, 14, 10), basic('#FFFFFF'), [0, 0, -1.3], scene, false); m.userData = { x: -2 + rnd() * 4, y: rnd() * 3, s: .5 + rnd() }; puffs.push(m); }
for (const x of [-.34, .38]) { mesh(B(.56, .12, .55), '#2E5C9A', [x, .43, -.05]); mesh(B(.56, .85, .14), '#2E5C9A', [x, .85, -.38]); mesh(B(.5, .14, .1), '#F4F1EA', [x, 1.22, -.33]); for (const s of [-1, 1]) mesh(B(.06, .06, .5), '#9AA3AC', [x + s * .3, .6, -.05]); }
// Marlo's window: the scratch guard you can touch, and the middle pane (with its hole) just behind it
const WX = -.8, WY = 1.15;
const paneMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .28, depthWrite: false });
mesh(new THREE.ShapeGeometry(ellipse(.235, .33), 40), paneMat('#DDEEFF'), [WX, WY, -.775], scene, false);
mesh(new THREE.ShapeGeometry(ellipse(.235, .33), 40), paneMat('#BFDDF5'), [WX, WY, -.83], scene, false);
const holeC = mesh(new THREE.CircleGeometry(.009, 16), basic('#1B2233'), [WX, WY - .2, -.828], scene, false);
const holeCR = mesh(new THREE.RingGeometry(.022, .03, 24), basic('#E0402F', { transparent: true }), [WX, WY - .2, -.826], scene, false);
const tapeC = mesh(B(.12, .045, .004), toon('#F2C14E'), [WX, WY - .2, -.77], scene, false); tapeC.rotation.z = .12;
const roll = mesh(new THREE.TorusGeometry(.04, .018, 8, 18), '#F2C14E', [0, 0, 0]);

// ── the studio (x ≈ 100): a giant window, its three panes pulled apart. Outside is toward -z, the cabin toward +z.
mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), '#2E3A57', [X, 0, 0]);
const win = new THREE.Group(); win.position.set(X, 2.3, 0); scene.add(win);
const glass = (c, o) => { const m = toon(c); m.transparent = true; m.opacity = o; return m; };
const outerMat = glass('#9CCBEF', .55), midMat = glass('#B7DAF3', .5), innerMat = glass('#E4F1FB', .35);
const pane = (z, d, mat) => { const g = new THREE.ExtrudeGeometry(ellipse(1.05, 1.45), { depth: d, bevelEnabled: false, curveSegments: 40 }); const m = noShadow(mesh(g, mat, [0, 0, z], win)); return m; };
const outer = pane(-1.1, .09, outerMat), mid = pane(0, .07, midMat), inner = pane(1.0, .03, innerMat);
const holeS = mesh(new THREE.CylinderGeometry(.06, .06, .09, 20).rotateX(Math.PI / 2), basic('#1B2233'), [0, -1.15, .035], win, false);
const holeRing = mesh(new THREE.TorusGeometry(.16, .025, 8, 28), basic('#FFD23F', { transparent: true, opacity: 0 }), [0, -1.15, .12], win, false);
const crack = new THREE.Group(); win.add(crack);
for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + rnd() * .5, L = .35 + rnd() * .5; const m = mesh(B(L, .025, .02), basic('#1B2233'), [Math.cos(a) * L / 2 + .25, Math.sin(a) * L / 2 + .35, -1.0], crack, false); m.rotation.z = a; }
const frost = mesh(new THREE.ShapeGeometry(ellipse(1.0, 1.4), 40), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }), [0, 0, -.995], win, false);
// arrows: a shaft and a head, pointing along a direction
function arrow(col, len, r = .07) { const g = new THREE.Group(); const m = toon(col);
  const sh = mesh(new THREE.CylinderGeometry(r, r, 1, 12), m, [0, 0, 0], g); const hd = mesh(new THREE.ConeGeometry(r * 2.4, r * 4.5, 16), m, [0, 0, 0], g);
  g.userData = { sh, hd, len, r }; scene.add(g); return noShadow(g); }
function aim(a, from, to, k = 1) { const d = to.clone().sub(from), L = d.length() * k; a.visible = L > .05; if (!a.visible) return;
  const u = d.clone().normalize(), { sh, hd, r } = a.userData, hl = r * 4.5;
  a.position.copy(from); a.quaternion.setFromUnitVectors(v3(0, 1, 0), u);
  sh.scale.set(1, Math.max(.01, L - hl), 1); sh.position.set(0, (L - hl) / 2, 0); hd.position.set(0, L - hl / 2, 0); }
const pushA = [-.6, 0, .6].flatMap(x => [-.6, .4].map(y => ({ a: arrow('#4FA8FF', 1, .08), x, y })));
const thinA = [-.4, .4].map(y => ({ a: arrow('#C8D0DC', 1, .045), y }));
const gapA = [-.5, .5].flatMap(x => [-.5, .5].map(y => ({ a: arrow('#FF8A3D', 1, .07), x, y })));
const dots = []; for (let i = 0; i < 26; i++) dots.push({ m: mesh(new THREE.SphereGeometry(.05, 10, 8), basic('#4FA8FF'), [0, 0, 0], win, false), k: rnd(), ex: (rnd() - .5) * 1.6, ey: (rnd() - .5) * 2.2 });

// ── characters (seated side by side in the cabin; Marlo at the window)
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const tapeArm = (dt, P) => { P.armFwdR = 1.25; P.elbowR = .55; P.armOutR = .35; P.twistR = .2; };
const holdRoll = (dt, P) => { P.armFwdR = 1.0; P.elbowR = 1.6; P.twistR = .3; P.armOutR = .05; };
const mTrack = track([
  { t: 0, x: -.34, z: -.1, face: -40, y: .17, pose: 'seated', expr: 'curious', look: [-.6, .1] },
  { t: C.spot, face: -40, y: .17, pose: 'seated', expr: 'shocked', look: [-.6, .05], fn: holdRoll },
  { t: C.leak, face: -10, y: .17, pose: 'seated', expr: 'worried', look: [.3, 0], fn: holdRoll },
  { t: C.safe, face: 10, y: .17, pose: 'seated', expr: 'dazed', look: [.6, 0], fn: holdRoll },
  { jump: 1, t: SEG.B, x: 30, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.34, z: -.1, face: -45, y: .17, pose: 'seated', expr: 'smug', look: [-.6, .05], fn: holdRoll },
  { t: C.tape2 - .3, face: -50, y: .17, pose: 'seated', expr: 'grin', look: [-.6, .05], fn: tapeArm },
  { t: C.nothing, face: -45, y: .17, pose: 'seated', expr: 'dazed', look: [-.6, .05] },
  { t: C.behind, face: 0, y: .17, pose: 'seated', expr: 'worried', look: [.4, 0] },
  { t: C.crew, face: 20, y: .17, pose: 'seated', expr: 'grin', look: [.3, .15], fn: (dt, P) => { P.armFwdR = 1.6; P.elbowR = .3; P.armOutR = .1; } },
  { t: C.card, face: 0, y: .17, pose: 'seated', expr: 'happy', look: [0, 0] },
]);
const lTrack = track([
  { t: 0, x: .38, z: -.1, face: 0, y: .17, pose: 'seated', expr: 'neutral', look: [-.4, 0] },
  { t: C.leak + .5, face: -15, y: .17, pose: 'seated', expr: 'neutral', look: [-.6, 0] },
  { t: C.safe, face: -15, y: .17, pose: 'seated', expr: 'smug', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .9; P.armOutR = -.1; } },
  { jump: 1, t: SEG.B, x: 31, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: .38, z: -.1, face: -15, y: .17, pose: 'seated', expr: 'annoyed', look: [-.6, 0] },
  { t: C.behind, y: .17, pose: 'seated', expr: 'smug', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .9; P.armOutR = -.1; } },
  { t: C.seats - .3, x: .38, z: -.1, face: 0, y: .17, pose: 'seated', expr: 'annoyed', look: [-.5, 0] },
  { t: C.seats + .1, x: .5, z: .45, face: 90, y: 0, pose: 'idle', expr: 'annoyed', look: [0, 0] },
  { t: C.card + 1.5, x: 2.6, z: .45, face: 90, y: 0, pose: 'idle', expr: 'neutral', look: [0, 0] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [WX - .1, WY + .02, .45], p1: [WX - .08, WY, .25], l0: [WX, WY - .06, -.83], l1: [WX, WY - .1, -.83], fov: 40 },
  { t0: SEG.A, p0: [.05, 1.15, 2.6], p1: [.05, 1.12, 2.35], l0: [-.1, .98, -.3], l1: [-.1, .98, -.3], fov: 46 },
  { t0: SEG.B, p0: [X + 5.0, 3.0, 5.2], p1: [X + 4.6, 2.9, 4.9], l0: [X, 2.2, 0], l1: [X, 2.2, 0], fov: 46 },
  { t0: C.push, p0: [X + 6.6, 2.8, 2.4], p1: [X + 6.4, 2.8, 2.0], l0: [X, 2.1, .1], l1: [X, 2.1, .1], fov: 48 },
  { t0: C.gap - .6, p0: [X + 3.0, 1.4, 3.2], p1: [X + 2.8, 1.4, 3.0], l0: [X, 1.3, -.2], l1: [X, 1.3, -.2], fov: 46 },
  { t0: C.outer, p0: [X + 6.6, 2.8, 2.4], p1: [X + 6.4, 2.8, 2.0], l0: [X, 2.1, -.2], l1: [X, 2.1, -.2], fov: 48 },
  { t0: SEG.C, p0: [X + 5.0, 3.0, 5.2], p1: [X + 4.7, 2.9, 4.9], l0: [X, 2.2, -.3], l1: [X, 2.2, -.3], fov: 46 },
  { t0: C.damp, p0: [X + 1.8, 2.5, -5.4], p1: [X + 1.6, 2.5, -5.0], l0: [X, 2.2, -1], l1: [X, 2.2, -1], fov: 44 },
  { t0: SEG.E, p0: [.05, 1.15, 2.6], p1: [.05, 1.12, 2.35], l0: [-.1, .98, -.3], l1: [-.1, .98, -.3], fov: 46 },
  { t0: C.tape2 + .5, p0: [WX - .1, WY + .02, .4], p1: [WX - .08, WY, .22], l0: [WX, WY - .08, -.83], l1: [WX, WY - .12, -.83], fov: 40 },
  { t0: C.crew, p0: [.3, 1.2, 2.9], p1: [.4, 1.18, 2.7], l0: [.2, .98, -.2], l1: [.4, .98, -.2], fov: 48 },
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
const hook = el('lb', 'A HOLE? 😳', 'left:0;right:0;top:250px;font-size:110px');
const tease = el('tag', '<span>IT\'S THERE ON PURPOSE</span>');
const banners = [[SEG.B, 'THREE PANES'], [SEG.C, 'WHY THE HOLE'], [SEG.E, 'THE TAPE']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  holePt: el('pt', 'THE HOLE', 'background:#C0392B'),
  feet: el('lb', '30,000 FT ✈', 'left:0;right:0;top:330px;font-size:84px'),
  leak: el('lb', 'AIR LEAKING OUT?', 'left:0;right:0;top:330px;font-size:90px'),
  safe: el('lb', '<span style="color:#FF6B5B">✗</span> KEEPS IT SAFE', 'left:0;right:0;top:450px;font-size:84px;color:#FFD23F'),
  three: el('lb y', '1 WINDOW = 3 PANES', 'left:0;right:0;top:330px;font-size:84px'),
  inner: el('pt', 'SCRATCH GUARD', 'background:#6C7A90'), mid: el('pt', 'MIDDLE PANE', 'background:#2C6FB8'), out: el('pt', 'OUTER PANE', 'background:#1F4E8C'),
  gapL: el('pt', 'GAP', 'background:#221B18'),
  push: el('lb', 'CABIN AIR PUSHES OUT HARD', 'left:0;right:0;top:330px;font-size:64px'),
  thin: el('pt', 'THIN AIR OUTSIDE', 'background:#7A8494'),
  hole: el('pt', 'THE TINY HOLE', 'background:#C0392B'),
  takes: el('lb y', 'OUTER PANE TAKES THE PUSH', 'left:0;right:0;top:330px;font-size:64px'),
  spare: el('lb', 'MIDDLE PANE = THE SPARE', 'left:0;right:0;top:330px;font-size:68px'),
  holds: el('pt', '✓ HOLDS ON ITS OWN', 'background:#2DB14F'),
  fog: el('lb y', 'NO FOG · NO FROST', 'left:0;right:0;top:330px;font-size:84px'),
  tapeL: el('pt', 'TAPE: ON THE SCRATCH GUARD', 'background:#A8841E'),
  behindL: el('pt', 'HOLE: ONE PANE BEHIND', 'background:#C0392B'),
  nothing: el('lb', 'NOTHING CHANGED', 'left:0;right:0;top:300px;font-size:96px'),
  fixed: el('tag', '<span>"FIXED IT!"</span>'),
};
const card = el('card', `<h1>THE WINDOW HOLE</h1>${['A plane window has 3 panes.', 'The hole is in the middle one.', 'The outer pane takes the push.', 'No fog, and a spare pane.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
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
  add('cabin', 0, { d: SEG.B }); add('cabin', SEG.E, { d: FULL - SEG.E }); add('studio', SEG.B, { d: SEG.E - SEG.B });
  add('ding', C.spot); add('wrapper', C.tape); add('wrapper', C.tape2); add('hiss', C.flow + .2, { d: 3.6 }); add('earpop', C.crack); add('hiss', C.damp, { d: 2.4 });
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.hole, C.leak, C.safe, C.three, C.scratch, C.two + .4, C.push, C.gap, C.take, C.spare, C.hold, C.fog, C.nothing, C.behind, C.crew + .6]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.nothing - .2, { d: 1.4 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), cabin = sg === 'A' || sg === 'E';
  if (cabin) { S.sky('#ECE8E0', '#ECE8E0', '#ECE8E0'); S.sun.intensity = 1.3; S.hemi.intensity = 1.3; S.sun.color.set('#FFF4E0'); scene.fog.color.set('#ECE8E0'); }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); }
  scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');
  puffs.forEach(m => { const u = m.userData; m.position.set(u.x, ((u.y + t * .25 * u.s) % 3.2) - .2, -1.3); m.visible = cabin; });

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  scene.updateMatrixWorld(true);
  tapeC.visible = t >= C.tape2; roll.visible = cabin && t >= C.spot && t < C.nothing;
  if (roll.visible) roll.position.copy(wp(M.arms.R.hand)).add(v3(0, .03, .03));
  holeCR.material.opacity = (t >= C.hole && t < C.hookEnd) || (t >= C.behind && t < C.crew) ? .6 + .4 * Math.sin(t * 8) : 0;
  holeC.scale.setScalar(t < SEG.A ? 1 + .6 * Math.max(0, Math.sin((t - C.hole) * 6)) * (t > C.hole ? 1 : 0) : 1);

  // studio: panes pull apart at "three", the hole pulses, air flows through it into the gap
  const apart = ss(seg(t, C.three, C.three + 1.2));
  outer.position.z = lerp(-.05, -1.1, apart); inner.position.z = lerp(.1, 1.0, apart);
  holeRing.material.opacity = sg === 'B' && t >= C.flow || (sg === 'C' && t >= C.damp) ? .5 + .5 * Math.sin(t * 7) : 0;
  const cracked = sg === 'C' && t >= C.crack && t < C.damp;
  crack.visible = cracked; outerMat.color.set(cracked ? '#7E98B0' : '#9CCBEF');
  midMat.color.set(sg === 'C' && t >= C.spare && t < C.damp ? '#8FE0A8' : '#B7DAF3');
  frost.material.opacity = sg === 'C' && t >= C.damp ? .75 * (1 - ss(seg(t, C.damp + .4, C.fog + .6))) * ss(seg(t, C.damp, C.damp + .3)) : 0;
  const flowOn = (sg === 'B' && t >= C.flow) || (sg === 'C' && t >= C.damp);
  dots.forEach(d => { d.m.visible = flowOn; if (!flowOn) return; const k = (d.k + (t - C.flow) * .35) % 1;
    let p; if (k < .45) p = v3(0, -1.15, lerp(.85, .04, k / .45)); else { const u = (k - .45) / .55; p = v3(lerp(0, d.ex, u), lerp(-1.15, d.ey, u), lerp(-.02, -.95, Math.min(1, u * 1.6))); }
    d.m.position.copy(p); });
  const pz = X, studio = !cabin;
  pushA.forEach(({ a, x, y }) => { const on = studio && sg === 'B' && t >= C.push && t < C.flow + .8; const k = ss(seg(t, C.push, C.push + .5)) * (1 + .06 * Math.sin(t * 5 + x));
    if (!on) return a.visible = false; aim(a, v3(pz + x, 2.3 + y, 2.6), v3(pz + x, 2.3 + y, 1.15), k); });
  thinA.forEach(({ a, y }) => { const on = studio && sg === 'B' && t >= C.thin && t < C.flow + .8; if (!on) return a.visible = false; aim(a, v3(pz, 2.3 + y, -2.3), v3(pz, 2.3 + y, -1.65), ss(seg(t, C.thin, C.thin + .4))); });
  gapA.forEach(({ a, x, y }) => { let on = studio && ((sg === 'B' && t >= C.outer) || (sg === 'C' && t < C.damp)); if (!on) return a.visible = false;
    if (cracked && t >= C.hold - .3) aim(a, v3(pz + x, 2.3 + y, .85), v3(pz + x, 2.3 + y, .2), ss(seg(t, C.hold - .3, C.hold + .2)));
    else if (cracked) a.visible = false;
    else aim(a, v3(pz + x, 2.3 + y, -.15), v3(pz + x, 2.3 + y, -.95), ss(seg(t, C.outer, C.outer + .4))); });

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, C.hole - .3, C.hookEnd); pop(tease, t, 2.0, C.hookEnd);
  pin(L.holePt, t, C.hole, C.hookEnd, holeC, 0, -130);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.6, 'translateX(-50%)');
  pop(L.feet, t, C.spot, C.leak); pop(L.leak, t, C.leak, SEG.B); pop(L.safe, t, C.safe, SEG.B);
  pop(L.three, t, C.three + .4, C.scratch);
  pin(L.inner, t, C.scratch, C.push, inner, 0, -430); pin(L.mid, t, C.two, C.push, mid, 0, -470); pin(L.out, t, C.two + .4, C.push, outer, 0, -510);
  L.gapL.style.display = "none";
  pop(L.push, t, C.push + .2, C.flow); pin(L.thin, t, C.thin, C.flow, v3(X, 3.3, -1.7), -150, -60);
  pin(L.hole, t, C.flow, SEG.C, v3(X, 1.15, .1), 0, -120);
  pop(L.takes, t, C.outer + .3, SEG.C);
  pop(L.spare, t, C.spare, C.damp); pin(L.holds, t, C.hold + .2, C.damp, mid, 0, -330);
  pop(L.fog, t, C.fog, SEG.E);
  pin(L.tapeL, t, C.tape2 + .6, C.behind + 1.2, tapeC, 0, -340); pin(L.behindL, t, C.behind, C.crew, holeC, 0, -210);
  pop(L.nothing, t, C.nothing, C.behind - .2); pop(L.fixed, t, C.crew + .6, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
