// Marlo & Laura · Ep. 4 · The Falling Elevator. One set: a building cut open down the front, with the elevator shaft in the
// middle (car, steel ropes, sheave, counterweight, guide rails, governor), lit corridors on the left. Marlo's plans
// (the hook, the fall, the jump, floating) are "imagined" scenes with a vignette. Times in story.js; sound cues in window.EV.
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eio, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(17);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const FH = 3, NF = 11, TOP = NF * FH;          // floor height, floors G..10, machine room above floor 10
const label = s => s === 0 ? 'G' : String(s);

// ── building: corridors on the left (lit), offices on the right (dim), the shaft between, cut open at the front (z ≈ 1.2)
for (let f = 0; f <= NF; f++) {
  const y = f * FH;
  noShadow(mesh(B(4.2, .3, 2.6), '#B9B2A6', [-3.25, y - .15, 0]));      // corridor slab
  noShadow(mesh(B(3.2, .3, 2.6), '#A39C90', [2.75, y - .15, 0]));       // office slab
  if (f === NF) break;
  noShadow(mesh(B(4.2, FH, .2), f % 2 ? '#E6D9BD' : '#DCCDAE', [-3.25, y + FH / 2, -1.2]));
  noShadow(mesh(B(3.2, FH, .2), '#8E9AA8', [2.75, y + FH / 2, -1.2]));
  mesh(B(.9, .06, .9), basic('#FFF3D0'), [-3.0, y + FH - .32, -.1], scene, false);        // ceiling lamp
  const num = canvasTex(256, 256, g => { g.fillStyle = '#2C8C8A'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '400 170px Lilita'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label(f), 128, 140); });
  mesh(new THREE.PlaneGeometry(.75, .75), new THREE.MeshBasicMaterial({ map: num, transparent: true }), [-2.2, y + 1.75, -1.09], scene, false);
  // landing doors in the shaft's left wall
  mesh(B(.08, 2.2, 1.1), '#9AA4AE', [-1.2, y + 1.1, -.05]); mesh(B(.1, .12, 1.3), '#6E7680', [-1.2, y + 2.26, -.05]);
  for (let i = 0; i < 2; i++) { mesh(new THREE.BoxGeometry(.9, 2.0, .7), toon('#5E6B5A'), [2.6, y + 1.0, -.8 + i * 1.4]).scale.set(1, 1, .6); }   // office cabinets
}
noShadow(mesh(B(.1, TOP + 2, 2.2), '#77736E', [-1.25, (TOP + 2) / 2, -.05]));   // shaft walls (behind the landing doors)
noShadow(mesh(B(.1, TOP + 2, 2.2), '#77736E', [1.2, (TOP + 2) / 2, -.05]));
noShadow(mesh(B(2.5, TOP + 2, .1), '#5D5A56', [0, (TOP + 2) / 2, -1.2]));
mesh(B(2.5, .5, 2.2), '#4A4744', [0, -.75, -.05]);                                 // pit
for (const x of [-.45, .45]) { mesh(new THREE.CylinderGeometry(.12, .12, .5, 14), '#E0A030', [x, -.25, .05]); }   // buffers
mesh(B(2.5, .3, 2.6), '#A39C90', [0, TOP + 2.1, 0]);                                 // machine room floor (roof of the shaft)
const sheave = new THREE.Group(); sheave.position.set(0, TOP + 1.2, -.4); scene.add(sheave);
mesh(new THREE.CylinderGeometry(.48, .48, .8, 32).rotateZ(Math.PI / 2), '#6E7680', [0, 0, 0], sheave);
for (let i = 0; i < 6; i++) mesh(B(.04, .9, .06), '#3A3F46', [-.3 + i * .12, 0, .48], sheave);
mesh(B(1.2, 1.0, .9), '#2C8C8A', [-1.0, TOP + 2.75, -.4]);                           // motor
const govW = new THREE.Group(); govW.position.set(.95, TOP + 1.3, .55); scene.add(govW);
mesh(new THREE.CylinderGeometry(.28, .28, .08, 24).rotateX(Math.PI / 2), '#D8453A', [0, 0, 0], govW);
for (let i = 0; i < 4; i++) { const s = mesh(B(.04, .5, .04), '#FFFFFF', [0, 0, .05], govW); s.rotation.z = i * Math.PI / 4; }
const govFly = [-1, 1].map(s => mesh(new THREE.SphereGeometry(.06, 10, 8), '#F2C230', [0, s * .12, .09], govW));
mesh(new THREE.CylinderGeometry(.006, .006, TOP + 1.3, 5), '#2A2A2E', [.95, (TOP + 1.3) / 2 + .0, .83]);    // governor rope (one side)
for (const x of [-.98, .98]) mesh(B(.08, TOP + 1.2, .1), '#B9C1C9', [x, (TOP + 1.2) / 2, -.05]);           // guide rails

