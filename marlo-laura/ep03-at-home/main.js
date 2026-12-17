// Marlo & Laura · Ep. 3 · Laura's Rules: At Home. Gas at night, an earthquake, a sparking toaster, a carbon monoxide alarm.
// Sets far apart in one scene: kitchen x≈0, bedroom x≈100, living room x≈200, the house from outside x≈300.
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eio, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(31);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function canvasTex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.NoColorSpace; return t; }
const texMat = tex => new THREE.MeshToonMaterial({ map: tex, gradientMap: toon('#fff').gradientMap });
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.D ? 'D' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const noShadow = m => { m.castShadow = false; return m; };
const puffMat = c => new THREE.MeshToonMaterial({ color: c, gradientMap: toon('#fff').gradientMap, transparent: true, depthWrite: false });
function points(n, col, size) { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, fog: false })); scene.add(S.unline(o)); return { o, p, g }; }
function room(X, floorCol, wallCol, w = 7, d = 5) {
  const wood = canvasTex(64, 256, g => { g.fillStyle = floorCol; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 4; i++) g.fillRect(i * 16, 0, 2, 256); }, w / 1.2, 1);
  mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), texMat(wood), [X, 0, -.1]);
  noShadow(mesh(B(w, 2.8, .1), wallCol, [X, 1.4, -2.15])); noShadow(mesh(B(.1, 2.8, d), wallCol, [X + w / 2, 1.4, -.1])); noShadow(mesh(B(.1, 2.8, d), wallCol, [X - w / 2, 1.4, -.1]));
  mesh(B(w, .12, .04), '#FFFFFF', [X, .06, -2.09]);
}
function door(x, z, col = '#8A5A3A') { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mesh(B(.95, 2.1, .06), col, [0, 1.05, 0], g); mesh(new THREE.SphereGeometry(.035, 10, 8), '#D9B54A', [.36, 1.0, .05], g); mesh(B(1.1, .08, .08), '#FFFFFF', [0, 2.14, 0], g); return g; }

// ── kitchen (x≈0): island cooktop at z = 0, toaster and a switched power strip on the island
{
  const floorTex = canvasTex(128, 128, g => { g.fillStyle = '#EDE4D3'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#C9B99E'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, 8, 8);
  mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), texMat(floorTex), [0, 0, 0]);
  const tileTex = canvasTex(128, 128, g => { g.fillStyle = '#F4EEE2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#D9CFBF'; g.lineWidth = 4; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }, 6, 3);
  mesh(B(8, 3, .1), [texMat(tileTex), texMat(tileTex), toon('#EEE7DA'), toon('#EEE7DA'), texMat(tileTex), texMat(tileTex)], [0, 1.5, -2.25]);
  mesh(B(.1, 3, 5), '#E9DFCC', [-3.4, 1.5, .2]);
  mesh(B(1.4, 1.0, .06), '#FFFFFF', [.9, 1.75, -2.18]); mesh(B(1.25, .85, .04), '#8FD0F2', [.9, 1.75, -2.15]);
  mesh(B(4.4, .9, .65), '#7FA7A3', [0, .45, -1.9]); mesh(B(4.5, .06, .7), '#E6DCC8', [0, .92, -1.9]);
  mesh(B(.85, 1.95, .7), '#F7F7F4', [-2.6, .975, -1.85]); mesh(B(.05, .5, .05), '#B9C1C9', [-2.25, 1.35, -1.47]);
  mesh(B(2.8, .88, .7), '#7FA7A3', [.1, .44, 0]); mesh(B(2.9, .06, .78), '#E6DCC8', [.1, .91, 0]);
  mesh(B(.95, .02, .62), '#2A2A2E', [-.45, .945, 0]);
}
const toaster = new THREE.Group(); toaster.position.set(.45, .94, -.05); scene.add(toaster);
mesh(B(.36, .22, .2), '#C9D1D8', [0, .11, 0], toaster); for (const x of [-.07, .07]) mesh(B(.04, .01, .14), '#2A2A2E', [x, .225, 0], toaster); mesh(B(.03, .05, .04), '#2A2A2E', [.2, .14, 0], toaster);
const strip = new THREE.Group(); strip.position.set(1.05, .94, -.15); scene.add(strip);
mesh(B(.34, .05, .1), '#F2F2EE', [0, .025, 0], strip); const stripSw = mesh(B(.06, .04, .06), '#E0402F', [-.12, .06, 0], strip);
const cord = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v3(.63, .97, -.05), v3(.85, .94, -.05), v3(.9, .96, -.15)), 16, .012, 5), '#2A2A2E', [0, 0, 0]);
const cup = mesh(new THREE.CylinderGeometry(.06, .05, .16, 14), basic('#9ED3F0', { transparent: true, opacity: .8 }), [-.95, .99, .12]);
const toastSmoke = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), puffMat('#6E6A66')); m.userData = { ph: i / 10, a: rnd() * 6 }; scene.add(S.unline(m)); toastSmoke.push(m); }
const tSpark = points(40, '#FFE45C', .05);

