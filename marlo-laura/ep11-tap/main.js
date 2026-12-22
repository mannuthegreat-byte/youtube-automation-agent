// Marlo & Laura · Ep. 11 · The Card With No Battery. A contactless card has a loop of wire (an antenna coil) and a chip,
// no battery: the reader's magnetic field induces a current in the loop that powers the chip for a moment; the chip
// answers with a one-time code for that payment; the field is weak, so it only works a few centimetres away.
// Sets far apart in one scene: a shop counter (x ≈ 0) and a studio with a giant card and reader (x ≈ 100).
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 100;

// ── the shop (x ≈ 0): back wall with shelves, a counter on the right, the card reader on it
mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), '#C9B79C', [0, 0, 0]);
noShadow(mesh(B(24, 8, .1), '#F1E6D2', [0, 4, -1.6]));
for (const y of [.7, 1.25, 1.8]) { noShadow(mesh(B(3.4, .05, .3), '#9B6B43', [-1.4, y, -1.4]));
  for (let i = 0; i < 9; i++) noShadow(mesh(B(.22, .3, .2), ['#E0563B', '#3E8ED0', '#F2C14E', '#5DB37E'][(i + Math.round(y * 4)) % 4], [-2.9 + i * .37, y + .175, -1.4])); }
mesh(B(1.0, 1.0, .8), '#7A5236', [1.45, .5, -.3]); mesh(B(1.1, .05, .9), '#B98A5E', [1.45, 1.025, -.3]);
const reader = new THREE.Group(); reader.position.set(1.2, 1.05, -.15); scene.add(reader);
mesh(B(.16, .05, .24), '#2A2F3A', [0, .025, 0], reader); const rScreen = mesh(B(.12, .01, .1), basic('#5B6478'), [0, .055, -.04], reader, false);
const rPad = mesh(new THREE.CircleGeometry(.03, 20).rotateX(-Math.PI / 2), basic('#C9D2E0'), [0, .056, .06], reader, false);
const cardGeo = B(.15, .095, .008);
const cardM = mesh(cardGeo, '#E0563B', [0, 0, 0]); const cardL = mesh(cardGeo, '#2F5FC4', [0, 0, 0]);

// ── the studio (x ≈ 100): a giant see-through card and a giant reader that sends out field rings
mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), '#2E3A57', [X, 0, 0]);
const big = new THREE.Group(); big.rotation.y = -.55; scene.add(big);
const bodyMat = toon('#2F5FC4'); bodyMat.transparent = true; bodyMat.opacity = .45;
noShadow(mesh(B(3.4, 2.14, .06), bodyMat, [0, 0, 0], big));
const coilMat = toon('#B87333'); const COIL = [];
for (let k = 0; k < 4; k++) { const w = 3.1 - k * .14, h = 1.84 - k * .14;
  for (const [x, y, sw, sh] of [[0, h / 2, w, .045], [0, -h / 2, w, .045], [w / 2, 0, .045, h], [-w / 2, 0, .045, h]]) COIL.push(noShadow(mesh(B(sw, sh, .05), coilMat, [x, y, .04], big, false))); }