// counterweight behind the car
const cw = new THREE.Group(); scene.add(cw);
mesh(B(1.1, 1.6, .25), '#4E5560', [0, 0, 0], cw); for (let i = 0; i < 5; i++) mesh(B(1.12, .04, .27), '#3A3F46', [0, -.6 + i * .3, 0], cw);
// the car (its floor at y = 0 in car space)
const car = new THREE.Group(); scene.add(car);
mesh(B(1.55, .14, 1.5), '#5E4632', [0, -.07, .05], car);
noShadow(mesh(B(1.55, .12, 1.5), '#D9D2C4', [0, 2.46, .05], car));
noShadow(mesh(B(1.55, 2.4, .08), '#C9B48A', [0, 1.2, -.66], car));
noShadow(mesh(B(.08, 2.4, 1.5), '#C9B48A', [.74, 1.2, .05], car));
noShadow(mesh(B(.08, 2.4, .2), '#C9B48A', [-.74, 1.2, -.6], car));
noShadow(mesh(B(.08, .3, 1.5), '#B8A37A', [-.74, 2.25, .05], car));
mesh(B(1.4, .06, .04), '#B9C1C9', [0, .95, -.6], car);                         // hand rail
const doorL = mesh(B(.05, 2.1, .56), '#B9C1C9', [-.72, 1.05, -.2], car), doorR = mesh(B(.05, 2.1, .56), '#B9C1C9', [-.72, 1.05, .36], car);
const panel = mesh(B(.04, .55, .25), '#2A2A2E', [.69, 1.25, .45], car);
for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.025, .025, .02, 10).rotateZ(Math.PI / 2), basic('#E8E8E8'), [.665, 1.4 - i * .08, .45], car, false);
const alarmBtn = mesh(new THREE.CylinderGeometry(.04, .04, .025, 14).rotateZ(Math.PI / 2), basic('#F2C230'), [.665, 1.06, .45], car, false);
const dispTex = canvasTex(256, 128, () => {}), dispC = dispTex.image.getContext('2d');
let dispK = '';
function display(s) { if (s === dispK) return; dispK = s; dispC.fillStyle = '#111'; dispC.fillRect(0, 0, 256, 128); dispC.fillStyle = '#FF5A3C'; dispC.font = '400 96px Lilita'; dispC.textAlign = 'center'; dispC.textBaseline = 'middle'; dispC.fillText(s, 128, 70); dispTex.needsUpdate = true; }
mesh(new THREE.PlaneGeometry(.36, .18), basic('#ffffff', { map: dispTex }), [0, 2.12, -.61], car, false);
const lampMat = basic('#FFF3D0'); mesh(B(.9, .03, .5), lampMat, [0, 2.39, .05], car, false);
const carLight = new THREE.PointLight('#FFE6B8', 6, 4, 1.4); carLight.position.set(0, 2.1, .2); car.add(carLight);
for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.012, .012, 1, 5), '#2A2A2E', [-.3 + i * .12, 0, -.0], scene).userData.rope = 1;
const ropes = scene.children.filter(o => o.userData.rope);
const cwRopes = []; for (let i = 0; i < 6; i++) { const r = mesh(new THREE.CylinderGeometry(.012, .012, 1, 5), '#2A2A2E', [-.3 + i * .12, 0, -.88]); cwRopes.push(r); }
const brakes = [-1, 1].map(s => mesh(B(.1, .22, .16), '#D8453A', [s * .86, .1, -.05], car));
const sparks = (() => { const g = new THREE.BufferGeometry(), p = new Float32Array(60 * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ color: '#FFE45C', size: .05 })); scene.add(S.unline(o)); return { o, p, g }; })();
const sky = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), basic('#1E2A44', { fog: false })); sky.position.set(0, 20, -60); scene.add(S.unline(sky));