// ── bedroom (x≈100), night: bed, window, door, light switch, CO alarm
const X1 = 100;
room(X1, '#B98B5E', '#9FB3C9');
mesh(B(1.3, .45, 2.1), '#7A5232', [X1 - .8, .225, -1.05]); mesh(B(1.2, .2, 2.0), '#F4F1EA', [X1 - .8, .55, -1.05]); mesh(B(1.3, .9, .08), '#7A5232', [X1 - .8, .7, -2.08]);
mesh(B(.6, .12, .35), '#FFFFFF', [X1 - .8, .7, -1.8]);
const blanket = mesh(B(1.24, .1, 1.25), '#3E6FB0', [X1 - .8, .7, -.6]);
mesh(B(.45, .5, .4), '#7A5232', [X1 + .25, .25, -1.85]); mesh(new THREE.CylinderGeometry(.1, .14, .2, 14), '#F2D27A', [X1 + .25, .62, -1.85]);
const winX = X1 - 2.3;
mesh(B(1.3, 1.2, .08), '#FFFFFF', [winX, 1.5, -2.1]); mesh(B(1.15, 1.05, .04), basic('#1D3159'), [winX, 1.5, -2.06], scene, false);
const pane = mesh(B(.58, 1.05, .03), basic('#3A5590', { transparent: true, opacity: .7 }), [winX - .29, 1.5, -2.03], scene, false);
for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(.015, 6, 4), basic('#FFF6C9'), [winX - .4 + rnd() * .8, 1.2 + rnd() * .6, -2.05], scene, false);
const bedDoor = door(X1 + 2.3, -2.08);
const swPlate = mesh(B(.1, .15, .02), '#FFFFFF', [X1 + 1.45, 1.25, -2.09]); mesh(B(.03, .06, .03), '#E8E8E8', [0, 0, .02], swPlate);
const coAlarm = mesh(new THREE.CylinderGeometry(.09, .09, .04, 18).rotateX(Math.PI / 2), '#FFFFFF', [X1 + .9, 2.3, -2.08]);
const coLed = mesh(new THREE.SphereGeometry(.022, 10, 8), basic('#FF2A1A'), [X1 + .9, 2.3, -2.05], scene, false);
const gas = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.18 + rnd() * .2, 12, 8), puffMat('#9BD45A')); m.userData = { x: X1 - 2.5 + rnd() * 5, y: .4 + rnd() * 1.8, z: -1.9 + rnd() * 3, ph: rnd() * 6 }; scene.add(S.unline(m)); gas.push(m); }
const swSpark = points(36, '#FFE45C', .03);

// ── living room (x≈200): dining table, a bookcase that falls, sofa, a hanging lamp
const X2 = 200;
room(X2, '#C9A27A', '#E7D7B9');
const table = new THREE.Group(); table.position.set(X2 - .4, 0, -.55); scene.add(table);
mesh(B(1.5, .07, 1.0), '#8A5A3A', [0, .98, 0], table); for (const [x, z] of [[-.68, -.43], [.68, -.43], [-.68, .43], [.68, .43]]) mesh(B(.07, .95, .07), '#6E4630', [x, .475, z], table);
mesh(B(2.0, .02, 1.6), '#B5523F', [X2 - .4, .01, -.5]);
mesh(B(1.8, .45, .8), '#5E7FA8', [X2 - 2.6, .3, -1.6]); mesh(B(1.8, .5, .2), '#4E6B8F', [X2 - 2.6, .75, -1.95]);
const bcPivot = new THREE.Group(); bcPivot.position.set(X2 + 2.0, 0, -1.65); scene.add(bcPivot);
mesh(B(.95, 1.9, .4), '#8A5A3A', [0, .95, -.2], bcPivot);
const BOOKCOL = ['#D8453A', '#2C8C8A', '#F2C230', '#3E6FB0', '#7A4B2C', '#9BD45A'];
const books = [];
for (let s = 0; s < 4; s++) { mesh(B(.88, .03, .36), '#6E4630', [0, .2 + s * .45, -.18], bcPivot); for (let i = 0; i < 6; i++) { const b = mesh(B(.1, .3, .26), BOOKCOL[(i + s) % 6], [-.33 + i * .13, .37 + s * .45, -.15], bcPivot); Object.assign(b.userData, { s, i, vx: (rnd() - .5) * 2, vz: .5 + rnd() * 1.6, sp: rnd() * 8 }); books.push(b); } }
const lampG = new THREE.Group(); lampG.position.set(X2 - .4, 2.75, -.55); scene.add(lampG);
mesh(new THREE.CylinderGeometry(.008, .008, .7, 6), '#2A2A2E', [0, -.35, 0], lampG); mesh(new THREE.ConeGeometry(.22, .2, 18, 1, true), '#F2C230', [0, -.78, 0], lampG).material.side = THREE.DoubleSide;
const frame = new THREE.Group(); frame.position.set(X2 - 1.4, 2.1, -2.08); scene.add(frame); mesh(B(.6, .45, .03), '#7A4B2C', [0, -.25, 0], frame); mesh(B(.5, .35, .01), '#8FD0F2', [0, -.25, .02], frame);
door(X2 + 2.95, -2.08);
const dust = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), puffMat('#E6DFD2')); m.userData = { a: rnd() * 6.28, r: .3 + rnd() * .9 }; scene.add(S.unline(m)); dust.push(m); }