const chipMat = toon('#D9B44A'); const chip = noShadow(mesh(B(.5, .38, .08), chipMat, [-.85, .15, .05], big));
for (let i = 0; i < 3; i++) noShadow(mesh(B(.42, .02, .02), basic('#7A5A1E'), [-.85, .05 + i * .1, .1], big, false));
const flow = []; for (let i = 0; i < 18; i++) flow.push(mesh(new THREE.SphereGeometry(.05, 10, 8), basic('#FFF27A'), [0, 0, .09], big, false));
const rd = new THREE.Group(); rd.position.set(X - 2.7, 0, 0); scene.add(rd);
mesh(B(1.0, 3.0, 1.1), '#2A2F3A', [0, 1.5, 0], rd); mesh(B(.04, .9, .9), basic('#C9D2E0'), [.52, 2.3, 0], rd, false);
const rdScreen = mesh(B(.04, .6, .8), basic('#5B6478'), [.52, 1.2, 0], rd, false);
const rings = []; for (let i = 0; i < 6; i++) { const m = mesh(new THREE.TorusGeometry(1, .035, 8, 48), basic('#7FD3FF', { transparent: true, opacity: 0, depthWrite: false }), [0, 2.3, 0], scene, false); m.rotation.y = Math.PI / 2; rings.push(m); }
const PER = (() => { const w = 3.1, h = 1.84, L = 2 * (w + h); return u => { let d = (u % 1) * L; if (d < w) return [-w / 2 + d, h / 2]; d -= w; if (d < h) return [w / 2, h / 2 - d]; d -= h; if (d < w) return [w / 2 - d, -h / 2]; d -= w; return [-w / 2, -h / 2 + d]; }; })();

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const holdUp = (dt, P) => { P.armFwdR = 1.55; P.elbowR = 1.1; P.armOutR = .05; P.twistR = .2; };
const reach = (dt, P) => { P.armFwdR = 1.35; P.elbowR = .25; P.armOutR = -.05; };
const reachL = (dt, P) => { P.armFwdL = 1.35; P.elbowL = .25; P.armOutL = -.05; };
const mTrack = track([
  { t: 0, x: -.35, z: .2, face: 0, pose: 'idle', expr: 'curious', look: [0, .15], fn: holdUp },
  { t: SEG.A, x: -.35, z: .2, face: 20, pose: 'idle', expr: 'neutral', look: [.6, 0] },
  { t: C.beep1, face: 20, pose: 'idle', expr: 'shocked', look: [.6, 0] },
  { t: C.magic, face: 10, pose: 'idle', expr: 'grin', look: [.3, .1], fn: holdUp },
  { t: C.coil, face: 20, pose: 'idle', expr: 'dazed', look: [.6, 0] },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -1.5, z: .3, face: 55, pose: 'idle', expr: 'smug', look: [.3, 0], fn: holdUp },
  { t: C.nothing, x: -1.5, face: 55, pose: 'idle', expr: 'worried', look: [.3, 0], fn: holdUp },
  { t: C.closer - .4, x: -1.5, face: 70, pose: 'idle', expr: 'curious', look: [.3, 0], fn: holdUp },
  { t: C.bump, x: .72, z: .05, face: 75, pose: 'idle', expr: 'curious', look: [.3, 0], fn: reach },
  { t: C.beep2, x: .72, face: 75, pose: 'idle', expr: 'shocked', look: [.3, 0], fn: reach },
  { t: C.magic2, x: .5, face: 20, pose: 'idle', expr: 'grin', look: [-.2, .1], fn: holdUp },
  { t: C.card, x: .5, face: 10, pose: 'idle', expr: 'happy', look: [0, 0] },
]);
const lTrack = track([
  { t: 0, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.A, x: .55, z: .05, face: 70, pose: 'idle', expr: 'neutral', look: [.4, -.2] },
  { t: C.tap - .5, face: 70, pose: 'idle', expr: 'neutral', look: [.4, -.3], fn: reach },
  { t: C.beep1 + .3, face: 70, pose: 'idle', expr: 'happy', look: [.4, -.2] },
  { t: C.magic + .8, face: -30, pose: 'idle', expr: 'smug', look: [-.5, 0], fn: (dt, P) => { P.armFwdL = 1.3; P.elbowL = .9; P.armOutL = -.1; } },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: 1.6, z: -1.05, face: -20, pose: 'crossed', expr: 'smug', look: [-.5, 0] },
  { t: C.nothing, pose: 'crossed', expr: 'annoyed', look: [-.5, 0] },
  { t: C.beep2, pose: 'crossed', expr: 'shocked', look: [-.5, 0] },
  { t: C.magic2 + .6, pose: 'shrug', expr: 'happy', look: [-.5, 0] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [-.4, 1.45, 2.6], p1: [-.42, 1.42, 2.3], l0: [-.48, 1.25, 0], l1: [-.48, 1.25, 0], fov: 44 },
  { t0: SEG.A, p0: [.25, 1.4, 4.0], p1: [.3, 1.38, 3.7], l0: [.4, 1.0, -.2], l1: [.4, 1.0, -.2], fov: 50 },
  { t0: C.tap - .3, p0: [1.45, 1.55, 2.1], p1: [1.4, 1.5, 1.85], l0: [.95, 1.1, -.15], l1: [.95, 1.1, -.15], fov: 44 },
  { t0: C.magic, p0: [.25, 1.4, 4.0], p1: [.3, 1.38, 3.7], l0: [.4, 1.0, -.2], l1: [.4, 1.0, -.2], fov: 50 },
  { t0: SEG.B, p0: [X + 1.5, 2.5, 8.6], p1: [X + 1.5, 2.5, 8.1], l0: [X + 1.5, 2.3, 0], l1: [X + 1.5, 2.3, 0], fov: 46 },
  { t0: C.field, p0: [X - .3, 2.8, 9.2], p1: [X - .3, 2.8, 8.7], l0: [X - .4, 2.2, 0], l1: [X - .4, 2.2, 0], fov: 46 },
  { t0: C.wake, p0: [X - .6, 2.6, 7.6], p1: [X - .6, 2.6, 7.2], l0: [X - .9, 2.3, 0], l1: [X - .9, 2.3, 0], fov: 44 },
  { t0: SEG.C, p0: [X - .3, 2.8, 9.2], p1: [X - .3, 2.8, 8.8], l0: [X - .4, 2.2, 0], l1: [X - .4, 2.2, 0], fov: 46 },
  { t0: C.weak, p0: [X - .1, 2.9, 10.2], p1: [X - .1, 2.9, 9.8], l0: [X - .1, 2.2, 0], l1: [X - .1, 2.2, 0], fov: 48 },
  { t0: SEG.E, p0: [-.1, 1.5, 7.4], p1: [-.1, 1.48, 7.0], l0: [-.1, 1.0, -.3], l1: [-.1, 1.0, -.3], fov: 46 },
  { t0: C.bump - .5, p0: [2.0, 1.6, 2.7], p1: [1.95, 1.57, 2.5], l0: [.95, 1.1, -.15], l1: [.95, 1.1, -.15], fov: 46 },
  { t0: C.magic2, p0: [.9, 1.4, 3.6], p1: [.95, 1.38, 3.3], l0: [1.0, 1.0, -.2], l1: [1.0, 1.0, -.2], fov: 48 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 44px/1 "Lilita";color:#fff;background:#221B18;border-radius:14px;padding:10px 16px 7px;white-space:nowrap}
.boom{position:absolute;font:400 170px/1 "Lilita";color:#FFD23F;-webkit-text-stroke:20px #221B18;paint-order:stroke fill;white-space:nowrap}
.code{position:absolute;left:90px;right:90px;top:330px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:24px 30px;font:400 46px/1.25 "Lilita";color:#221B18;text-align:center}
.code h2{margin:0 0 8px;font:400 44px/1 "Lilita";color:#2C8C8A}.code b{display:block;font:400 92px/1.1 "Lilita";letter-spacing:6px}.code s{color:#C0392B;text-decoration:none}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const hook = el('lb', 'NO BATTERY? 🔋', 'left:0;right:0;top:250px;font-size:100px');
const tease = el('tag', '<span>SO HOW DOES IT TALK?</span>');
const banners = [[SEG.B, 'INSIDE THE CARD'], [SEG.C, 'IS IT SAFE?'], [SEG.E, 'THE TEST']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  paid: el('pt', '✓ PAID', 'background:#2DB14F;font-size:56px'),
  magic: el('lb', 'MAGIC? ✨', 'left:0;right:0;top:300px;font-size:100px'),
  coil: el('lb', '<span style="color:#FF6B5B">✗</span> A COIL OF WIRE', 'left:0;right:0;top:430px;font-size:80px;color:#FFD23F'),
  loop: el('pt', 'WIRE LOOP', 'background:#B87333'), chip: el('pt', 'TINY CHIP', 'background:#A8841E'),
  field: el('lb y', 'INVISIBLE MAGNETIC FIELD', 'left:0;right:0;top:330px;font-size:66px'),
  flow: el('lb y', 'ELECTRICITY FLOWS ⚡', 'left:0;right:0;top:330px;font-size:76px'),
  awake: el('pt', 'CHIP: AWAKE!', 'background:#2DB14F'),
  nobat: el('lb', 'NO BATTERY NEEDED', 'left:0;right:0;top:330px;font-size:80px'),
  weak: el('lb y', 'ONLY WORKS A FEW CM AWAY', 'left:0;right:0;top:330px;font-size:64px'),
  far: el('pt', 'TOO FAR: NOTHING', 'background:#C0392B'),
  dots: el('lb', 'NOTHING 😶', 'left:0;right:0;top:300px;font-size:110px'),
  beep: el('boom', 'BEEP!', 'left:0;right:0;top:250px;text-align:center;font-size:150px'),
  magic2: el('tag', '<span>"MAGIC" ✨</span>'),
};
const codeP = el('code', '<h2>ONE-TIME CODE</h2><b id="cd">7F3A·91C2</b><div id="cs">made for this payment only</div>');
const cd = codeP.querySelector('#cd'), cs = codeP.querySelector('#cs');
const card = el('card', `<h1>HOW TAP-TO-PAY WORKS</h1>${['The reader makes a magnetic field.', 'It powers a wire loop in the card.', 'The chip sends a one-time code.', 'It only works up close.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
function pin(d, t, a, b, obj, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(obj.isVector3 ? obj : wp(obj)); d.style.left = (x + dx) + 'px'; d.style.top = (y + dy) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// where the giant card is: far at first, slides up to the reader, backs off for the "weak field" bit
const cardX = t => { let x = lerp(X + 1.6, X - .9, ss(seg(t, C.close - .3, C.close + 1.2)));
  if (t >= C.weak + .6) x = lerp(X - .9, X + 2.4, ss(seg(t, C.weak + .6, C.weak + 1.6)));
  if (t >= C.near) x = lerp(X + 2.4, X - .9, ss(seg(t, C.near, C.near + .8))); return x; };
const power = t => { if (t < C.close + .8) return 0; let p = ss(seg(t, C.close + .8, C.flow)); if (t >= C.weak + .6 && t < C.near + .6) p *= 1 - ss(seg(t, C.weak + .6, C.weak + 1.4)); return p; };

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('shop', 0, { d: SEG.B }); add('shop', SEG.E, { d: FULL - SEG.E }); add('studio', SEG.B, { d: SEG.E - SEG.B });
  add('beep', C.beep1); add('beep', C.beep2); add('field', C.field, { d: SEG.E - .3 - C.field });
  add('zap', C.flow); add('blip', C.wake); add('blip', C.code + .2); add('blip', C.next + .3); add('deny', C.copy + .7);
  add('powerdown', C.weak + 1.0); add('zap', C.near + .6); add('cricket', C.nothing + .1); add('thud', C.bump + .1);
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.magic, C.coil, C.loop + .3, C.chip, C.nobat, C.weak, C.magic2 + .2]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.nothing - .2, { d: 1.6 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), shop = sg === 'A' || sg === 'E';
  if (shop) { S.sky('#F1E6D2', '#F1E6D2', '#F1E6D2'); S.sun.intensity = 1.3; S.hemi.intensity = 1.3; S.sun.color.set('#FFF4E0'); scene.fog.color.set('#F1E6D2'); }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); }
  scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  scene.updateMatrixWorld(true);
  cardM.visible = M.root.visible; cardL.visible = La.root.visible;
  const putCard = (c, h) => { c.position.copy(wp(h)).add(v3(0, .045, .02)); c.rotation.set(0, 0, 0); };
  putCard(cardM, M.arms.R.hand); putCard(cardL, La.arms.R.hand);
  const lit = (t >= C.beep1 && t < C.beep1 + 1.6) || (t >= C.beep2 && t < C.beep2 + 1.6);
  rScreen.material.color.set(lit ? '#2DB14F' : '#5B6478');

  // studio
  big.position.set(cardX(t), 2.3, 0);
  const pw = power(t), flick = pw * (.85 + .15 * Math.sin(t * 40));
  coilMat.color.set('#B87333').lerp(new THREE.Color('#FFE15A'), flick);
  chipMat.color.set('#D9B44A').lerp(new THREE.Color('#FFF6B0'), t >= C.wake - .2 ? flick : 0);
  flow.forEach((f, i) => { const on = pw > .3; f.visible = on && sg !== 'A' && sg !== 'E'; if (on) { const [x, y] = PER(i / flow.length + t * .25); f.position.set(x, y, .09); } });
  const fieldOn = t >= C.field && t < SEG.E;
  rings.forEach((r, i) => { const k = ((t * .7 + i / rings.length) % 1), x = X - 2.1 + k * 4.6; r.position.set(x, 2.3, 0); r.scale.setScalar(.5 + k * 1.3); r.material.opacity = fieldOn ? .75 * (1 - k) * ss(seg(t, C.field, C.field + .6)) : 0; });
  rdScreen.material.color.set(pw > .5 && t >= C.code ? '#2DB14F' : '#5B6478');

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, .3, C.hookEnd); pop(tease, t, 1.8, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.6, 'translateX(-50%)');
  pin(L.paid, t, C.beep1, C.magic, reader, 0, -170);
  pop(L.magic, t, C.magic, SEG.B); pop(L.coil, t, C.coil, SEG.B);
  pin(L.loop, t, C.loop + .3, C.field, COIL[0], 0, -70); pin(L.chip, t, C.chip, C.field, chip, 0, 90);
  pop(L.field, t, C.field + .3, C.close + 1.2); pop(L.flow, t, C.flow, C.wake);
  pin(L.awake, t, C.wake, SEG.C, chip, 0, -110); pop(L.nobat, t, C.nobat, SEG.C);
  pop(codeP, t, C.code, C.weak);
  if (t < C.copy) { cd.innerHTML = '7F3A·91C2'; cs.textContent = 'made for this payment only'; }
  else if (t < C.next) { cd.innerHTML = '<s>7F3A·91C2</s>'; cs.innerHTML = '<s>✗ COPIED: ALREADY USED</s>'; }
  else { cd.innerHTML = '2B8E·04D7'; cs.textContent = 'next tap: a brand new code'; }
  pop(L.weak, t, C.weak, SEG.E); pin(L.far, t, C.weak + 1.3, C.near, COIL[0], 0, -80);
  pop(L.dots, t, C.nothing, C.closer); pop(L.beep, t, C.beep2, C.magic2); pop(L.magic2, t, C.magic2 + .2, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