// ── car height over time: the real car (stops) and Marlo's imagined fall
const fallHook = t => TOP - 3 - (TOP - 3) * clamp(((t - C.fall0) / 4.2) ** 2);
const fallDiagram = t => (TOP - 3) * (1 - clamp(((t - C.drop0) / (C.drop1 - C.drop0)) ** 2));
function carY(t) {
  if (t < C.hookEnd) return fallHook(t);
  if (t >= C.drop0 - .8 && t < C.jump - .9) return t < C.drop0 ? TOP - 3 : fallDiagram(t);
  if (t < SEG.C) return TOP - 3;
  if (t < SEG.E) { const yS = 5.5 * FH; return t < C.move0 ? TOP - 3 : t < C.stop ? lerp(TOP - 3, yS, eio(seg(t, C.move0, C.stop))) - .06 * Math.exp(-(((t - C.stop) * 8) ** 2)) : yS + .05 * Math.exp(-(t - C.stop) * 6) * Math.sin((t - C.stop) * 30); }
  return 6 * FH;
}
const imagined = t => t < C.hookEnd || (t >= C.drop0 - .8 && t < SEG.B);
const kmh = t => 87 * Math.sqrt(clamp((TOP - 3 - fallDiagram(t)) / (TOP - 3)));

// ── characters (positions in car space; carY is added each frame)
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const mTrack = track([
  { t: 0, x: -.25, z: .2, face: 15, pose: 'crouch', expr: 'grin', look: [0, .3], fly: 1 },
  { t: C.jump0, pose: 'panic', expr: 'grin', look: [0, .5], fly: 1 },
  { jump: 1, t: C.hookEnd, x: -.3, z: .15, face: 25, pose: 'point', expr: 'grin', look: [.6, 0], fn: (dt, P) => { P.armFwdR = 1.2 + .3 * Math.sin(dt * 4); P.elbowR = .6; } },
  { t: C.two, pose: 'idle', expr: 'curious', look: [.8, 0] },
  { jump: 1, t: C.jump - .9, x: 0, z: .15, face: 0, pose: 'crouch', expr: 'grin', look: [0, .3], fly: 1 },
  { t: C.jump, pose: 'pointUp', expr: 'grin', look: [0, .5], fly: 1, fn: (dt, P) => { P.armFwdL = 2.6; P.elbowL = .2; } },
  { jump: 1, t: C.float - .6, x: -.3, z: .2, face: 20, pose: 'idle', expr: 'curious', fly: 1 },
  { t: C.float, pose: 'panic', expr: 'shocked', fly: 1, fn: (dt, P) => { P.thighL = .5 * Math.sin(dt * 9); P.thighR = -.5 * Math.sin(dt * 9); P.kneeL = .6; P.kneeR = .6; } },
  { jump: 1, t: SEG.B, x: -.3, z: .15, face: 25, pose: 'idle', expr: 'neutral', look: [.6, .2] },
  { jump: 1, t: SEG.C, x: -.3, z: .15, face: 20, pose: 'idle', expr: 'happy', look: [.5, 0] },
  { t: C.stop, pose: 'panic', expr: 'shocked', look: [0, .4] },
  { t: C.pry - .5, x: -.42, z: .1, face: -60, pose: 'idle', expr: 'annoyed' },
  { t: C.pry, pose: 'panic', expr: 'annoyed', fn: (dt, P) => { P.armFwdL = 1.5; P.armFwdR = 1.5; P.armOutL = .9; P.armOutR = .9; P.elbowL = .9; P.elbowR = .9; P.lean = .15 + .05 * Math.sin(dt * 12); } },
  { t: C.gap + 1.6, x: -.25, z: .2, face: -60, pose: 'idle', expr: 'shocked', look: [-.6, -.5] },
  { t: C.sit2, x: -.2, z: .25, face: 15, pose: 'sit', expr: 'annoyed', look: [.6, 0] },
  { jump: 1, t: SEG.E, x: -.3, z: .2, face: 20, pose: 'shrug', expr: 'grin', look: [.6, 0] },
  { t: 49.4, pose: 'pointUp', expr: 'grin', look: [0, .4] },
]);
const lTrack = track([
  { t: 0, x: 9, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.hookEnd, x: .35, z: .25, face: -30, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.two, pose: 'pointUp', expr: 'smug', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 2.0; P.elbowR = .4; } },
  { t: C.two + 1.4, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { jump: 1, t: C.drop0 - .8, x: 9, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.float - .6, x: .35, z: .2, face: -20, pose: 'idle', expr: 'neutral', fly: 1 },
  { t: C.float, pose: 'panic', expr: 'worried', fly: 1 },
  { jump: 1, t: SEG.B, x: .35, z: .2, face: -30, pose: 'crossed', expr: 'smug', look: [-.6, .2] },
  { jump: 1, t: SEG.C, x: .35, z: .2, face: -25, pose: 'idle', expr: 'neutral', look: [-.5, 0] },
  { t: C.stop, pose: 'idle', expr: 'worried', look: [0, .4] },
  { t: C.alarm - .5, x: .42, z: .4, face: 90, pose: 'idle', expr: 'neutral' },
  { t: C.alarm, pose: 'point', expr: 'neutral', fn: (dt, P) => { P.armFwdR = 1.35; P.elbowR = .25; } },
  { t: C.sit, x: .3, z: .3, face: -20, pose: 'sit', expr: 'neutral', look: [-.6, 0] },
  { t: C.gap + 1.2, pose: 'sit', expr: 'worried', look: [-.8, 0] },
  { t: C.sit2, pose: 'sit', expr: 'smug', look: [-.6, 0] },
  { jump: 1, t: SEG.E, x: .35, z: .25, face: -25, pose: 'crossed', expr: 'smug', look: [-.6, 0] },
  { t: 50.0, pose: 'point', expr: 'smug', look: [.2, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .3; } },
]);
// a character's extra height in car space: jumping, floating
function extraY(who, t) {
  if (who === 'm' && t >= C.jump0 && t < C.hookEnd) return .5 * Math.sin(Math.PI * seg(t, C.jump0, C.jump0 + .8));
  if (who === 'm' && t >= C.jump && t < C.float - .6) return .55 * Math.sin(Math.PI * seg(t, C.jump, C.jump + .9));
  if (t >= C.float && t < SEG.B) return .3 * eo(seg(t, C.float, C.float + 1.2)) + .06 * Math.sin(t * 3 + (who === 'm' ? 0 : 1.7));
  return 0;
}

