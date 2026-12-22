// Marlo & Laura · Ep. 10 · Why Your Ears Pop. As a plane comes down, cabin air presses harder on the eardrum than the
// small pocket of air behind it pushes back, so the drum bows inward (the blocked feeling); swallowing or yawning opens
// the thin tube from that pocket to the throat, the pressures even out and the drum springs back: pop.
// Sets far apart in one scene: a plane cabin (x ≈ 0) and a studio with a giant Marlo (x ≈ 100); the ear is a diagram.
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track, EXPR } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(79);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 100;

// ── the cabin (x ≈ 0): a wall with two windows behind the seats, the sky going past outside
mesh(new THREE.PlaneGeometry(8, 6).rotateX(-Math.PI / 2), '#5E6A82', [0, 0, 0]);
const wallMat = toon('#ECE8E0');
noShadow(mesh(B(1.2, 2.6, .1), wallMat, [-1.8, 1.3, -.85])); noShadow(mesh(B(.8, 2.6, .1), wallMat, [0, 1.3, -.85])); noShadow(mesh(B(1.2, 2.6, .1), wallMat, [1.8, 1.3, -.85]));
for (const x of [-.8, .8]) { noShadow(mesh(B(.8, .85, .1), wallMat, [x, .425, -.85])); noShadow(mesh(B(.8, 1.15, .1), wallMat, [x, 2.025, -.85])); mesh(new THREE.TorusGeometry(.32, .06, 8, 28), '#D9D3C8', [x, 1.15, -.79]).scale.set(.85, 1.15, 1); }
noShadow(mesh(B(4.4, .3, .9), '#D9D3C8', [0, 2.75, -.45]));
const skyPane = mesh(new THREE.PlaneGeometry(6, 4), basic('#7FB4EA'), [0, 1.2, -1.6], scene, false);
const puffs = []; for (let i = 0; i < 10; i++) { const m = mesh(new THREE.SphereGeometry(.22 + rnd() * .2, 14, 10), basic('#FFFFFF'), [0, 0, -1.3], scene, false); m.userData = { x: -2 + rnd() * 4, y: rnd() * 3, s: .5 + rnd() }; puffs.push(m); }
for (const x of [-.34, .38]) { mesh(B(.56, .12, .55), '#2E5C9A', [x, .43, -.05]); mesh(B(.56, .85, .14), '#2E5C9A', [x, .85, -.38]); mesh(B(.5, .14, .1), '#F4F1EA', [x, 1.22, -.33]); for (const s of [-1, 1]) mesh(B(.06, .06, .5), '#9AA3AC', [x + s * .3, .6, -.05]); }
const sweet = mesh(new THREE.SphereGeometry(.035, 12, 10), '#E0402F', [0, 0, 0]);

// ── the studio (x ≈ 100): a giant Marlo, side-on, so his ear faces the camera
mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), '#2E3A57', [X, 0, 0]);
const big = makeChar('marlo'); scene.add(S.outline(big.root)); big.root.position.set(X, 0, 0); big.root.scale.setScalar(2.6); big.root.rotation.y = -1.25;
const REST = { crouch: 0, lean: 0, shoulder: 0, headYaw: 0, headPitch: 0, headTilt: 0, armFwdL: .08, armFwdR: .08, armOutL: .12, armOutR: .12, elbowL: .25, elbowR: .25, twistL: 0, twistR: 0, thighL: 0, thighR: 0, kneeL: 0, kneeR: 0 };

