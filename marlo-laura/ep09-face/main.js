// Marlo & Laura · Ep. 9 · The Phone That Knows Your Face. How face unlock works: a projector throws thousands of
// invisible infrared dots; on a flat photo they stay in rows, on a real face they bend; an infrared camera reads them into
// a 3D map, which becomes numbers checked on the phone; it can also check that your eyes are open and looking.
// Sets far apart in one scene: Marlo's bedroom at night (x ≈ 0) and a studio with a giant phone and head (x ≈ 100).
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track, EXPR } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(67);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 100;
EXPR.closed = { ...EXPR.neutral, eye: .04 };

// ── Marlo's bedroom at night (x ≈ 0)
mesh(new THREE.PlaneGeometry(8, 6).rotateX(-Math.PI / 2), '#8A6A4E', [0, 0, 0]);
noShadow(mesh(B(8, 3, .1), '#4E5E86', [0, 1.5, -2.2])); noShadow(mesh(B(.1, 3, 5), '#46557A', [-3.2, 1.5, 0]));
mesh(B(1.2, 1.0, .06), '#E9E4DA', [-1.6, 1.7, -2.14]); mesh(B(1.05, .85, .04), basic('#152040'), [-1.6, 1.7, -2.11], scene, false);
mesh(new THREE.CircleGeometry(.12, 20), basic('#F4EFC9'), [-1.85, 1.95, -2.08], scene, false);
mesh(B(1.4, .4, 2.1), '#6B4A33', [1.9, .2, -1.1]); mesh(B(1.3, .18, 2.0), '#EEF0F2', [1.9, .48, -1.1]); mesh(B(1.3, .12, 1.2), '#3E6FB0', [1.9, .6, -.7]);
mesh(B(1.4, .9, .08), '#6B4A33', [1.9, .65, -2.12]);
// Marlo's phone (in his right hand) and the things he tries: a printed photo, then a mask
const face = (fancy) => canvasTex(256, 280, g => {
  g.fillStyle = fancy ? '#F3E9DC' : '#FFFFFF'; g.fillRect(0, 0, 256, 280);
  g.fillStyle = '#E9B78E'; g.beginPath(); g.ellipse(128, 150, 92, 100, 0, 0, 7); g.fill();
  g.fillStyle = '#4A2E1F'; g.beginPath(); g.ellipse(128, 74, 96, 46, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(50 + i * 30, 60); g.lineTo(62 + i * 30, 18 + (i % 2) * 14); g.lineTo(76 + i * 30, 60); g.fill(); }
  g.fillStyle = '#FFFFFF'; for (const x of [96, 160]) { g.beginPath(); g.ellipse(x, 140, 22, 26, 0, 0, 7); g.fill(); }
  g.fillStyle = '#1C1512'; for (const x of [96, 160]) { g.beginPath(); g.arc(x, 144, fancy ? 9 : 11, 0, 7); g.fill(); }
  g.strokeStyle = '#3A2419'; g.lineWidth = 9; g.lineCap = 'round';
  if (fancy) { g.beginPath(); g.moveTo(70, 108); g.lineTo(118, 116); g.moveTo(138, 116); g.lineTo(186, 108); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(128, 196, 34, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.moveTo(120, 238); g.lineTo(136, 238); g.stroke(); }
  else { g.beginPath(); g.arc(128, 196, 28, .3, Math.PI - .3); g.stroke(); }
  g.fillStyle = '#D69C72'; g.beginPath(); g.ellipse(128, 172, 13, 11, 0, 0, 7); g.fill();
});
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const mPhone = mesh(B(.08, .15, .015), '#222', [0, -.05, .06], M.arms.R.hand); const mScreen = mesh(B(.07, .13, .005), basic('#9FE7FF'), [0, 0, -.01], mPhone, false);
const photo = mesh(new THREE.PlaneGeometry(.26, .29), new THREE.MeshBasicMaterial({ map: face(false), side: THREE.DoubleSide }), [0, -.12, .06], M.arms.L.hand, false);
const mask = mesh(new THREE.PlaneGeometry(.52, .57), new THREE.MeshBasicMaterial({ map: face(true), transparent: true }), [0, .01, .31], M.head, false);
const glow = new THREE.PointLight('#9FE7FF', 0, 2.2, 2); scene.add(glow);

// ── the studio (x ≈ 100): a giant phone and a giant Marlo head; the dots
mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), '#2E3A57', [X, 0, 0]);
const big = makeChar('marlo'); scene.add(S.outline(big.root)); big.root.position.set(X + .9, 0, 0); big.root.scale.setScalar(2.6); big.root.rotation.y = -1.05;
big.apply({ crouch: 0, lean: 0, shoulder: 0, headYaw: 0, headPitch: 0, headTilt: 0, armFwdL: .08, armFwdR: .08, armOutL: .12, armOutR: .12, elbowL: .25, elbowR: .25, twistL: 0, twistR: 0, thighL: 0, thighR: 0, kneeL: 0, kneeR: 0 }, EXPR.neutral, 0, [0, 0]);
const bigPhone = new THREE.Group(); bigPhone.position.set(X - 1.5, 3.4, 1.6); bigPhone.rotation.y = 1.0; scene.add(bigPhone);
mesh(B(1.1, 2.2, .12), '#222327', [0, 0, 0], bigPhone); mesh(B(1.0, 2.05, .02), basic('#152040'), [0, 0, .065], bigPhone, false);
const projL = mesh(new THREE.SphereGeometry(.06, 12, 8), basic('#FF5A4E'), [-.18, .92, .08], bigPhone, false);
const camL = mesh(new THREE.SphereGeometry(.07, 12, 8), '#4A525B', [.18, .92, .08], bigPhone);
scene.updateMatrixWorld(true);
const O = v3(0, 0, 0); projL.getWorldPosition(O);
const headC = v3(0, 0, 0); big.head.getWorldPosition(headC);
// dots: a grid aimed from the projector at the head; each dot lands on the flat board or on the face
const NX = 34, NY = 38, dir0 = headC.clone().sub(O).normalize(), side = v3(0, 1, 0).cross(dir0).normalize(), upv = dir0.clone().cross(side).normalize();
const headMeshes = []; big.head.traverse(o => { if (o.isMesh) headMeshes.push(o); });
const rc = new THREE.Raycaster(); const DOTS = [];
const boardD = headC.distanceTo(O) - .9;
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  const tgt = headC.clone().addScaledVector(side, (i / (NX - 1) - .5) * 1.75).addScaledVector(upv, (j / (NY - 1) - .5) * 2.0);
  const d = tgt.sub(O).normalize(); rc.set(O, d); const hit = rc.intersectObjects(headMeshes, false)[0];
  const onBoard = O.clone().addScaledVector(d, boardD / d.dot(dir0));
  DOTS.push({ i, j, board: onBoard, face: hit ? hit.point.clone().addScaledVector(d, -.01) : null });
}
const dotGeo = new THREE.BufferGeometry(); const dotPos = new Float32Array(DOTS.length * 3); dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: '#FF4A3D', size: .035, fog: false })); scene.add(S.unline(dots));
const board = mesh(new THREE.PlaneGeometry(1.9, 2.2), '#F4F1EA', [0, 0, 0], scene); board.position.copy(O).addScaledVector(dir0, boardD + .012); board.lookAt(O); board.material.side = THREE.DoubleSide;
noShadow(board);
const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#FF4A3D', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide })); scene.add(S.unline(cone));
// the 3D map: the face dots joined into a mesh of lines, shown beside the head
const map = new THREE.Group(); scene.add(map); { const seg2 = []; const at = (i, j) => DOTS[j * NX + i]; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = at(i, j); if (!a.face) continue; for (const [di, dj] of [[1, 0], [0, 1]]) { const b = i + di < NX && j + dj < NY ? at(i + di, j + dj) : null; if (b && b.face && a.face.distanceTo(b.face) < .2) seg2.push(a.face.clone().sub(headC), b.face.clone().sub(headC)); } }
  const lg = new THREE.BufferGeometry().setFromPoints(seg2); map.add(S.unline(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#5BE07A' }))));
  const pg = new THREE.BufferGeometry().setFromPoints(DOTS.filter(d => d.face).map(d => d.face.clone().sub(headC))); map.add(S.unline(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#5BE07A', size: .05, fog: false })))); }
map.position.set(X + 2.7, 3.6, 1.5);

// ── tracks
const hold = (dt, P) => { P.armFwdR = 1.25; P.elbowR = 1.35; P.armOutR = -.1; P.twistR = .25; };
const holdPhoto = (dt, P) => { hold(dt, P); P.armFwdL = 1.4; P.elbowL = .35; P.armOutL = -.05; P.twistL = .4; };
const mTrack = track([
  { t: 0, x: -.2, z: -.3, face: 10, pose: 'idle', expr: 'neutral', look: [0, -.1], fn: hold },
  { t: C.unlock, pose: 'idle', expr: 'happy', look: [0, -.1], fn: hold },
  { t: C.photo, pose: 'idle', expr: 'curious', look: [0, -.1], fn: holdPhoto },
  { t: C.locked, pose: 'idle', expr: 'worried', look: [0, -.1], fn: holdPhoto },
  { t: SEG.A, face: 25, pose: 'idle', expr: 'smug', look: [.5, 0], fn: hold },
  { t: C.photoA, face: 15, pose: 'idle', expr: 'grin', look: [0, -.1], fn: holdPhoto },
  { t: C.locked2, pose: 'idle', expr: 'shocked', look: [0, -.1], fn: holdPhoto },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.2, z: -.3, face: 15, pose: 'idle', expr: 'grin', look: [0, -.1], fn: hold },
  { t: C.no, pose: 'idle', expr: 'grin', look: [0, -.1], fn: hold },
  { t: C.improve, face: 30, pose: 'idle', expr: 'neutral', look: [.5, 0], fn: hold },
  { t: C.huh, face: 25, pose: 'idle', expr: 'dazed', look: [.6, .1], fn: (dt, P) => { P.armFwdL = .9; P.elbowL = 2.3; P.twistL = .3; P.headTilt = .15; } },
  { t: C.card, pose: 'idle', expr: 'curious', look: [.6, .1] },
]);
const lTrack = track([
  { t: 0, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.A, x: 1.05, z: -.5, face: -30, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.locked2 + .2, pose: 'crossed', expr: 'smug', look: [-.6, 0] },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: 1.05, z: -.5, face: -30, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.improve, pose: 'handsHips', expr: 'smug', look: [-.6, 0] },
  { t: C.huh, pose: 'crossed', expr: 'grin', look: [-.6, 0] },
]);
const bigEyes = t => (t >= C.eyes && t < C.open) ? EXPR.closed : (t >= C.open && t < SEG.E ? EXPR.happy : EXPR.neutral);

// ── shots
const SH = [
  { t0: 0, p0: [.45, 1.3, 2.3], p1: [.4, 1.28, 2.05], l0: [-.05, 1.1, -.4], l1: [-.05, 1.1, -.4], fov: 40 },
  { t0: SEG.A, p0: [.35, 1.45, 3.7], p1: [.3, 1.42, 3.4], l0: [.35, 1.05, -.5], l1: [.35, 1.05, -.5], fov: 48 },
  { t0: C.photoA, p0: [.45, 1.3, 2.3], p1: [.4, 1.28, 2.1], l0: [-.05, 1.1, -.4], l1: [-.05, 1.1, -.4], fov: 40 },
  { t0: SEG.B, p0: [X - .4, 3.8, 6.6], p1: [X - .35, 3.75, 6.2], l0: [X - .4, 3.5, .4], l1: [X - .35, 3.5, .4], fov: 54 },
  { t0: C.flat, p0: [X - 1.4, 3.9, 4.2], p1: [X - 1.3, 3.85, 3.9], l0: [X + .2, 3.55, .4], l1: [X + .2, 3.55, .4], fov: 46 },
  { t0: C.face, p0: [X + 1.6, 3.7, 4.6], p1: [X + 1.4, 3.65, 4.3], l0: [X + .2, 3.5, .2], l1: [X + .2, 3.5, .2], fov: 46 },
  { t0: C.cam, p0: [X + 1.3, 3.9, 7.0], p1: [X + 1.4, 3.8, 6.6], l0: [X + 1.8, 3.5, .8], l1: [X + 1.9, 3.5, .8], fov: 50 },
  { t0: C.dark, p0: [X + 1.6, 3.7, 4.6], p1: [X + 1.5, 3.65, 4.2], l0: [X + .2, 3.5, .2], l1: [X + .2, 3.5, .2], fov: 46 },
  { t0: SEG.C, p0: [X + 2.7, 3.0, 5.9], p1: [X + 2.7, 3.0, 5.6], l0: [X + 2.7, 3.3, 1.5], l1: [X + 2.7, 3.3, 1.5], fov: 44 },
  { t0: C.vault, p0: [X + .2, 3.5, 5.6], p1: [X + .1, 3.45, 5.2], l0: [X - 1.4, 3.3, 1.5], l1: [X - 1.4, 3.3, 1.5], fov: 42 },
  { t0: C.eyes, p0: [X - .4, 3.8, 3.6], p1: [X - .5, 3.75, 3.3], l0: [X + .6, 3.6, .2], l1: [X + .6, 3.6, .2], fov: 46 },
  { t0: SEG.E, p0: [.45, 1.3, 2.3], p1: [.4, 1.28, 2.1], l0: [-.05, 1.1, -.4], l1: [-.05, 1.1, -.4], fov: 40 },
  { t0: C.improve, p0: [.35, 1.45, 3.7], p1: [.3, 1.42, 3.4], l0: [.35, 1.05, -.5], l1: [.35, 1.05, -.5], fov: 48 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:600px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 52px/1 "Lilita";color:#fff;background:#221B18;border-radius:16px;padding:12px 18px 8px;white-space:nowrap}
.phone{position:absolute;left:640px;top:330px;width:380px;height:700px;background:#1D1D22;border:10px solid #221B18;border-radius:54px;padding:18px;box-sizing:border-box;transform-origin:50% 100%}
.scr{width:100%;height:100%;border-radius:38px;background:#152040;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;font:400 56px/1.1 "Lilita";color:#fff;text-align:center}.scr b{font-weight:400;font-size:170px;line-height:1}
.nums{position:absolute;left:70px;right:70px;top:330px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:26px 30px;font:700 44px/1.35 "Inter";color:#221B18;transform-origin:50% 0}.nums div{flex:1;text-align:center}.nums h2{margin:0 0 10px;font:400 50px/1 "Lilita";color:#2C8C8A}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:48px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const phoneUI = el('phone', '<div class="scr"><b>🔒</b><span>Locked</span></div>'); const scr = phoneUI.querySelector('.scr');
const setPhone = (k) => { const S2 = { lock: ['🔒', 'Locked', '#152040'], open: ['🔓', 'Unlocked', '#1F6B4A'], no: ['🔒', 'Face not<br>recognised', '#7A2A22'], scan: ['👀', 'Looking…', '#152040'] }[k]; scr.innerHTML = `<b>${S2[0]}</b><span>${S2[1]}</span>`; scr.style.background = S2[2]; };
const hook = el('lb', 'UNLOCKED<br><span style="color:#FFD23F">IN THE DARK</span>', 'left:0;right:0;top:230px;font-size:100px;-webkit-text-stroke:16px #221B18');
const hook2 = el('lb', 'BUT NOT BY A PHOTO', 'left:0;right:0;top:480px;font-size:68px');
const banners = [[SEG.B, 'HOW IT WORKS'], [SEG.C, 'IS IT SAFE?'], [SEG.E, 'THE MASK TEST']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  pic: el('lb', 'JUST A PICTURE?', 'left:0;right:0;top:330px;font-size:90px'),
  shape: el('lb y', 'IT MEASURES A SHAPE', 'left:0;right:0;top:330px;font-size:80px'),
  proj: el('pt', 'DOT PROJECTOR', 'background:#D8453A'),
  thous: el('lb', 'THOUSANDS OF DOTS', 'left:0;right:0;top:330px;font-size:96px'),
  flat: el('lb', 'FLAT PHOTO: NEAT ROWS', 'left:0;right:0;top:330px;font-size:76px'),
  bend: el('lb y', 'REAL FACE: DOTS BEND', 'left:0;right:0;top:330px;font-size:76px'),
  cam: el('lb', 'AN IR CAMERA READS THEM', 'left:0;right:0;top:330px;font-size:70px'), map: el('pt', '3D MAP', 'background:#2DB14F'),
  dark: el('lb', 'INFRARED: WORKS IN THE DARK', 'left:0;right:0;top:330px;font-size:64px'),
  vault: el('lb y', '🔒 STAYS ON THE PHONE', 'left:0;right:0;top:330px;font-size:74px'),
  cloud: el('lb', '☁ NOT UPLOADED', 'left:0;right:0;top:450px;font-size:68px'),
  eyesC: el('lb', 'EYES CLOSED: LOCKED', 'left:0;right:0;top:330px;font-size:76px;color:#FF6B5B'),
  eyesO: el('lb y', 'EYES OPEN: UNLOCKED', 'left:0;right:0;top:330px;font-size:76px'),
  better: el('tag', '<span>"AN IMPROVEMENT"</span>'),
};
const rnum = k => Array.from({ length: 5 }, (_, i) => (((Math.sin(k * 12.9 + i * 78.2) * 43758.5) % 1 + 1) % 1 * 2).toFixed(2));
const nums = el('nums', `<div style="display:flex;gap:26px"><div><h2>YOU NOW</h2><span id="n1"></span></div><div><h2>SAVED</h2><span id="n2"></span></div></div>`);
const n1 = nums.querySelector('#n1'), n2 = nums.querySelector('#n2'); n2.innerHTML = rnum(7).join('<br>');
const matchL = el('lb y', 'MATCH ✓', 'left:0;right:0;top:860px;font-size:110px');
const card = el('card', `<h1>HOW FACE UNLOCK WORKS</h1>${['Thousands of invisible dots.', 'They bend around a real face.', 'A camera builds a 3D map.', 'It is checked on the phone.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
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
  add('night', 0, { d: SEG.B }); add('night', SEG.E, { d: FULL - SEG.E }); add('studio', SEG.B, { d: SEG.E - SEG.B });
  add('unlock', C.unlock); add('deny', C.locked); add('deny', C.locked2); add('paper', C.photo - .2); add('paper', C.photoA - .1);
  add('scan', C.proj, { d: 2.6 }); add('sweep', C.face); add('scan', C.cam + .2, { d: 1.6 }); add('lightsoff', C.dark);
  for (let t = C.nums; t < C.match; t += .25) add('blip', t); add('unlock', C.match);
  add('lock', C.vault + .2); add('deny', C.eyes + .3); add('unlock', C.open + .2);
  add('paper', C.mask - .1); add('deny', C.no); add('boing', C.huh);
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.think + .2, C.shape, C.proj + .3, C.proj + 1.2, C.flat + .2, C.face + .4, C.cam + .3, C.map, C.dark + .3, C.vault + .2, C.vault + 1.2, C.eyes + .3, C.open + .2, C.improve + .3]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 }); add('musicStop', C.dark - .1, { d: 1.6 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), room = sg === 'A' || sg === 'E', dark = t >= C.dark && t < SEG.C;
  if (room) { S.sky('#1A2440', '#1A2440', '#1A2440'); S.sun.intensity = .75; S.hemi.intensity = .9; S.sun.color.set('#9FB6E8'); scene.fog.color.set('#1A2440'); }
  else if (dark) { S.sky('#05070D', '#05070D', '#05070D'); S.sun.intensity = .12; S.hemi.intensity = .18; scene.fog.color.set('#05070D'); }
  else { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#33405E'); }
  scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  big.apply({ crouch: 0, lean: 0, shoulder: 0, headYaw: 0, headPitch: 0, headTilt: 0, armFwdL: .08, armFwdR: .08, armOutL: .12, armOutR: .12, elbowL: .25, elbowR: .25, twistL: 0, twistR: 0, thighL: 0, thighR: 0, kneeL: 0, kneeR: 0 }, bigEyes(t), t, t >= C.open && t < SEG.E ? [-.6, .1] : [0, 0]);
  scene.updateMatrixWorld(true);
  const photoOn = (t >= C.photo && t < SEG.A) || (t >= C.photoA && t < SEG.B);
  photo.visible = photoOn; mask.visible = sg === 'E' && t >= C.mask - .1 && t < C.huh;
  mPhone.visible = M.root.visible && t < C.huh; glow.position.copy(wp(mPhone)).add(v3(0, .1, .25)); glow.intensity = 0;
  mScreen.material.color.set(room ? '#9FE7FF' : '#222');

  // the dots: off, flying from the projector, on the board (flat), then on the face; a map beside it
  const showDots = sg === 'B' || (sg === 'C' && t < C.vault);
  dots.visible = showDots && t >= C.proj; cone.visible = sg === 'B' && t >= C.proj && t < C.flat;
  if (cone.visible) { const L0 = headC.distanceTo(O); cone.scale.set(1, L0, 1); cone.position.copy(O).addScaledVector(dir0, L0 / 2); cone.quaternion.setFromUnitVectors(v3(0, -1, 0), dir0); }
  const boardOn = t >= C.flat - .4 && t < C.face; board.visible = boardOn && sg === 'B';
  const fly = seg(t, C.proj, C.proj + .8), toFace = ss(seg(t, C.face, C.face + .7));
  DOTS.forEach((d, n) => { let p; if (t < C.flat - .4 || !boardOn && t < C.face) { p = d.face || d.board.clone().addScaledVector(dir0, 1.2); p = O.clone().lerp(p, fly); if (!d.face) p = O.clone().lerp(d.board, fly).addScaledVector(dir0, 3 * fly); }
    else if (t < C.face) p = d.board; else p = d.face ? d.board.clone().lerp(d.face, toFace) : (toFace > .5 ? v3(0, -100, 0) : d.board.clone().addScaledVector(dir0, 3 * toFace));
    dotPos[n * 3] = p.x; dotPos[n * 3 + 1] = p.y; dotPos[n * 3 + 2] = p.z; });
  dotGeo.attributes.position.needsUpdate = true;
  map.visible = (t >= C.map && t < C.vault); map.rotation.y = .6 * Math.sin((t - C.map) * .8) - .4; map.scale.setScalar(eo(seg(t, C.map, C.map + .5)) || .001);

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, .1, C.photo); pop(hook2, t, C.photo, C.hookEnd);
  const PW = [[.3, SEG.A], [C.photoA, SEG.B], [C.eyes, SEG.E], [C.mask + .2, C.improve]], pw = PW.find(([a, b]) => t >= a && t < b) || [999, 0];
  pop(phoneUI, t, pw[0], pw[1]); phoneUI.style.left = t >= C.eyes && t < SEG.E ? '60px' : '640px';
  setPhone(t < C.unlock ? 'scan' : t < C.photo ? 'open' : t < SEG.A ? (t < C.locked ? 'scan' : 'lock') : t < SEG.B ? (t < C.locked2 ? 'scan' : 'lock') : t < SEG.E ? (t < C.open + .2 ? 'lock' : 'open') : (t < C.no ? 'scan' : 'no'));
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.8, 'translateX(-50%)');
  pop(L.pic, t, C.think + .2, C.photoA);
  pop(L.shape, t, C.shape, C.proj); pin(L.proj, t, C.proj + .3, C.flat, projL, 0, -90); pop(L.thous, t, C.proj + 1.2, C.flat);
  pop(L.flat, t, C.flat + .2, C.face); pop(L.bend, t, C.face + .4, C.cam);
  pop(L.cam, t, C.cam + .3, C.map); pin(L.map, t, C.map, C.dark, map, 0, -330);
  pop(L.dark, t, C.dark + .3, SEG.C);
  pop(nums, t, C.nums, C.vault); if (t >= C.nums && t < C.vault) n1.innerHTML = rnum(t < C.match ? Math.floor(t * 8) : 7).join('<br>');
  pop(matchL, t, C.match, C.vault);
  pop(L.vault, t, C.vault + .2, C.eyes); pop(L.cloud, t, C.vault + 1.2, C.eyes);
  pop(L.eyesC, t, C.eyes + .3, C.open); pop(L.eyesO, t, C.open + .2, SEG.E);
  pop(L.better, t, C.improve + .3, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