// ── shots: each in world space or following the car (follow: 1 adds carY to both points)
const SH = [
  { t0: 0, p0: [.25, 1.25, 2.4], p1: [.2, 1.2, 2.1], l0: [-.2, .8, 0], l1: [-.2, .8, 0], follow: 1, fov: 44, shake: t => .02 + .02 * seg(t, 0, 2.4) },
  { t0: C.hookCut, p0: [3.5, 4, 9], p1: [3.0, 3, 8], l0: [0, 1.0, 0], l1: [0, 1.0, 0], follow: 1, fov: 40, shake: () => .03 },
  { t0: C.hookEnd, p0: [.3, 1.4, 4.4], p1: [.25, 1.35, 4.0], l0: [0, 1.0, 0], l1: [0, 1.0, 0], follow: 1, fov: 42 },
  { t0: C.two - .2, p0: [-.3, 1.4, 3.4], p1: [-.25, 1.4, 3.2], l0: [.3, 1.2, 0], l1: [.3, 1.2, 0], follow: 1, fov: 40 },
  { t0: C.drop0 - .8, p0: [0, TOP / 2 + 1, 70], p1: [0, TOP / 2 + 1, 66], l0: [0, TOP / 2 - 1, 0], l1: [0, TOP / 2 - 1, 0], fov: 32 },
  { t0: C.jump - .9, p0: [.1, 1.3, 4.3], p1: [.1, 1.35, 4.0], l0: [0, 1.1, 0], l1: [0, 1.2, 0], follow: 1, fov: 44 },
  { t0: C.float - .6, p0: [.1, 1.5, 4.4], p1: [.05, 1.55, 4.1], l0: [0, 1.3, 0], l1: [0, 1.35, 0], follow: 1, fov: 44 },
  { t0: SEG.B, p0: [-5, TOP - 2, 16], p1: [-4.5, TOP - 2.2, 14.5], l0: [0, TOP - 2.2, 0], l1: [0, TOP - 2.2, 0], fov: 34 },
  { t0: C.ropes, p0: [1.4, TOP - .2, 4.2], p1: [1.2, TOP + .1, 3.8], l0: [0, TOP + .3, -.3], l1: [0, TOP + .7, -.3], fov: 40 },
  { t0: C.gov - .4, p0: [.6, TOP + 1.5, 2.6], p1: [.65, TOP + 1.45, 2.3], l0: [.95, TOP + 1.3, .55], l1: [.95, TOP + 1.3, .55], fov: 36 },
  { t0: C.brake - .2, p0: [1.07, .45, 1.9], p1: [1.07, .42, 1.6], l0: [.92, .12, -.05], l1: [.92, .12, -.05], follow: 1, fov: 50 },
  { t0: SEG.C, p0: [.3, 1.4, 4.4], p1: [.25, 1.35, 4.0], l0: [0, 1.0, 0], l1: [0, 1.0, 0], follow: 1, fov: 42, shake: t => t > C.stop && t < C.stop + .5 ? .04 * Math.exp(-(t - C.stop) * 6) : 0 },
  { t0: C.pry - .4, p0: [.2, 1.45, 3.6], p1: [.15, 1.4, 3.3], l0: [-.55, 1.05, .1], l1: [-.55, 1.05, .1], follow: 1, fov: 42 },
  { t0: C.alarm - .5, p0: [-.5, 1.35, 3.6], p1: [-.45, 1.25, 3.3], l0: [.45, 1.0, .3], l1: [.4, .8, .3], follow: 1, fov: 42 },
  { t0: C.gap, p0: [-1.2, 17.2, 11], p1: [-1.0, 17.0, 10], l0: [-.6, 16.9, 0], l1: [-.6, 16.9, 0], fov: 36 },
  { t0: C.sit2 - .3, p0: [0, 1.1, 4.0], p1: [0, 1.05, 3.6], l0: [0, .7, 0], l1: [0, .7, 0], follow: 1, fov: 44 },
  { t0: SEG.E, p0: [.3, 1.4, 4.6], p1: [.2, 1.3, 4.2], l0: [0, 1.05, 0], l1: [0, 1.05, 0], follow: 1, fov: 42 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
#vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 45%,rgba(20,10,40,.75) 100%)}
.plan{position:absolute;left:60px;top:90px;font:400 48px/1 "Lilita";color:#fff;background:#7A4BB0;border:7px solid #221B18;border-radius:18px;padding:12px 22px 8px;transform:rotate(-4deg)}
.spd{position:absolute;right:60px;top:560px;text-align:center;font:400 150px/1 "Lilita";color:#FFD23F;-webkit-text-stroke:18px #221B18;paint-order:stroke fill}.spd small{display:block;font-size:64px;color:#fff;-webkit-text-stroke:11px #221B18}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 47px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 80px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:50px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const vig = el('', ''); vig.id = 'vig';
const plan = el('plan', "MARLO'S PLAN 💭");
const hook = el('lb', 'CAN YOU SURVIVE<br><span style="color:#FFD23F">A FALLING ELEVATOR?</span>', 'left:0;right:0;top:230px;font-size:92px;-webkit-text-stroke:16px #221B18');
const tease = el('tag', '<span>THE REAL DANGER IS AT THE END</span>');
const spd = el('spd', '0<small>km/h</small>');
const banners = [[C.drop0 - .8, 'PROBLEM <b style="color:#FFD23F;font-weight:400">1</b>: SPEED'], [C.float - .6, 'PROBLEM <b style="color:#FFD23F;font-weight:400">2</b>: FREE FALL'], [SEG.B, 'WHY IT WON\'T FALL'], [SEG.C, 'THE REAL DANGER']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  floors: el('lb', '10 FLOORS ≈ 30 m', 'left:0;right:0;top:330px;font-size:72px'),
  jumpL: el('lb', 'BEST JUMP: <span style="color:#5BE07A">−11</span> km/h', 'left:0;right:0;top:300px;font-size:74px'),
  still: el('lb', 'STILL <span style="color:#FF6B5B">76 km/h</span>', 'left:0;right:0;top:420px;font-size:96px'),
  floatL: el('lb', 'YOU FALL <span style="color:#FFD23F">WITH</span> THE CAR<br>NOTHING TO PUSH ON', 'left:0;right:0;top:420px;font-size:72px'),
  never: el('lb y', 'ALMOST NEVER HAPPENS', 'left:0;right:0;top:330px;font-size:76px'),
  ropesL: el('lb', 'SEVERAL STEEL ROPES<br><span style="color:#FFD23F">ANY ONE HOLDS THE CAR</span>', 'left:0;right:0;top:330px;font-size:68px'),
  govL: el('lb', 'TOO FAST? <span style="color:#FFD23F">GOVERNOR TRIPS</span>', 'left:0;right:0;top:330px;font-size:68px'),
  brakeL: el('lb', 'SAFETY BRAKES<br><span style="color:#FFD23F">GRAB THE RAILS</span>', 'left:0;right:0;top:330px;font-size:76px'),
  stuck: el('lb', 'STUCK BETWEEN FLOORS', 'left:0;right:0;top:330px;font-size:72px'),
  gapL: el('lb', '<span style="color:#FF6B5B">THE GAP</span> ↓', 'left:120px;top:1020px;font-size:84px'),
  outL: el('lb', '<span style="color:#FF6B5B">✗</span> CLIMBING OUT', 'left:0;right:0;top:330px;font-size:76px'),
  safe: el('lb', '<span style="color:#5BE07A">✓</span> STAY INSIDE', 'left:0;right:0;top:300px;font-size:84px'),
  alarmL: el('lb y', '🔔 PRESS ALARM · WAIT', 'left:0;right:0;top:420px;font-size:72px'),
};
const card = el('card', `<h1>LAURA'S RULES<small>ELEVATORS</small></h1>${['Falling? A jump won\'t save you.', 'Ropes, governor, brakes: it won\'t fall.', 'Stuck? Never climb out.', 'Press the alarm. Wait for help.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
svg.innerHTML = `<g id="arrow"><path d="M0 -120 L0 60" stroke="#221B18" stroke-width="44"/><path d="M0 -120 L0 60" stroke="#FF6B5B" stroke-width="26"/><path d="M-60 40 L0 130 L60 40 Z" fill="#FF6B5B" stroke="#221B18" stroke-width="10" stroke-linejoin="round"/></g>
<g id="up"><path d="M0 120 L0 -40" stroke="#221B18" stroke-width="40"/><path d="M0 120 L0 -40" stroke="#5BE07A" stroke-width="22"/><path d="M-55 -20 L0 -110 L55 -20 Z" fill="#5BE07A" stroke="#221B18" stroke-width="10" stroke-linejoin="round"/></g>`;
const arrow = svg.querySelector('#arrow'), up = svg.querySelector('#up');
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  for (const [tr, who] of [[mTrack, 'm'], [lTrack, 'l']]) for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i], b = tr[i + 1]; if (a.fly || b.jump) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < .1 || d > 3) continue;
    add('step', a.t + (b.t - a.t) * .5, { who });
  }
  add('snap', C.fall0); add('fall', C.fall0, { d: C.hookEnd - C.fall0 }); add('rattle', C.fall0, { d: C.hookEnd - C.fall0 }); add('whoosh', C.jump0); add('freeze', C.hookEnd - .05);
  add('hum', C.hookEnd, { d: C.drop0 - .8 - C.hookEnd }); add('ding', C.hookEnd + .2);
  add('fall', C.drop0, { d: C.drop1 - C.drop0 }); add('thud', C.drop1); add('whoosh', C.jump); add('float', C.float, { d: SEG.B - C.float });
  add('hum', SEG.B, { d: SEG.C - SEG.B }); add('creak', C.ropes + .3); add('whirr', C.gov, { d: 1.4 }); add('clack', C.gov + 1.2); add('screech', C.brake, { d: 1.1 });
  add('hum', C.move0, { d: C.stop - C.move0 }); add('jolt', C.stop); add('flicker', C.stop + .1, { d: 1.2 }); add('strain', C.pry, { d: 2.0 }); add('bell', C.alarm); add('bell', C.alarm + .7); add('sitdown', C.sit + .3);
  add('ding', SEG.E + .1); add('doors', SEG.E + .3);
  for (const t of [C.drop0 - .8, C.float - .6, SEG.B, SEG.C]) add('banner', t);
  for (const t of [C.drop0 + .2, C.jump + .3, C.jump + 1.3, C.float + .4, SEG.B + .3, C.ropes + .5, C.gov + .2, C.brake + .2, C.stop + .4, C.gap + .3, C.gap + 1.6, C.sit2 + .1, C.sit2 + 1.0]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', C.drop0 - .3, { d: C.drop1 - C.drop0 + .8 }); add('musicStop', C.stop - .1, { d: 2.0 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), im = imagined(t);
  S.sky('#1E2A44', '#2E3B5C', '#3A4870'); scene.fog.color.set('#2E3B5C'); scene.fog.near = 40; scene.fog.far = 220;
  S.sun.intensity = 1.25; S.hemi.intensity = 1.25; S.sun.color.set('#FFF3E0'); S.hemi.color.set('#FFFFFF');
  const cy = carY(t); car.position.set(0, cy, 0);
  cw.position.set(0, Math.max(1.0, TOP - cy - 1.2), -.88);
  for (const r of ropes) { const y0 = cy + 2.52, y1 = TOP + 1.2; r.position.y = (y0 + y1) / 2; r.scale.y = Math.max(.01, y1 - y0); r.visible = !(t < C.hookEnd && t > C.fall0); }   // hook: the ropes snapped
  for (const r of cwRopes) { const y0 = cw.position.y + .8, y1 = TOP + 1.2; r.position.y = (y0 + y1) / 2; r.scale.y = Math.max(.01, y1 - y0); }
  sheave.rotation.x = -cy * 2.1;
  govW.rotation.z = -cy * 3.6 - (t >= C.gov && t < C.gov + 1.4 ? (t - C.gov) ** 2 * 14 : 0);
  const fly = t >= C.gov && t < SEG.C ? .1 * ss(seg(t, C.gov + .6, C.gov + 1.2)) : 0; govFly.forEach((f, i) => f.position.y = (i ? 1 : -1) * (.12 + fly));
  const bk = t >= C.brake && t < SEG.C ? ss(seg(t, C.brake, C.brake + .25)) : 0; brakes.forEach((b, i) => b.position.x = (i ? 1 : -1) * (.86 + .06 * bk));
  sparks.o.visible = t >= C.brake && t < C.brake + 1.1;
  if (sparks.o.visible) { for (let i = 0; i < 60; i++) { const s = i < 30 ? -1 : 1, a = i * 2.39 + Math.floor(t * 20); sparks.p.set([s * (.95 + .08 * Math.cos(a)), cy + .1 + ((i * 7 + Math.floor(t * 30)) % 10) / 10 * .5, -.05 + .1 * Math.sin(a)], i * 3); } sparks.g.attributes.position.needsUpdate = true; }
  const open = sg === 'C' && t >= C.pry + .4 ? .2 * ss(seg(t, C.pry + .4, C.pry + 1.6)) : sg === 'E' ? .5 * ss(seg(t, SEG.E + .3, SEG.E + 1.2)) : 0;
  doorL.position.z = -.2 - open; doorR.position.z = .36 + open;
  const flick = sg === 'C' && t > C.stop && t < C.stop + 1.3 && Math.sin(t * 61) > .3;
  carLight.intensity = 0; lampMat.color.set(flick ? '#5A5650' : '#FFF3D0');
  alarmBtn.material.color.set(t >= C.alarm && t < C.alarm + .25 || (t >= 50.0 && t < 50.3) ? '#FF6B5B' : '#F2C230');
  display(t < C.hookEnd || (t >= C.drop0 - .8 && t < C.jump - .9) ? label(Math.max(0, Math.round(cy / FH))) : sg === 'C' && t >= C.stop ? (Math.sin(t * 6) > 0 ? '—' : '?') : label(Math.round(cy / FH)));

  // characters
  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.position.y += cy + extraY('m', t); La.root.position.y += cy + extraY('l', t);
  La.root.visible = La.root.position.x < 5;

  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  if (s.follow) { P.y += cy; Lk.y += cy; }
  const sh = s.shake ? s.shake(t) : 0;
  if (sh) { P.x += sh * (Math.sin(t * 47) + .6 * Math.sin(t * 71)); P.y += sh * Math.sin(t * 53 + 1); }
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z); S.sun.position.y = Lk.y + 30; S.sun.target.position.y = Lk.y; S.sun.target.updateMatrixWorld();

  // overlays
  vig.style.display = plan.style.display = im ? 'block' : 'none';
  pop(hook, t, 0, C.hookEnd); pop(tease, t, .9, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 2.2, 'translateX(-50%)');
  const showSpd = (t >= C.drop0 && t < C.jump + 2.6);
  spd.style.display = showSpd ? 'block' : 'none';
  if (showSpd) spd.firstChild.textContent = t < C.jump ? Math.round(kmh(Math.min(t, C.drop1))) : t < C.jump + 1.3 ? 87 : 76;
  pop(L.floors, t, C.drop0 + .2, C.drop1 + .6);
  pop(L.jumpL, t, C.jump + .3, C.float - .6); pop(L.still, t, C.jump + 1.3, C.float - .6);
  pop(L.floatL, t, C.float + .4, SEG.B);
  pop(L.never, t, SEG.B + 2.3, C.ropes); pop(L.ropesL, t, C.ropes + .5, C.gov - .4); pop(L.govL, t, C.gov + .2, C.brake - .2); pop(L.brakeL, t, C.brake + .2, SEG.C);
  pop(L.stuck, t, C.stop + .4, C.pry - .4); pop(L.outL, t, C.gap + .3, C.sit2 - .3); pop(L.gapL, t, C.gap + 1.6, C.sit2 - .3);
  pop(L.safe, t, C.sit2 + .1, SEG.E); pop(L.alarmL, t, C.sit2 + 1.0, SEG.E);
  pop(card, t, SEG.E + .3, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (t >= C.gap + 1.6 && t < C.sit2 - .3) { const [x, y] = proj(v3(-.95, 5.5 * FH - .7, .4)); arrow.style.display = 'block'; arrow.setAttribute('transform', `translate(${x} ${y - 140 + 14 * Math.sin(t * 8)})`); } else arrow.style.display = 'none';
  if (t >= C.jump + .3 && t < C.float - .6) { up.style.display = 'block'; up.setAttribute('transform', `translate(880 ${1020 - 20 * Math.sin(t * 7)})`); } else up.style.display = 'none';
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