// ── the house from outside (x≈300), night
const X3 = 300;
mesh(new THREE.PlaneGeometry(80, 60).rotateX(-Math.PI / 2), '#3F6B45', [X3, 0, 0]);
mesh(B(1.2, .02, 6), '#9C978D', [X3, .01, -1.5]);
mesh(B(9, 3.6, .4), '#E3D6BE', [X3, 1.8, -4.6]);
const roof = mesh(new THREE.CylinderGeometry(.01, 5.4, 1.8, 4, 1).rotateY(Math.PI / 4), '#7A3B34', [X3, 4.5, -4.6]); roof.scale.set(1.2, 1, .35);
mesh(B(1.0, 2.1, .1), '#5C3A26', [X3, 1.05, -4.38]);
for (const x of [-2.6, 2.6]) { mesh(B(1.3, 1.1, .1), basic('#FFD97A'), [X3 + x, 2.0, -4.36], scene, false); mesh(B(1.4, .08, .12), '#FFFFFF', [X3 + x, 1.42, -4.34]); }
const pole = mesh(new THREE.CylinderGeometry(.06, .08, 4, 10), '#3A3F46', [X3 + 3.2, 2, .4]); mesh(new THREE.SphereGeometry(.22, 14, 10), basic('#FFE9A8'), [X3 + 3.2, 4.1, .4], scene, false);
const moon = mesh(new THREE.SphereGeometry(5, 20, 14), basic('#F4F1EA', { fog: false }), [X3 - 40, 45, -150], scene, false);
for (let i = 0; i < 80; i++) mesh(new THREE.SphereGeometry(.25, 6, 4), basic('#FFFFFF', { fog: false }), [X3 - 120 + rnd() * 240, 30 + rnd() * 70, -170], scene, false);
for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + rnd(), 1), toon('#2F5A36')); t.position.set(X3 + (i < 3 ? -7 - i * 2.5 : 7 + (i - 3) * 2.5), 1.6, -6 - rnd() * 4); scene.add(S.outline(t)); }

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const reachFn = (dt, P) => { const k = ss(clamp(dt / .6)); P.armFwdR = lerp(.3, 1.55, k); P.elbowR = lerp(.4, .15, k); };
const mTrack = track([
  { t: 0, x: X1 + 1.2, z: -1.68, face: 150, pose: 'point', expr: 'happy', look: [.4, 0], fn: (dt, P) => { P.armFwdR = 1.5 + .04 * dt; P.elbowR = .15; } },
  { jump: 1, t: SEG.A + C.hookEnd, x: X1 - .8, z: -1.7, face: 0, y: .38, pose: 'seated', expr: 'dazed', look: [0, 0] },
  { t: C.sniff, x: X1 - .8, z: -1.7, y: .38, pose: 'seated', expr: 'curious', look: [.6, .3], fn: (dt, P) => { P.headPitch = -.15 + .06 * Math.sin(dt * 9); } },
  { jump: 1, t: C.walk, x: X1 - .05, z: -.35, face: 120, y: 0, pose: 'idle', expr: 'neutral', look: [.5, 0] },
  { t: C.reach - .1, x: X1 + 1.2, z: -1.68, face: 150, pose: 'point', expr: 'happy', look: [.4, 0], fn: reachFn },
  { t: C.grab, pose: 'point', expr: 'shocked', look: [.8, 0], fn: (dt, P) => { P.armFwdR = 1.4; P.elbowR = .2; P.headYaw = -.5; } },
  { jump: 1, t: C.tiptoe, x: X1 + 1.0, z: -1.2, face: 120, pose: 'idle', expr: 'worried', look: [.5, 0] },
  { t: 15.0, x: X1 + 2.1, z: -1.75, face: 160, pose: 'idle', expr: 'worried' },
  { jump: 1, t: C.outside, x: X3 - .42, z: .8, face: 18, pose: 'idle', expr: 'worried', look: [.6, 0] },
  { jump: 1, t: SEG.B, x: X2 + .25, z: .6, face: 10, pose: 'idle', expr: 'curious', look: [0, .6] },
  { t: 18.6, pose: 'panic', expr: 'shocked', look: [0, .5] },
  { t: C.run, x: X2 + .25, z: .6, face: 60, pose: 'panic', expr: 'shocked' },
  { t: C.stop - .3, x: X2 + 1.2, z: .9, face: 70, pose: 'panic', expr: 'shocked', look: [.8, 0], fly: 1 },
  { t: C.stop, pose: 'panic', expr: 'shocked', fn: (dt, P) => { P.lean = -.25 * Math.exp(-dt * 2); } },
  { jump: 1, t: C.cover, x: X2 - .05, z: -.4, face: 0, pose: 'crawl', expr: 'worried', look: [0, .4] },
  { jump: 1, t: SEG.C, x: -.3, z: -.8, face: 0, pose: 'idle', expr: 'curious', look: [.6, -.3] },
  { t: C.cup, pose: 'hold', expr: 'grin', look: [.6, -.3], fn: (dt, P) => { const k = ss(clamp(dt / .5)); P.armFwdR = lerp(.3, 1.3, k); P.elbowR = lerp(.3, .7, k); P.armFwdL = .2; } },
  { t: C.off + .2, pose: 'hold', expr: 'neutral', look: [.8, 0], fn: (dt, P) => { P.armFwdR = 1.0; P.elbowR = 1.0; } },
  { t: C.arc, pose: 'panic', expr: 'shocked', look: [0, 0] },
  { t: C.cut, pose: 'shrug', expr: 'grin', look: [.8, 0] },
  { jump: 1, t: SEG.D, x: X1 - .8, z: -1.7, face: 0, y: .38, pose: 'seated', expr: 'annoyed', look: [.6, .6] },
  { jump: 1, t: C.window, x: winX + .75, z: -1.5, face: 250, y: 0, pose: 'pointUp', expr: 'smug', fn: (dt, P) => { P.armFwdR = 1.9; P.elbowR = .3; } },
  { jump: 1, t: C.bed, x: X1 - .8, z: -.3, face: 0, y: .62, pose: 'idle', expr: 'smug', lying: 1, look: [0, 0] },
  { jump: 1, t: C.wake, x: X1 + .3, z: -.6, face: 80, y: 0, pose: 'idle', expr: 'dazed' },
  { t: C.wake + .8, pose: 'idle', expr: 'dazed' },
  { t: C.outside2 - .05, x: X1 + 2.1, z: -1.75, face: 160, pose: 'idle', expr: 'dazed' },
  { jump: 1, t: C.outside2, x: X3 - .42, z: .8, face: 18, pose: 'idle', expr: 'dazed', look: [.6, 0] },
  { t: C.notEnough, pose: 'idle', expr: 'worried', look: [.7, 0] },
  { jump: 1, t: SEG.E, x: -.6, z: -.9, face: 12, pose: 'shrug', expr: 'grin', look: [.2, .1] },
  { t: 58.9, pose: 'shrug', expr: 'happy', look: [.8, .2] },
]);
const lTrack = track([
  { t: 0, x: X1 + 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.reach - .6, x: X1 + 2.3, z: -1.75, face: -150, pose: 'idle', expr: 'worried', look: [-.5, 0] },
  { t: C.grab - .05, x: X1 + 1.75, z: -1.2, face: -120, pose: 'point', expr: 'worried', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.armOutR = -.1; P.elbowR = .3; } },
  { t: C.spark - .3, pose: 'point', expr: 'annoyed', look: [-.6, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .3; } },
  { jump: 1, t: C.tiptoe, x: X1 + 1.7, z: -.8, face: 140, pose: 'idle', expr: 'neutral' },
  { t: 14.6, x: X1 + 2.3, z: -1.75, face: 170, pose: 'idle', expr: 'neutral' },
  { jump: 1, t: C.outside, x: X3 + .42, z: .9, face: -18, pose: 'phone', expr: 'neutral', look: [-.5, 0] },
  { jump: 1, t: SEG.B, x: X2 - .75, z: .45, face: -10, pose: 'idle', expr: 'neutral', look: [0, .6] },
  { t: 18.6, pose: 'idle', expr: 'worried', look: [0, .5] },
  { t: C.duck - .6, x: X2 - .75, z: .45, face: 0, pose: 'idle', expr: 'worried' },
  { t: C.duck, x: X2 - .6, z: -.45, face: 0, pose: 'crawl', expr: 'neutral', look: [.6, .3] },
  { jump: 1, t: C.cover, x: X2 - .8, z: -.45, face: 0, pose: 'crawl', expr: 'neutral', look: [.3, .3], fn: (dt, P) => { P.armFwdL = 2.2; P.elbowL = .4; P.armOutL = .3; } },
  { jump: 1, t: SEG.C, x: 1.0, z: -.85, face: -15, pose: 'idle', expr: 'worried', look: [-.5, -.3] },
  { t: C.off - .5, x: 1.1, z: -.55, face: 0, pose: 'point', expr: 'neutral', look: [0, -1], fn: (dt, P) => { P.armFwdR = 1.1; P.elbowR = .5; P.lean = .3; } },
  { t: C.off + .5, pose: 'crossed', expr: 'annoyed', look: [-.7, 0] },
  { t: C.cut, pose: 'point', expr: 'neutral', look: [0, 0], fn: (dt, P) => { P.armFwdR = 1.3; P.elbowR = .1; } },
  { jump: 1, t: SEG.D, x: X1 + 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: C.wake, x: X1 + 1.1, z: -.75, face: -100, pose: 'point', expr: 'annoyed', fn: (dt, P) => { P.armFwdR = 1.3; P.armOutR = -.2; P.elbowR = .2; } },
  { t: C.wake + .6, pose: 'idle', expr: 'annoyed' },
  { t: C.outside2 - .05, x: X1 + 2.3, z: -1.75, face: 160, pose: 'idle', expr: 'annoyed' },
  { jump: 1, t: C.outside2, x: X3 + .42, z: .9, face: -18, pose: 'idle', expr: 'neutral', look: [-.5, 0] },
  { t: C.call, pose: 'phone', expr: 'neutral' },
  { jump: 1, t: SEG.E, x: .6, z: -.95, face: -18, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: 58.9, pose: 'crossed', expr: 'smug', look: [0, .1] },
]);