// ── characters (seated side by side in the cabin)
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const ears = (dt, P) => { P.armFwdL = P.armFwdR = .9; P.armOutL = P.armOutR = .55; P.elbowL = P.elbowR = 2.2; P.twistL = P.twistR = .3; P.headTilt = .06 * Math.sin(dt * 8); };
const hold = (dt, P) => { P.armFwdR = 1.0; P.elbowR = 2.2; P.twistR = .3; P.armOutR = .05; };
const mTrack = track([
  { t: 0, x: -.34, z: -.1, face: 0, y: .17, pose: 'seated', expr: 'happy', look: [0, 0] },
  { t: C.pop - .15, y: .17, pose: 'seated', expr: 'shocked', look: [0, .1], fn: ears, blend: .15 },
  { t: C.land, y: .17, pose: 'seated', expr: 'worried', look: [0, 0], fn: ears },
  { t: C.brain, y: .17, pose: 'seated', expr: 'shocked', look: [.5, 0], fn: ears },
  { t: C.air, y: .17, pose: 'seated', expr: 'curious', look: [.6, 0], fn: ears },
  { jump: 1, t: SEG.B, x: 30, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.34, z: -.1, face: 0, y: .17, pose: 'seated', expr: 'worried', look: [.5, 0], fn: ears },
  { t: C.suck, y: .17, pose: 'seated', expr: 'happy', look: [0, 0], fn: hold },
  { t: C.softpop, y: .17, pose: 'seated', expr: 'grin', look: [0, .05] },
  { t: C.ask, face: 15, y: .17, pose: 'seated', expr: 'grin', look: [.6, 0], fn: (dt, P) => { P.armFwdR = 1.5; P.elbowR = .8; P.armOutR = .2; } },
  { t: C.no, y: .17, pose: 'seated', expr: 'worried', look: [.6, 0] },
  { t: C.card, y: .17, pose: 'seated', expr: 'dazed', look: [.3, 0] },
]);
const lTrack = track([
  { t: 0, x: .38, z: -.1, face: 0, y: .17, pose: 'seated', expr: 'neutral', look: [-.4, 0] },
  { t: C.air, face: -12, y: .17, pose: 'seated', expr: 'smug', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .9; P.armOutR = -.1; } },
  { jump: 1, t: SEG.B, x: 31, z: 0, y: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: .38, z: -.1, face: -15, y: .17, pose: 'seated', expr: 'happy', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .5; P.armOutR = -.35; } },
  { t: C.suck, face: 0, y: .17, pose: 'seated', expr: 'neutral', look: [-.4, 0] },
  { t: C.ask, face: -15, y: .17, pose: 'seated', expr: 'neutral', look: [-.6, 0] },
  { t: C.no, y: .17, pose: 'seated', expr: 'annoyed', look: [-.6, 0], fn: (dt, P) => { P.armFwdL = .55; P.armFwdR = .55; P.elbowL = 1.95; P.elbowR = 1.95; P.twistL = .9; P.twistR = .9; } },
]);