// ── shots
const quake = t => (t >= C.shake0 && t < C.shake1) ? .05 * ss(seg(t, C.shake0, C.shake0 + .6)) * (1 - ss(seg(t, C.shake1 - .8, C.shake1))) + .06 * Math.exp(-(((t - C.fall - .45) / .15) ** 2)) : 0;
const SH = [
  { t0: 0, p0: [X1 + 2.7, 1.45, -.1], p1: [X1 + 2.45, 1.4, -.4], l0: [X1 + 1.3, 1.25, -1.85], l1: [X1 + 1.35, 1.25, -1.9] },
  { t0: C.hookEnd, p0: [X1 + 2.0, 1.8, 2.6], p1: [X1 + 1.7, 1.7, 2.2], l0: [X1 - .6, .9, -1.4], l1: [X1 - .7, .9, -1.4], fov: 42 },
  { t0: 6.1, p0: [X1 - .3, 1.6, 3.1], p1: [X1 - .2, 1.55, 2.8], l0: [X1 + 1.4, 1.1, -1.4], l1: [X1 + 1.45, 1.1, -1.4], fov: 40 },
  { t0: 9.2, p0: [X1 + 1.5, 1.27, -1.45], p1: [X1 + 1.48, 1.26, -1.6], l0: [X1 + 1.45, 1.24, -2.06], l1: [X1 + 1.45, 1.24, -2.06] },
  { t0: C.tiptoe, p0: [X1 + 3.0, 1.6, 2.4], p1: [X1 + 2.8, 1.55, 2.1], l0: [X1 + 1.4, 1.0, -1.2], l1: [X1 + 1.8, 1.0, -1.4], fov: 44 },
  { t0: C.outside, p0: [X3 + .8, 1.5, 5.6], p1: [X3 + .6, 1.45, 4.9], l0: [X3, 1.2, 0], l1: [X3, 1.2, 0], fov: 40 },
  { t0: SEG.B, p0: [X2 + 1.6, 1.9, 4.6], p1: [X2 + 1.4, 1.8, 4.2], l0: [X2 - .1, 1.0, -.4], l1: [X2 - .1, 1.0, -.4], shake: quake, fov: 46 },
  { t0: 20.3, p0: [X2 + .4, 1.6, 5.2], p1: [X2 + .4, 1.5, 4.8], l0: [X2 + .35, .8, -.2], l1: [X2 + .4, .8, -.2], shake: quake, fov: 50 },
  { t0: 23.5, p0: [X2 + 2.4, 1.7, 4.4], p1: [X2 + 2.2, 1.6, 4.0], l0: [X2 + 1.5, .8, -.3], l1: [X2 + 1.5, .8, -.3], shake: quake, fov: 46 },
  { t0: C.cover, p0: [X2 - .5, .75, 2.7], p1: [X2 - .5, .72, 2.45], l0: [X2 - .45, .55, -.5], l1: [X2 - .45, .55, -.5], shake: quake, fov: 40 },
  { t0: SEG.C, p0: [.4, 1.75, 4.0], p1: [.35, 1.65, 3.6], l0: [.3, 1.0, -.4], l1: [.3, 1.0, -.4], fov: 44 },
  { t0: C.cup - .1, p0: [.1, 1.6, 3.6], p1: [.15, 1.55, 3.3], l0: [.2, 1.05, -.4], l1: [.25, 1.05, -.4], fov: 44 },
  { t0: C.off - .7, p0: [2.5, 1.6, 2.3], p1: [2.4, 1.55, 2.1], l0: [1.0, 1.05, -.2], l1: [1.0, 1.05, -.2], fov: 40 },
  { t0: 38.5, p0: [-.7, 1.5, 2.9], p1: [-.5, 1.45, 2.6], l0: [.1, 1.1, -.5], l1: [.15, 1.1, -.5], shake: t => .03 * Math.exp(-(((t - C.arc - .2) / .3) ** 2)), fov: 40 },
  { t0: SEG.D, p0: [X1 + 2.0, 1.8, 2.6], p1: [X1 + 1.7, 1.7, 2.3], l0: [X1 - .6, 1.0, -1.4], l1: [X1 - .6, 1.05, -1.4], fov: 42 },
  { t0: C.window, p0: [winX - .85, 1.5, .5], p1: [winX - .8, 1.48, .35], l0: [winX + .25, 1.4, -1.9], l1: [winX + .25, 1.4, -1.9], fov: 42 },
  { t0: C.bed, p0: [X1 + .7, 1.9, .1], p1: [X1 + .6, 1.85, -.05], l0: [X1 - .8, .75, -1.3], l1: [X1 - .8, .75, -1.35], fov: 40 },
  { t0: C.wake, p0: [X1 - .4, 1.5, 2.6], p1: [X1 - .3, 1.45, 2.3], l0: [X1 + .75, 1.0, -.7], l1: [X1 + .9, 1.0, -.9], fov: 42 },
  { t0: C.outside2, p0: [X3 + .9, 1.5, 5.8], p1: [X3 + .6, 1.42, 4.8], l0: [X3, 1.2, 0], l1: [X3, 1.2, 0], fov: 40 },
  { t0: SEG.E, p0: [.05, 1.55, 4.2], p1: [0, 1.45, 3.7], l0: [0, 1.1, -.8], l1: [0, 1.08, -.8], fov: 42 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;transform-origin:50% 50%;font:400 70px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.ban b{font-weight:400;color:#FFD23F}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 47px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 84px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:52px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:66px;width:56px}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
#flash{position:absolute;inset:0;background:radial-gradient(circle at 60% 38%,#FFF3B0 0,#FF9A2E 35%,#D8453A 70%,#5A1A10 100%);opacity:0}
.zz{position:absolute;font:400 110px/1 "Lilita";color:#fff;-webkit-text-stroke:14px #221B18;paint-order:stroke fill}`;
document.head.appendChild(st);
const flash = el('', '', ''); flash.id = 'flash';
const hook = el('lb', '4 HOME MISTAKES<br><span style="color:#FFD23F">THAT FEEL RIGHT</span>', 'left:0;right:0;top:230px;font-size:100px;-webkit-text-stroke:16px #221B18');
const tease = el('tag', '<span>#4 FOOLS ALMOST EVERYONE</span>');
const banners = [[C.hookEnd, '<b>#1</b> GAS LEAK'], [SEG.B, '<b>#2</b> EARTHQUAKE'], [SEG.C, '<b>#3</b> SPARKS'], [SEG.D, '<b>#4</b> THE SILENT ONE']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  spark: el('lb y', 'ONE TINY SPARK', 'left:0;right:0;top:300px'),
  noSw: el('lb', '<span style="color:#FF6B5B">✗</span> LIGHTS &nbsp;<span style="color:#FF6B5B">✗</span> PHONES', 'left:0;right:0;top:250px;font-size:76px'),
  outCall: el('lb', 'GET OUT.<br><span style="color:#FFD23F">THEN CALL.</span>', 'left:0;right:0;top:250px'),
  falling: el('lb', 'MOST INJURIES:<br><span style="color:#FFD23F">FALLING THINGS</span>', 'left:0;right:0;top:250px;font-size:80px'),
  drop: el('lb y', 'DROP', 'left:0;right:0;top:230px;font-size:110px'),
  coverL: el('lb y', 'COVER', 'left:0;right:0;top:350px;font-size:110px'),
  hold: el('lb y', 'HOLD ON', 'left:0;right:0;top:470px;font-size:110px'),
  water: el('lb', '⚡ WATER<br><span style="color:#FFD23F">CARRIES POWER</span>', 'left:0;right:0;top:250px;font-size:80px'),
  cutL: el('lb', '<span style="color:#5BE07A">✓</span> POWER OFF FIRST', 'left:0;right:0;top:470px;font-size:72px'),
  co: el('lb', 'CO: <span style="color:#FFD23F">NO SMELL.<br>NO COLOUR.</span>', 'left:0;right:0;top:230px;font-size:84px'),
  win: el('lb', '<span style="color:#FF6B5B">✗</span> OPEN WINDOW<br><span style="color:#5BE07A">✓</span> GET OUT', 'left:0;right:0;top:470px;font-size:72px'),
  help: el('lb y', 'CALL FOR HELP', 'left:0;right:0;top:680px;font-size:72px'),
};
const zz = el('zz', 'Z<span style="font-size:80px">z</span><span style="font-size:56px">z</span>', 'left:600px;top:520px');
const card = el('card', `<h1>LAURA'S RULES<small>AT HOME</small></h1>${['Smell gas? No switches. Get out.', 'Earthquake? Drop, cover, hold on.', 'Sparks? Power off. No water.', 'CO alarm? Everyone outside.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
svg.innerHTML = `<path id="bolt" d="" fill="none" stroke="#221B18" stroke-width="26" stroke-linejoin="round"/><path id="bolt2" d="" fill="none" stroke="#FFE45C" stroke-width="12" stroke-linejoin="round"/>
<g id="ghost" transform="translate(0,-300)" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="20 16"><path d="M380 900 q-60 -10 -40 -80 q20 -70 100 -50 q40 -80 130 -40 q90 -40 120 50 q80 0 70 80 q-10 50 -70 50 z"/></g>`;
const bolt = svg.querySelector('#bolt'), bolt2 = svg.querySelector('#bolt2'), ghost = svg.querySelector('#ghost');
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// looks: sky top/bottom/horizon, fog near/far, sun, hemisphere, sun colour, hemisphere colour
const NIGHT = ['#0E1A33', '#1E2E50', '#2A3B60', 30, 160, 1.0, 1.35, '#B9CCFF', '#B7C6FF'];
const LOOKS = { A: NIGHT, D: NIGHT, B: ['#F1E3C8', '#F1E3C8', '#F1E3C8', 30, 160, 1.5, 1.25, '#FFF3E0', '#FFFFFF'], C: ['#F1E3C8', '#F1E3C8', '#F1E3C8', 30, 160, 1.4, 1.2, '#FFE8CC', '#FFF4E8'] };
LOOKS.E = LOOKS.B;

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  for (const [tr, who] of [[mTrack, 'm'], [lTrack, 'l']]) for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i], b = tr[i + 1]; if (a.fly) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < .2 || d > 12) continue;
    const n = Math.floor(d / .62); for (let s = 1; s <= n; s++) add('step', a.t + (b.t - a.t) * s / (n + 1), { who });
  }
  add('hiss', 0, { d: C.outside }); add('tension', 0, { d: C.hookEnd }); add('sniff', C.sniff); add('sniff', C.sniff + .6); add('grab', C.grab); add('spark', C.spark); add('boom', C.boom);
  add('door', 14.7); add('night', C.outside, { d: SEG.B - C.outside }); add('phone', C.outside + .4);
  add('quake', C.shake0, { d: C.shake1 - C.shake0 }); add('rattle', C.shake0, { d: C.shake1 - C.shake0 }); add('crash', C.fall + .45); add('books', C.fall + .55); add('frame', 25.6);
  add('sizzle', C.smoke, { d: C.off - C.smoke }); add('crackle', C.smoke, { d: C.off - C.smoke }); add('click', C.off); add('zap', C.arc); add('tick', C.cut);
  add('coalarm', C.alarm, { d: C.outside2 - C.alarm }); add('window', C.window + .3); add('snore', C.bed + .2); add('snore', C.bed + .8); add('door', C.outside2 - .5); add('night', C.outside2, { d: SEG.E - C.outside2 }); add('phone', C.call);
  for (const t of [C.hookEnd, SEG.B, SEG.C, SEG.D]) add('banner', t);
  for (const t of [C.noSw = 13.6, 15.8, 24.2, 27.7, 28.4, 29.1, 38.7, C.cut, C.noSmell, C.notEnough, C.call]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', 59.6); add('musicStop', C.spark - .2, { d: 2.4 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

const handPos = (rig, s) => { const p = v3(0, 0, 0); rig.arms[s].hand.getWorldPosition(p); return p; };
function render(t) {
  const sg = segOf(t), lk = LOOKS[sg];
  S.sky(lk[0], lk[1], lk[2]); scene.fog.color.set(lk[2]); scene.fog.near = lk[3]; scene.fog.far = lk[4];
  S.sun.intensity = lk[5]; S.hemi.intensity = lk[6]; S.sun.color.set(lk[7]); S.hemi.color.set(lk[8]);
  const outside = (t >= C.outside && t < SEG.B) || (t >= C.outside2 && t < SEG.E);
  if (sg === 'D' && !outside) { const p = (t * 2.2) % 1 < .5 ? 1 : 0; coLed.material.color.set(p ? '#FF2A1A' : '#5A1A10'); S.hemi.color.setRGB(.72 + .25 * p, .78, 1); }
  // A · gas, spark, imagined flash
  const gasOn = sg === 'A' && !outside;
  for (const g of gas) { const u = g.userData; g.visible = gasOn; g.position.set(u.x + .3 * Math.sin(t * .4 + u.ph), u.y + .15 * Math.sin(t * .7 + u.ph), u.z); g.material.opacity = .13 + .05 * Math.sin(t + u.ph); }
  const spOn = t >= C.spark && t < C.spark + .7; swSpark.o.visible = spOn;
  if (spOn) { const k = (t - C.spark) / .7; for (let i = 0; i < 36; i++) { const a = i * 2.4, r = .02 + k * (.05 + (i % 5) * .02); swSpark.p.set([X1 + 1.45 + Math.cos(a) * r, 1.25 + Math.sin(a) * r, -2.06], i * 3); } swSpark.g.attributes.position.needsUpdate = true; }
  flash.style.opacity = t >= C.boom && t < C.boom + .9 ? (1 - seg(t, C.boom, C.boom + .9)) ** 1.5 : 0;
  // B · quake
  const qk = sg === 'B' ? quake(t) : 0;
  lampG.rotation.z = sg === 'B' ? .25 * Math.sin(t * 7) * ss(seg(t, C.shake0, C.shake0 + 1)) * (1 - ss(seg(t, C.shake1 - 1, C.shake1))) : 0;
  frame.rotation.z = sg === 'B' ? (t < 25.6 ? .15 * Math.sin(t * 9) : -.6) : 0;
  table.position.x = X2 - .4 + qk * .6 * Math.sin(t * 40);
  const fallK = sg === 'B' ? eio(seg(t, C.fall, C.fall + .45)) : 0;
  bcPivot.rotation.x = sg === 'B' ? (t < C.fall ? .06 * Math.sin(t * 11) * ss(seg(t, C.shake0, 20)) : 1.48 * fallK + .03 * Math.exp(-(t - C.fall - .45) * 6) * Math.sin((t - C.fall) * 40)) : 0;
  for (const b of books) { const u = b.userData, dt = t - C.fall - .2; if (sg === 'B' && dt > 0 && dt < 1.2) { b.position.set(-.33 + u.i * .13 + u.vx * dt * .4, .37 + u.s * .45, -.15 - u.vz * dt * .3); b.rotation.set(u.sp * dt, u.sp * dt * .5, 0); } else if (dt <= 0 || sg !== 'B') { b.position.set(-.33 + u.i * .13, .37 + u.s * .45, -.15); b.rotation.set(0, 0, 0); } }
  for (const d of dust) { const dt = t - C.fall - .45, u = d.userData; d.visible = sg === 'B' && dt > 0 && dt < 1.6; if (d.visible) { const k = eo(clamp(dt / 1.4)); d.position.set(X2 + 1.8 + Math.cos(u.a) * u.r * k * 1.4, .15 + .4 * k, -.6 + Math.sin(u.a) * u.r * k); d.scale.setScalar(.6 + 1.6 * k); d.material.opacity = .85 * (1 - k); } }
  // C · toaster
  const tOn = sg === 'C' && t < C.off;
  for (const s2 of toastSmoke) { const u = ((t * .5 + s2.userData.ph) % 1), on = sg === 'C' && t >= C.smoke && t < C.off + 2.5; s2.visible = on; if (on) { const fade = t > C.off ? 1 - seg(t, C.off, C.off + 2.5) : 1; s2.position.set(.45 + .1 * Math.sin(u * 7 + s2.userData.a), 1.18 + 1.2 * u, -.05); s2.scale.setScalar(.6 + 2.2 * u); s2.material.opacity = .65 * (1 - u) * fade; } }
  tSpark.o.visible = tOn && t >= C.smoke + .6 && Math.sin(t * 37) > -.2;
  if (tSpark.o.visible) { for (let i = 0; i < 40; i++) { const a = i * 2.39 + Math.floor(t * 18) * 1.3, r = .03 + ((i * 13 + Math.floor(t * 24)) % 9) / 9 * .14; tSpark.p.set([.45 + Math.cos(a) * r, 1.17 + Math.abs(Math.sin(a)) * r, -.05 + Math.sin(a * 1.7) * .05], i * 3); } tSpark.g.attributes.position.needsUpdate = true; }
  stripSw.material = (sg === 'C' && t >= C.off) ? toon('#6B2A22') : toon('#E0402F'); stripSw.rotation.z = (sg === 'C' && t >= C.off) ? -.4 : 0;
  // D · window, blanket over Marlo
  pane.position.x = winX - .29 + ((sg === 'D' && t >= C.window + .3) ? .56 * ss(seg(t, C.window + .3, C.window + .8)) : 0);
  blanket.position.set(X1 - .8, (sg === 'D' && t >= C.bed && t < C.wake) ? .92 : .7, (sg === 'D' && t >= C.bed && t < C.wake) ? -.75 : -.6);

  // characters
  animate(M, mTrack, t); animate(La, lTrack, t);
  const mk = mTrack.findLast(k => k.t <= t);
  M.root.rotation.x = mk?.lying ? -Math.PI / 2 : 0;
  La.root.visible = !(sg === 'A' && t < C.reach - .6) && !(sg === 'D' && t < C.wake);
  scene.updateMatrixWorld(true);
  cup.visible = sg === 'C' && t < C.arc + 1.5 || sg === 'E';
  if (sg === 'E' || t < C.cup + .2) cup.position.set(-.95, .99, .12); else if (sg === 'C') cup.position.copy(handPos(M, 'R')).add(v3(0, .1, .04));

  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  const sh = s.shake ? s.shake(t) : 0;
  if (sh) { P.x += sh * (Math.sin(t * 47) + .6 * Math.sin(t * 71)); P.y += sh * Math.sin(t * 53 + 1); Lk.x += sh * .6 * Math.sin(t * 59); }
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(hook, t, 0, C.hookEnd); pop(tease, t, .9, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 2.6, 'translateX(-50%)');
  pop(L.spark, t, C.spark + .1, C.boom); pop(L.noSw, t, 13.6, C.outside); pop(L.outCall, t, 15.8, SEG.B);
  pop(L.falling, t, 24.2, C.cover); pop(L.drop, t, 27.7, SEG.C); pop(L.coverL, t, 28.4, SEG.C); pop(L.hold, t, 29.1, SEG.C);
  pop(L.water, t, 38.7, SEG.D); pop(L.cutL, t, C.cut, SEG.D);
  pop(L.co, t, C.noSmell, SEG.E); pop(L.win, t, C.notEnough, SEG.E); pop(L.help, t, C.call, SEG.E);
  ghost.style.display = t >= C.noSmell && t < C.notEnough ? 'block' : 'none'; ghost.style.opacity = .5 + .3 * Math.sin(t * 4);
  zz.style.display = t >= C.bed + .2 && t < C.wake ? 'block' : 'none'; zz.style.transform = `translateY(${-30 * ((t * 1.2) % 1)}px)`;
  pop(card, t, SEG.E + .1, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (sg === 'C' && t >= C.arc && t < C.arc + 1.0 && Math.sin(t * 50) > -.4) {
    const [x0, y0] = proj(v3(.45, 1.2, -.05)), [x1, y1] = proj(handPos(M, 'R'));
    let d = `M${x0} ${y0}`; for (let i = 1; i <= 6; i++) { const k = i / 6; d += ` L${lerp(x0, x1, k) + (i < 6 ? (i % 2 ? 40 : -40) : 0)} ${lerp(y0, y1, k)}`; }
    bolt.setAttribute('d', d); bolt2.setAttribute('d', d);
  } else { bolt.setAttribute('d', ''); bolt2.setAttribute('d', ''); }
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