// ── shots
const SH = [
  { t0: 0, p0: [-.1, 1.05, 2.3], p1: [-.15, 1.03, 2.05], l0: [-.3, .85, -.1], l1: [-.3, .85, -.1], fov: 42 },
  { t0: SEG.A, p0: [.05, 1.15, 2.6], p1: [.05, 1.12, 2.35], l0: [.03, .95, -.2], l1: [.03, .95, -.2], fov: 46 },
  { t0: SEG.B, p0: [X + .3, 2.3, 10.5], p1: [X + .3, 2.3, 9.8], l0: [X, 2.2, 0], l1: [X, 2.2, 0], fov: 46 },
  { t0: C.pocket, p0: [X + .6, 3.6, 3.6], p1: [X + .6, 3.6, 3.3], l0: [X - .1, 3.5, 0], l1: [X - .1, 3.5, 0], fov: 44 },
  { t0: SEG.E, p0: [.05, 1.15, 2.6], p1: [.05, 1.12, 2.35], l0: [.03, .95, -.2], l1: [.03, .95, -.2], fov: 46 },
  { t0: C.softpop, p0: [-.1, 1.05, 2.3], p1: [-.15, 1.03, 2.1], l0: [-.3, .85, -.1], l1: [-.3, .85, -.1], fov: 42 },
  { t0: C.ask, p0: [.05, 1.15, 2.6], p1: [.05, 1.12, 2.35], l0: [.03, .95, -.2], l1: [.03, .95, -.2], fov: 46 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:450px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}
.boom{position:absolute;font:400 170px/1 "Lilita";color:#FFD23F;-webkit-text-stroke:20px #221B18;paint-order:stroke fill;white-space:nowrap}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:48px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const NS = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
const E_ = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
// arrows pressing on giant Marlo from every side
const press = []; for (let i = 0; i < 14; i++) press.push(E_('path', { fill: '#4FA8FF', stroke: '#221B18', 'stroke-width': 7, 'stroke-linejoin': 'round' }));
function arrowD(a, b, w = 26) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, hl = Math.min(L * .5, w * 2), hw = w * 1.5;
  const q = [[a[0] + nx * w / 2, a[1] + ny * w / 2], [b[0] - ux * hl + nx * w / 2, b[1] - uy * hl + ny * w / 2], [b[0] - ux * hl + nx * hw, b[1] - uy * hl + ny * hw], b, [b[0] - ux * hl - nx * hw, b[1] - uy * hl - ny * hw], [b[0] - ux * hl - nx * w / 2, b[1] - uy * hl - ny * w / 2], [a[0] - nx * w / 2, a[1] - ny * w / 2]];
  return 'M' + q.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L') + ' Z'; }
// the ear diagram: canal, eardrum, the air pocket, the tube to the throat
const dg = E_('g', {});
E_('rect', { x: 50, y: 400, width: 980, height: 840, rx: 44, fill: 'rgba(255,253,246,.97)', stroke: '#221B18', 'stroke-width': 10 }, dg);
E_('rect', { x: 60, y: 640, width: 430, height: 220, fill: '#DCEBFA', stroke: '#221B18', 'stroke-width': 8 }, dg);
E_('rect', { x: 40, y: 632, width: 30, height: 236, fill: 'rgba(255,253,246,1)' }, dg);
const pocket = E_('ellipse', { cx: 700, cy: 740, rx: 190, ry: 165, fill: '#FBD9D3', stroke: '#221B18', 'stroke-width': 8 }, dg);
const TUBE = 'M 640 895 C 610 1000, 520 1060, 420 1170';
const tubeO = E_('path', { d: TUBE, fill: 'none', stroke: '#221B18', 'stroke-width': 24, 'stroke-linecap': 'round' }, dg);
const tubeI = E_('path', { d: TUBE, fill: 'none', stroke: '#FBD9D3', 'stroke-width': 8, 'stroke-linecap': 'round' }, dg);
const drum = E_('path', { fill: 'none', stroke: '#C0392B', 'stroke-width': 18, 'stroke-linecap': 'round' }, dg);
const dotsO = [], dotsI = [], dotsT = [];
for (let i = 0; i < 40; i++) dotsO.push({ e: E_('circle', { r: 11, fill: '#4FA8FF', stroke: '#221B18', 'stroke-width': 4 }, dg), x: 90 + rnd() * 370, y: 665 + rnd() * 170, ph: rnd() * 6 });
for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * .78; dotsI.push({ e: E_('circle', { r: 11, fill: '#FF8A3D', stroke: '#221B18', 'stroke-width': 4 }, dg), x: 700 + Math.cos(a) * 170 * r, y: 740 + Math.sin(a) * 145 * r, ph: rnd() * 6 }); }
for (let i = 0; i < 10; i++) dotsT.push({ e: E_('circle', { r: 11, fill: '#4FA8FF', stroke: '#221B18', 'stroke-width': 4 }, dg), k: i / 10 });
const tubePath = E_('path', { d: TUBE, fill: 'none' }, dg); const tubeLen = () => tubePath.getTotalLength();
const dArr = [0, 1, 2].map(() => E_('path', { fill: '#4FA8FF', stroke: '#221B18', 'stroke-width': 6, 'stroke-linejoin': 'round' }, dg));
const iArr = [0, 1, 2].map(() => E_('path', { fill: '#FF8A3D', stroke: '#221B18', 'stroke-width': 6, 'stroke-linejoin': 'round' }, dg));
const lbl = (txt, x, y, col = '#221B18', size = 44) => { const e = E_('text', { x, y, 'text-anchor': 'middle', fill: col, 'font-family': 'Lilita', 'font-size': size }, dg); e.textContent = txt; return e; };
lbl('EAR CANAL', 275, 615); lbl('EARDRUM', 500, 940, '#C0392B'); lbl('AIR POCKET', 700, 560); lbl('THROAT', 330, 1205);
const tubeLbl = lbl('TUBE: SHUT', 760, 1060, '#C0392B', 50);
const outLbl = lbl('CABIN AIR', 275, 905, '#2C6FB8', 40);
const hook = el('boom', 'POP!', 'left:0;right:0;top:120px;text-align:center');
const hook2 = el('lb y', 'AND NOBODY TOUCHED THEM', 'left:0;right:0;top:330px;font-size:66px');
const tease = el('tag', '<span>IT\'S NOT HIS BRAIN</span>');
const banners = [[SEG.B, 'HOW IT WORKS'], [SEG.C, 'THE POP'], [SEG.E, 'THE FIX']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  land: el('lb', 'COMING DOWN TO LAND ✈', 'left:0;right:0;top:330px;font-size:76px'),
  brain: el('lb', 'BRAIN SQUISHED?', 'left:0;right:0;top:330px;font-size:92px'),
  no: el('lb', '<span style="color:#FF6B5B">✗</span> JUST AIR', 'left:0;right:0;top:450px;font-size:90px;color:#FFD23F'),
  press: el('lb y', 'AIR PRESSES FROM EVERY SIDE', 'left:0;right:0;top:360px;font-size:64px'),
  harder: el('lb', 'CABIN AIR: PRESSING HARDER', 'left:0;right:0;top:250px;font-size:62px'),
  blocked: el('lb y', 'BLOCKED! 😖', 'left:0;right:0;top:250px;font-size:96px'),
  gulp: el('lb y', 'GULP! 😮', 'left:0;right:0;top:350px;font-size:100px'),
  equal: el('lb', 'BOTH SIDES EQUAL', 'left:0;right:0;top:250px;font-size:84px'),
  popC: el('boom', 'POP!', 'left:0;right:0;top:1480px;text-align:center;font-size:150px'),
  sweet: el('lb y', 'A SWEET 🍬', 'left:0;right:0;top:330px;font-size:84px'),
  swallow: el('lb y', 'SWALLOW · SWALLOW · SWALLOW', 'left:0;right:0;top:330px;font-size:64px'),
  soft: el('lb', 'pop.', 'left:0;right:0;top:250px;font-size:110px'),
  second: el('tag', '<span>FOR SCIENCE</span>'),
};
const card = el('card', `<h1>WHY EARS POP</h1>${['Air pushes on your eardrum.', 'Coming down, it pushes harder.', 'Swallowing opens a tiny tube.', 'Air evens out: pop!'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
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
  add('earpop', C.pop); add('ding', C.land); add('muffle', C.push, { d: C.swallow - C.push });
  add('gulp', C.swallow + .3); add('hiss', C.rush, { d: 1.4 }); add('earpop', C.popC);
  add('wrapper', C.sweet); add('gulp', C.swallow2 + .2); add('gulp', C.swallow2 + 1.1); add('earpop', C.softpop, { soft: 1 });
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.land, C.brain, C.air, C.press, C.descend, C.blocked, C.shut, C.open, C.equal, C.sweet + .2, C.ask + .4]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.popC - .3, { d: 1.0 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), cabin = sg === 'A' || sg === 'E';
  if (cabin) { S.sky('#ECE8E0', '#ECE8E0', '#ECE8E0'); S.sun.intensity = 1.3; S.hemi.intensity = 1.3; S.sun.color.set('#FFF4E0'); scene.fog.color.set('#ECE8E0'); }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); }
  scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');
  // outside the windows: clouds rising past as the plane comes down
  skyPane.material.color.set(sg === 'E' ? '#9CC6EE' : '#7FB4EA');
  puffs.forEach(m => { const u = m.userData; m.position.set(u.x, ((u.y + t * .55 * u.s) % 3.2) - .2, -1.3); m.visible = cabin; });

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  big.apply(REST, t >= C.push && t < C.spring ? EXPR.worried : t >= C.spring && t < SEG.E ? EXPR.happy : EXPR.neutral, t, [0, 0]);
  scene.updateMatrixWorld(true);
  sweet.visible = sg === 'E' && t < C.softpop + 1.5;
  if (sweet.visible) { const h = t < C.suck - .3 ? La.arms.R.hand : M.arms.R.hand; sweet.position.copy(wp(h)).add(v3(0, .02, .05)); }

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // air pressing on giant Marlo from every side
  const pr = sg === 'B' && t < C.pocket;
  const [cx, cy] = proj(v3(X, 2.2, 0));
  press.forEach((p, i) => { if (!pr) return p.setAttribute('d', ''); const a = i / press.length * Math.PI * 2, k = eo(seg(t, C.press + i * .05, C.press + i * .05 + .4)), wob = 12 * Math.sin(t * 6 + i);
    const r0 = 520 + wob, r1 = 330 + wob; p.setAttribute('d', arrowD([cx + Math.cos(a) * r0 * .62, cy + Math.sin(a) * r0], [cx + Math.cos(a) * lerp(r0, r1, k) * .62, cy + Math.sin(a) * lerp(r0, r1, k)])); });

  // the diagram
  const showD = (sg === 'B' && t >= C.pocket) || sg === 'C';
  dg.style.display = showD ? 'block' : 'none';
  if (showD) {
    const outP = ss(seg(t, C.descend, C.descend + 3)), opened = ss(seg(t, C.open, C.open + .5)) * (1 - ss(seg(t, C.popC + .3, C.popC + .9)));
    const fill = ss(seg(t, C.rush, C.equal + .4));
    let bulge = 46 * ss(seg(t, C.descend + 1, C.push + 1.0));
    if (t >= C.spring) { const k = t - C.spring; bulge = 46 * Math.exp(-k * 5) * Math.cos(k * 18); }
    drum.setAttribute('d', `M 495 595 Q ${495 + bulge * 2} 750 495 905`);
    const nOut = Math.round(14 + 26 * outP);
    dotsO.forEach((d, i) => { const on = i < nOut; d.e.style.display = on ? 'block' : 'none'; if (on) { d.e.setAttribute('cx', (Math.min(d.x + 8 * Math.sin(t * 3 + d.ph), 470 + bulge * .6)).toFixed(1)); d.e.setAttribute('cy', (d.y + 8 * Math.cos(t * 2.6 + d.ph)).toFixed(1)); } });
    const nIn = Math.round(14 + 12 * fill);
    dotsI.forEach((d, i) => { const on = i < nIn; d.e.style.display = on ? 'block' : 'none'; if (on) { d.e.setAttribute('cx', (d.x + 7 * Math.sin(t * 3.3 + d.ph)).toFixed(1)); d.e.setAttribute('cy', (d.y + 7 * Math.cos(t * 2.9 + d.ph)).toFixed(1)); } });
    const flow = t >= C.rush && t < C.equal + .6, TL = tubeLen();
    dotsT.forEach(d => { d.e.style.display = flow ? 'block' : 'none'; if (flow) { const k = 1 - ((d.k + (t - C.rush) * .9) % 1), p = tubePath.getPointAtLength(k * TL); d.e.setAttribute('cx', p.x.toFixed(1)); d.e.setAttribute('cy', p.y.toFixed(1)); } });
    tubeO.setAttribute('stroke-width', (24 + 40 * opened).toFixed(1)); tubeI.setAttribute('stroke-width', (6 + 40 * opened).toFixed(1));
    tubeLbl.textContent = opened > .5 ? 'TUBE: OPEN' : 'TUBE: SHUT'; tubeLbl.setAttribute('fill', opened > .5 ? '#1F8A4A' : '#C0392B'); tubeLbl.style.display = t >= C.tube + .3 ? 'block' : 'none';
    tubeO.style.display = tubeI.style.display = t >= C.tube ? 'block' : 'none';
    outLbl.style.display = t >= C.descend ? 'block' : 'none';
    const push = t >= C.push - .3 && t < C.spring ? 1 : 0, eq = t >= C.equal;
    dArr.forEach((p, i) => p.setAttribute('d', push || eq ? arrowD([360, 680 + i * 70], [455 + bulge, 680 + i * 70], 20) : ''));
    iArr.forEach((p, i) => p.setAttribute('d', eq ? arrowD([640, 680 + i * 70], [535 + bulge, 680 + i * 70], 20) : ''));
  }

  // overlays
  pop(hook, t, C.pop, C.hookEnd); pop(hook2, t, C.pop + .6, C.hookEnd); pop(tease, t, 1.9, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.6, 'translateX(-50%)');
  pop(L.land, t, C.land, C.brain); pop(L.brain, t, C.brain, SEG.B); pop(L.no, t, C.air, SEG.B);
  pop(L.press, t, C.press + .3, C.pocket);
  pop(L.harder, t, C.descend, C.push); pop(L.blocked, t, C.blocked, C.swallow);
  pop(L.gulp, t, C.swallow, C.rush); pop(L.equal, t, C.equal, C.popC); pop(L.popC, t, C.popC, SEG.E);
  pop(L.sweet, t, C.sweet + .2, C.swallow2);
  pop(L.swallow, t, C.swallow2, C.softpop); pop(L.soft, t, C.softpop, C.ask);
  pop(L.second, t, C.ask + .4, C.no);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
