// Marlo & Laura · Ep. 2 · Laura's Rules. Four emergencies, years apart; each time Marlo's instinct is wrong and Laura's rule
// is right. Four sets far apart in one scene (kitchen x≈0, hotel hallway x≈100, storm road x≈200, flooded road x≈300);
// the camera cuts between them. Times in story.js; sound cues in window.EV for mix.py.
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
const glass = basic('#BFE3F0', { transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function canvasTex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.NoColorSpace; return t; }
const texMat = (tex) => new THREE.MeshToonMaterial({ map: tex, gradientMap: toon('#fff').gradientMap });
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.D ? 'D' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';

// ── A / E · kitchen (island cooktop at z = 0; Marlo and Laura stand behind it, facing the camera)
const floorTex = canvasTex(128, 128, g => { g.fillStyle = '#EDE4D3'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#C9B99E'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, 8, 8);
mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), texMat(floorTex), [0, 0, 0]);
const tileTex = canvasTex(128, 128, g => { g.fillStyle = '#F4EEE2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#D9CFBF'; g.lineWidth = 4; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }, 6, 3);
mesh(B(8, 3, .1), [texMat(tileTex), texMat(tileTex), toon('#EEE7DA'), toon('#EEE7DA'), texMat(tileTex), texMat(tileTex)], [0, 1.5, -2.25]);
mesh(B(.1, 3, 5), '#E9DFCC', [-3.4, 1.5, .2]);
mesh(B(1.4, 1.0, .06), '#FFFFFF', [.9, 1.75, -2.18]); mesh(B(1.25, .85, .04), '#8FD0F2', [.9, 1.75, -2.15]);
mesh(B(.04, .85, .06), '#FFFFFF', [.9, 1.75, -2.13]);
mesh(B(4.4, .9, .65), '#7FA7A3', [0, .45, -1.9]); mesh(B(4.5, .06, .7), '#E6DCC8', [0, .92, -1.9]);    // back counter
const fridge = mesh(B(.85, 1.95, .7), '#F7F7F4', [-2.6, .975, -1.85]); mesh(B(.05, .5, .05), '#B9C1C9', [-2.25, 1.35, -1.47]); mesh(B(.86, .02, .71), '#D9D9D5', [-2.6, 1.32, -1.85]);
mesh(B(2.8, .88, .7), '#7FA7A3', [.1, .44, 0]); mesh(B(2.9, .06, .78), '#E6DCC8', [.1, .91, 0]);      // island
mesh(B(.95, .02, .62), '#2A2A2E', [-.2, .945, 0]);                                                         // cooktop
for (const [x, z] of [[-.45, -.15], [.05, -.15], [-.45, .15], [.05, .15]]) mesh(new THREE.TorusGeometry(.11, .012, 6, 20).rotateX(Math.PI / 2), '#55555C', [x, .96, z]);
const pan = new THREE.Group(); pan.position.set(-.2, .96, 0); scene.add(pan);
mesh(new THREE.CylinderGeometry(.2, .17, .07, 22, 1, true), toon('#3A3D44'), [0, .035, 0], pan).material.side = THREE.DoubleSide;
mesh(new THREE.CylinderGeometry(.17, .17, .01, 22), '#3A3D44', [0, 0, 0], pan);
mesh(new THREE.CylinderGeometry(.18, .18, .01, 22), '#D99A2B', [0, .03, 0], pan);
mesh(B(.32, .025, .045), '#22252B', [.34, .055, .05], pan).rotation.y = -.3;
const knob = mesh(new THREE.CylinderGeometry(.04, .045, .04, 14), '#E8E8E8', [.38, .95, -.24]); mesh(B(.012, .05, .05), '#C0392B', [0, .02, .025], knob);
const lid = new THREE.Group(); scene.add(lid);
mesh(new THREE.SphereGeometry(.22, 22, 8, 0, Math.PI * 2, 0, Math.PI * .22), '#B9C1C9', [0, -.19, 0], lid);
mesh(new THREE.SphereGeometry(.03, 10, 8), '#22252B', [0, .035, 0], lid);
const cup = mesh(new THREE.CylinderGeometry(.045, .038, .13, 14), basic('#9ED3F0', { transparent: true, opacity: .75 }), [0, 0, 0], scene, true);
// fire: flames on the pan, the burst when water hits, steam, water drops, smoke from Marlo's hair
const flameMats = [basic('#FF6A1A', { transparent: true, opacity: .92, depthWrite: false }), basic('#FFC93C', { transparent: true, opacity: .95, depthWrite: false })];
function flames(n, r) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const big = i % 2 === 0, f = new THREE.Mesh(new THREE.ConeGeometry(big ? .09 : .05, big ? .45 : .28, 8), flameMats[big ? 0 : 1]); f.position.set(Math.cos(i * 2.4) * r * (i / n), 0, Math.sin(i * 2.4) * r * (i / n)); f.userData = { ph: rnd() * 6, h: .6 + rnd() * .6 }; g.add(f); } S.unline(g); return g; }
const panFire = flames(14, .16); panFire.position.set(-.2, 1.0, 0); scene.add(panFire);
const spread = []; for (const [x, z] of [[-.6, -.2], [.25, .2], [-.55, .25], [.3, -.25], [.65, .05]]) { const f = flames(10, .14); f.position.set(x, .95, z); scene.add(f); spread.push(f); }
const burst = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), basic(i % 3 ? '#FF8A1F' : '#FFD23F', { transparent: true, depthWrite: false })); m.userData = { a: rnd() * 6.28, up: .4 + rnd() * .9, r: .2 + rnd() * .7 }; scene.add(S.unline(m)); burst.push(m); }
const drops = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), basic('#7CC6F2')); scene.add(S.unline(m)); drops.push(m); }
const puffMat = () => new THREE.MeshToonMaterial({ color: '#8F8A86', gradientMap: toon('#fff').gradientMap, transparent: true, depthWrite: false });
const steam = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), puffMat()); m.material.color.set('#F2F2F2'); m.userData = { a: rnd() * 6.28, r: rnd() }; scene.add(S.unline(m)); steam.push(m); }
const hairSmoke = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), puffMat()); m.userData = { ph: i / 6 }; scene.add(S.unline(m)); hairSmoke.push(m); }

// ── B · hotel hallway (along x at x≈100; back wall z = −1.6; the camera looks in from +z)
const X2 = 100;
const carpet = canvasTex(64, 256, g => { g.fillStyle = '#8E3B3B'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#B5A15A'; g.fillRect(0, 20, 64, 8); g.fillRect(0, 228, 64, 8); g.fillStyle = '#7A3030'; for (let i = 0; i < 6; i++) g.fillRect(10 + i * 9, 60, 3, 140); }, 12, 1);
mesh(new THREE.PlaneGeometry(26, 3.6).rotateX(-Math.PI / 2), texMat(carpet), [X2, 0, -.2]);
const wallB = mesh(B(26, 2.8, .1), '#E3D6BE', [X2, 1.4, -1.65]); mesh(B(26, .9, .12), '#8C5A3C', [X2, .45, -1.62]); mesh(B(26, .06, .14), '#6E4630', [X2, .92, -1.6]);
const ceil = mesh(B(26, .1, 3.8), '#EFE8DA', [X2, 2.75, -.2]); ceil.castShadow = false; wallB.castShadow = false;
const doors = {};
for (const [x, label, col] of [[-3, 'STAIRS', '#3D7A4F'], [0, '214', '#7A4B2C'], [3.2, '216', '#7A4B2C'], [-6.4, '210', '#7A4B2C']]) {
  const d = mesh(B(.95, 2.1, .08), col, [X2 + x, 1.05, -1.56]); mesh(new THREE.SphereGeometry(.035, 10, 8), '#D9B54A', [X2 + x + .35, 1.0, -1.5]);
  const sign = canvasTex(256, 64, g => { g.fillStyle = label === 'STAIRS' ? '#2E8B57' : '#E8DCC2'; g.fillRect(0, 0, 256, 64); g.fillStyle = label === 'STAIRS' ? '#fff' : '#3A2A20'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText(label, 128, 48); });
  mesh(B(.5, .14, .02), new THREE.MeshBasicMaterial({ map: sign }), [X2 + x, 2.25, -1.55], scene, false);
  doors[label] = d;
}
const hotGlow = mesh(B(.9, .05, .1), basic('#FF6A1A', { transparent: true, opacity: 0 }), [X2 - 3, .03, -1.5], scene, false);
const exitTex = canvasTex(256, 96, g => { g.fillStyle = '#1FA34A'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.fillText('EXIT →', 128, 72); });
mesh(B(.7, .26, .04), new THREE.MeshBasicMaterial({ map: exitTex }), [X2 + 6.2, 2.35, -1.55], scene, false);
const alarm = mesh(new THREE.SphereGeometry(.09, 14, 10), basic('#FF2A1A'), [X2 + 1.5, 2.35, -1.55], scene, false);
const smokeMat = basic('#55504C', { transparent: true, opacity: .7, depthWrite: false });
const smoke = mesh(B(26, 1, 2.9), smokeMat, [X2, 2, -.15], scene, false);
const smokePuffs = []; for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35 + rnd() * .3, 12, 8), basic('#5E5955', { transparent: true, opacity: .55, depthWrite: false })); m.userData = { x: (rnd() - .5) * 18, z: -1.2 + rnd() * 2, ph: rnd() * 6 }; scene.add(S.unline(m)); smokePuffs.push(m); }

// ── cars (front +x; seats at local z ±0.42)
function makeCar(col) {
  const g = new THREE.Group();
  mesh(B(4, .62, 1.8), col, [0, .62, 0], g); mesh(B(1.1, .2, 1.7), col, [1.45, .98, 0], g);
  mesh(B(2.2, .08, 1.66), col, [-.25, 1.86, 0], g);
  for (const [x, z] of [[.82, .8], [.82, -.8], [-1.32, .8], [-1.32, -.8]]) mesh(B(.09, .9, .09), col, [x, 1.4, z], g);
  for (const [p, r, s] of [[[-.25, 1.4, .82], [0, 0, 0], [2.1, .86, 1]], [[-.25, 1.4, -.82], [0, 0, 0], [2.1, .86, 1]], [[.85, 1.4, 0], [0, Math.PI / 2, 0], [1.6, .86, 1]], [[-1.33, 1.4, 0], [0, Math.PI / 2, 0], [1.6, .86, 1]]]) { const m = mesh(new THREE.PlaneGeometry(1, 1), glass, p, g, false); m.rotation.set(...r); m.scale.set(...s); }
  for (const [x, z] of [[1.25, .9], [1.25, -.9], [-1.25, .9], [-1.25, -.9]]) mesh(new THREE.CylinderGeometry(.36, .36, .26, 18).rotateX(Math.PI / 2), '#2A2A2E', [x, .36, z], g);
  for (const z of [.6, -.6]) mesh(B(.05, .14, .3), '#FFF4C2', [2.01, .72, z], g);
  mesh(new THREE.TorusGeometry(.17, .025, 8, 20).rotateY(Math.PI / 2), '#2A2A2E', [.55, 1.15, .42], g).rotation.z = .5;
  return g;
}
// ── C · storm road (x≈200)
const X3 = 200, X4 = 300;
const roadTex = canvasTex(256, 256, g => { g.fillStyle = '#4E535A'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#F4F1EA'; g.fillRect(0, 22, 256, 8); g.fillRect(0, 226, 256, 8); g.fillStyle = '#F2C230'; g.fillRect(0, 124, 128, 8); }, 20, 1);
for (const X of [X3, X4]) {
  mesh(new THREE.PlaneGeometry(80, 7).rotateX(-Math.PI / 2), texMat(roadTex), [X, 0, 0]);
  mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), X === X3 ? '#5E8C4A' : '#7DA857', [X, -.02, 0]);
  for (let i = 0; i < 16; i++) { const tr = tree(3 + rnd() * 3, X === X3 ? '#3F7A3C' : '#5DAA4F'); tr.position.set(X - 40 + rnd() * 80, 0, (rnd() < .5 ? -1 : 1) * (9 + rnd() * 25)); scene.add(S.outline(tr)); }
}
const carC = makeCar('#3F7FD0'); carC.position.set(X3, 0, 0); scene.add(carC);
const poles = []; for (const x of [-26, -11, 4, 19]) { const p = mesh(new THREE.CylinderGeometry(.13, .16, 7, 10), '#7A5A3C', [X3 + x, 3.5, -4.4]); mesh(B(1.4, .1, .1), '#6B4E33', [0, 3.2, 0], p); poles.push(p); }
const wireMat = toon('#1E1E22');
const wires = []; for (const [a, b] of [[-26, -11], [-11, 4]]) { const curve = new THREE.QuadraticBezierCurve3(v3(X3 + a, 6.7, -4.4), v3(X3 + (a + b) / 2, 6.0, -4.4), v3(X3 + b, 6.7, -4.4)); wires.push(mesh(new THREE.TubeGeometry(curve, 30, .025, 5), wireMat, [0, 0, 0])); }
const fallWire = mesh(new THREE.BufferGeometry(), wireMat, [0, 0, 0]);
function setFallWire(k) {          // k 0: strung pole 4 → pole 19; 1: dropped onto the car roof
  const A = v3(X3 + 4, 6.7, -4.4), E = v3(lerp(X3 + 19, X3 - .2, k), lerp(6.7, 1.9, k), lerp(-4.4, 0, k)), M = A.clone().lerp(E, .5); M.y -= lerp(.7, 1.2, k);
  fallWire.geometry.dispose(); fallWire.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, E), 30, .03, 5);
}
const sparkGeo = new THREE.BufferGeometry(), SPK = 60, spP = new Float32Array(SPK * 3); sparkGeo.setAttribute('position', new THREE.BufferAttribute(spP, 3));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: '#FFE45C', size: .08, fog: false })); scene.add(S.unline(sparks));
const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(1, 1.18, 64).rotateX(-Math.PI / 2), basic('#FFE45C', { transparent: true, depthWrite: false })); r.position.set(X3, .03, 0); scene.add(S.unline(r)); rings.push(r); }
const rainGeo = new THREE.BufferGeometry(), RN = 900, rnP = new Float32Array(RN * 6), rnS = []; for (let i = 0; i < RN; i++) rnS.push([(rnd() - .5) * 30, rnd() * 12, (rnd() - .5) * 20, 14 + rnd() * 6]);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rnP, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#C9D6E6', transparent: true, opacity: .55 })); scene.add(S.unline(rain));
// ── D · flooded road (x≈300): water from x 306 on, a measuring post, the car ahead
const flowTex = canvasTex(256, 256, g => { g.fillStyle = '#8B7550'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(230,215,180,.45)'; g.lineWidth = 6; for (let i = 0; i < 14; i++) { const y = rnd() * 256, x = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 8, x + 50, y); g.stroke(); } }, 6, 6);
const water = mesh(new THREE.PlaneGeometry(40, 60).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ map: flowTex, gradientMap: toon('#fff').gradientMap, transparent: true, opacity: .93 }), [X4 + 26, .3, -10], scene, false);
const post = new THREE.Group(); post.position.set(X4 + 6.6, 0, 2.2); scene.add(post);
mesh(B(.1, 1.2, .1), '#FFFFFF', [0, .6, 0], post); for (let i = 0; i < 6; i++) mesh(B(.11, .1, .11), '#E0402F', [0, .05 + i * .2, 0], post);
const carD = makeCar('#3F7FD0'); scene.add(carD);
const carR = makeCar('#D8453A'); scene.add(carR);

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const crawlFn = (dt, P) => { const w = Math.sin(dt * 9); P.armFwdL += .25 * w; P.armFwdR -= .25 * w; P.thighL += .22 * w; P.thighR -= .22 * w; };
const mTrack = track([
  { t: 0, x: -.25, z: -.8, face: 0, pose: 'idle', expr: 'happy', look: [.2, -.6] },
  { t: C.fire + .2, pose: 'panic', expr: 'shocked', look: [.2, -.5] },
  { t: C.glass, pose: 'hold', expr: 'grin', look: [.3, 0], fn: (dt, P) => { P.armFwdR = 1.2; P.elbowR = 1.1; P.armFwdL = .2; P.elbowL = .3; } },
  { t: C.throw - .1, pose: 'point', expr: 'grin', blend: .1, fn: (dt, P) => { P.armFwdR = 1.3 + .4 * Math.min(1, dt * 6); P.elbowR = .1; } },
  { t: C.hit + .05, pose: 'panic', expr: 'shocked', blend: .08, fn: (dt, P, r) => { P.lean -= .25 * Math.exp(-dt * 2); } },
  { jump: 1, t: 10.6, x: -.85, z: -.95, face: 15, pose: 'idle', expr: 'dazed', look: [.6, -.2] },
  { t: C.out + .2, pose: 'facepalm', expr: 'annoyed' },
  { jump: 1, t: SEG.B, x: X2 + .3, z: -.9, face: 0, pose: 'idle', expr: 'worried', look: [.6, .6] },
  { t: C.run - .3, pose: 'panic', expr: 'shocked', look: [.6, .2] },
  { t: C.run, x: X2 + .3, z: -.9, face: 0, pose: 'panic', expr: 'shocked' },
  { t: 22.9, x: X2 + 5.4, z: -.45, face: 90, pose: 'cough', expr: 'dazed', look: [0, -.3] },
  { jump: 1, t: 28.6, x: X2 + 3.6, z: -.6, face: -90, pose: 'crawl', expr: 'dazed', fly: 1, fn: crawlFn },
  { t: 33.4, x: X2 + .4, z: -.6, face: -90, pose: 'crawl', expr: 'worried', look: [.5, .2] },
  { t: C.turn, face: 90, pose: 'crawl', expr: 'worried', fly: 1, fn: crawlFn },
  { t: SEG.C - .05, x: X2 + 1.6, z: -.6, face: 90, pose: 'crawl', expr: 'worried' },
  // in the car (car-local coordinates from here to SEG.E)
  { jump: 1, t: SEG.C, x: .05, z: .42, face: 90, pose: 'seated', expr: 'neutral', look: [.5, .4] },
  { t: C.landed, pose: 'seated', expr: 'shocked', look: [0, 1] },
  { t: C.reach, pose: 'seated', expr: 'worried', look: [.8, 0], fn: (dt, P) => { const k = ss(clamp(dt / .5)); P.armOutR = lerp(.1, 1.15, k); P.armFwdR = lerp(.9, .7, k); P.elbowR = .2; P.headYaw = -.6 * k; } },
  { t: C.grab, pose: 'seated', expr: 'shocked', look: [-.8, 0], fn: (dt, P) => { P.armOutR = 1.05; P.armFwdR = .7; P.elbowR = .2; P.headYaw = .5; } },
  { t: 42.1, pose: 'seated', expr: 'worried', look: [0, -.6] },
  { t: 46.4, pose: 'seated', expr: 'neutral', look: [-.6, 0], fn: (dt, P) => { P.headYaw = .4; } },
  { jump: 1, t: SEG.D, x: .05, z: .42, face: 90, pose: 'seated', expr: 'happy', look: [.6, 0] },
  { t: C.stop, pose: 'seated', expr: 'curious', look: [.8, -.4] },
  { t: C.rule, pose: 'seated', expr: 'worried', look: [.2, .6] },
  { t: C.float, pose: 'seated', expr: 'shocked', look: [.8, 0] },
  { t: C.uturn, pose: 'seated', expr: 'smug', look: [0, 0] },
  { jump: 1, t: SEG.E, x: -.6, z: -.9, face: 12, pose: 'shrug', expr: 'grin', look: [.2, .1] },
  { t: 66.2, pose: 'shrug', expr: 'happy', look: [.8, .2] },
]);
const lTrack = track([
  { t: 0, x: 1.6, z: -1.1, face: -70, pose: 'idle', expr: 'neutral' },
  { t: C.fire + .3, pose: 'idle', expr: 'worried', look: [-.8, -.3] },
  { t: 3.3, x: .65, z: -.85, face: -10, pose: 'idle', expr: 'worried' },
  { t: C.lid, pose: 'hold', expr: 'worried', look: [-.8, -.3], fn: (dt, P) => { P.armFwdR = .9; P.elbowR = 1.0; P.armFwdL = .2; P.elbowL = .3; } },
  { t: C.hit, pose: 'panic', expr: 'shocked' },
  { jump: 1, t: 10.6, x: .65, z: -.8, face: -25, pose: 'idle', expr: 'annoyed', look: [-.5, -.5] },
  { t: C.knob - .4, pose: 'point', expr: 'neutral', look: [-.3, -1], fn: (dt, P) => { P.armFwdL = .9; P.elbowL = .9; P.armOutL = .1; P.armFwdR = .7; P.elbowR = .5; P.lean = .25; } },
  { t: C.cover - .5, pose: 'point', expr: 'neutral', look: [-.6, -1], fn: (dt, P) => { P.armFwdR = 1.0; P.elbowR = .4; P.armOutR = -.2; P.lean = .3; P.headYaw = -.3; } },
  { t: C.out + .1, pose: 'crossed', expr: 'smug', look: [-.7, 0] },
  { jump: 1, t: SEG.B, x: X2 - .5, z: -.9, face: 0, pose: 'idle', expr: 'neutral', look: [-.6, .6] },
  { t: C.crawl - .2, pose: 'crawl', expr: 'neutral', look: [0, .2], blend: .5 },
  { t: C.crawl + .4, pose: 'crawl', expr: 'neutral', fly: 1, face: -90, fn: crawlFn },
  { t: 28.5, x: X2 - 2.9, z: -1.05, face: 180, pose: 'crawl', expr: 'neutral' },
  { t: C.door, pose: 'crawl', expr: 'curious', fn: (dt, P) => { const k = ss(clamp(dt / .5)); P.armFwdR = lerp(1.15, 2.1, k); P.elbowR = .5 * k; P.twistR = 1.4 * k; } },
  { t: C.hot, pose: 'crawl', expr: 'worried', fn: (dt, P) => { P.armFwdR = 1.15; P.twistR = 0; } },
  { t: C.turn, face: 90, pose: 'crawl', expr: 'neutral', fly: 1, fn: crawlFn },
  { t: SEG.C - .05, x: X2 + .4, z: -.9, face: 90, pose: 'crawl', expr: 'neutral' },
  { jump: 1, t: SEG.C, x: .05, z: -.42, face: 90, pose: 'seated', expr: 'neutral', look: [.5, .4] },
  { t: C.landed, pose: 'seated', expr: 'shocked', look: [0, 1] },
  { t: C.grab, pose: 'seated', expr: 'annoyed', look: [-.8, 0], fn: (dt, P) => { const k = ss(clamp(dt / .3)); P.armOutR = lerp(.1, 1.3, k); P.armFwdR = lerp(.9, .6, k); P.elbowR = .3; P.headYaw = -.5; } },
  { t: 42.1, pose: 'seated', expr: 'neutral', look: [-.5, 0], fn: (dt, P) => { P.headYaw = -.4; } },
  { t: C.call, pose: 'phone', expr: 'neutral', look: [.4, 0], fn: (dt, P) => { P.crouch = .52; P.thighL = P.thighR = 1.5; P.kneeL = P.kneeR = 1.5; } },
  { jump: 1, t: SEG.E, x: .6, z: -.95, face: -18, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: 66.2, pose: 'crossed', expr: 'smug', look: [0, .1] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [1.4, 2.3, 5.2], p1: [1.0, 2.0, 4.5], l0: [.2, 1.05, -.5], l1: [.2, 1.05, -.5] },
  { t0: 2.5, p0: [.5, 1.6, 4.0], p1: [.5, 1.55, 3.7], l0: [.25, 1.1, -.6], l1: [.25, 1.1, -.6] },
  { t0: 5.9, p0: [-1.7, 1.6, 2.8], p1: [-1.5, 1.55, 2.5], l0: [-.2, 1.15, -.45], l1: [-.2, 1.15, -.45], shake: t => .05 * Math.exp(-(((t - C.hit) / .35) ** 2)) },
  { t0: 10.6, p0: [1.5, 1.8, 3.6], p1: [1.3, 1.7, 3.2], l0: [.1, 1.0, -.4], l1: [.1, 1.0, -.4] },
  { t0: SEG.B, p0: [X2, 1.45, 4.8], p1: [X2, 1.4, 4.2], l0: [X2, 1.3, -.8], l1: [X2, 1.3, -.8] },
  { t0: 20.0, p0: [X2 + 1.6, 1.5, 4.8], p1: [X2 + 2.6, 1.5, 4.6], l0: [X2 + 1.6, 1.35, -.6], l1: [X2 + 4.4, 1.35, -.6], follow: 'M' },
  { t0: 23.3, p0: [X2 - 2.6, .7, 3.0], p1: [X2 - 3.0, .65, 2.8], l0: [X2 - 1.0, .55, -.9], l1: [X2 - 1.6, .55, -.9], follow: 'L' },
  { t0: 28.6, p0: [X2 - 1.4, 1.1, 3.3], p1: [X2 - .9, 1.1, 3.4], l0: [X2 - 2.7, .65, -1.1], l1: [X2 - 1.6, .6, -1.0] },
  { t0: SEG.C, p0: [X3 + 7.5, 3.3, 9.2], p1: [X3 + 6.5, 2.9, 8.2], l0: [X3 + .8, 2.0, -.8], l1: [X3 + .8, 2.0, -.8] },
  { t0: 39.2, p0: [X3 + 4.6, 1.75, 1.0], p1: [X3 + 4.2, 1.7, .9], l0: [X3, 1.3, 0], l1: [X3, 1.3, 0] },
  { t0: 42.1, p0: [X3 - 5.5, 7.2, 10], p1: [X3 - 4.6, 6.6, 9], l0: [X3, .4, 0], l1: [X3, .4, 0] },
  { t0: 46.4, p0: [X3 + 4.4, 1.75, -.8], p1: [X3 + 4.1, 1.7, -.7], l0: [X3, 1.3, 0], l1: [X3, 1.3, 0] },
  { t0: SEG.D, p0: [X4 - 8, 3.2, 9.5], p1: [X4 - 4.5, 2.7, 8.5], l0: [X4 + 1, .8, 0], l1: [X4 + 2.5, .8, 0] },
  { t0: 53.5, p0: [X4 + 4.0, 1.7, .75], p1: [X4 + 3.6, 1.65, .7], l0: [X4, 1.3, .4], l1: [X4, 1.3, .4] },
  { t0: 57.3, p0: [X4 + 4.6, 1.0, 5.8], p1: [X4 + 4.9, .95, 5.3], l0: [X4 + 6.8, .45, 1.6], l1: [X4 + 6.8, .45, 1.6] },
  { t0: 60.5, p0: [X4 - 2, 3.6, 10.5], p1: [X4 - 1.5, 3.5, 9.8], l0: [X4 + 7, .6, -1.2], l1: [X4 + 8, .6, -2] },
  { t0: C.uturn, p0: [X4 - 5, 6.5, 11], p1: [X4 - 5.5, 6.3, 10.5], l0: [X4 - .5, .6, .3], l1: [X4 - 1, .6, .6] },
  { t0: SEG.E, p0: [.25, 1.5, 3.8], p1: [.15, 1.42, 3.3], l0: [0, 1.15, -.8], l1: [0, 1.12, -.8] },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;transform-origin:50% 50%;font:400 70px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.card{position:absolute;left:90px;right:90px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:34px 44px 30px;font:400 58px/1.25 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 92px/1 "Lilita";color:#2C8C8A;text-align:center}.card div{display:flex;gap:22px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:70px;width:60px}
.bub{position:absolute;left:150px;top:280px;background:#fff;border:10px solid #221B18;border-radius:46px;padding:26px 44px;font:400 96px/1 "Lilita";color:#2C8C8A;transform-origin:30% 100%}
.bub small{display:block;font-size:40px;color:#6c6158;margin-bottom:8px}`;
document.head.appendChild(st);
const title = el('lb', 'DON\'T DO WHAT<br><span style="color:#FFD23F">MARLO DOES</span>', 'left:0;right:0;top:230px;font-size:104px;-webkit-text-stroke:17px #221B18');
const banners = [[SEG.B, 'ONE WINTER LATER'], [SEG.C, 'TWO SUMMERS LATER'], [SEG.D, 'THREE SPRINGS LATER']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  noWater: el('lb', '<span style="color:#FF6B5B">✗</span> WATER', 'left:0;right:0;top:250px'),
  lid: el('lb', '<span style="color:#5BE07A">✓</span> HEAT OFF + LID', 'left:0;right:0;top:360px;font-size:76px'),
  noAir: el('lb y', 'NO AIR = NO FIRE', 'left:0;right:0;top:470px;font-size:76px'),
  hotSmoke: el('lb sm', 'HOT SMOKE RISES', 'left:0;right:0;top:330px'),
  clean: el('lb sm y', '↓ CLEANEST AIR ↓', 'left:0;right:0;top:1060px'),
  hotDoor: el('lb', 'HOT DOOR?<br><span style="color:#FFD23F">GO ANOTHER WAY</span>', 'left:0;right:0;top:250px;font-size:80px'),
  live: el('lb y', '⚡ THE GROUND<br>CAN BE LIVE', 'left:0;right:0;top:230px'),
  noStep: el('lb', 'DON\'T STEP OUT', 'left:0;right:0;top:420px;font-size:72px;color:#FF6B5B'),
  call: el('lb', 'STAY INSIDE.<br><span style="color:#FFD23F">CALL FOR HELP.</span>', 'left:0;right:0;top:250px;font-size:80px'),
  bub: el('bub', '<small>LAURA\'S RULE</small>TURN AROUND.'),
  cm: el('lb y', '30 CM', 'left:0;right:0;top:300px;font-size:120px;-webkit-text-stroke:18px #221B18'),
  cm2: el('lb sm', 'OF MOVING WATER<br>CAN FLOAT A CAR', 'left:0;right:0;top:440px'),
};
const card = el('card', `<h1>LAURA'S RULES</h1>${['Oil fire? Lid, not water.', 'Smoke? Stay low.', 'Line on the car? Stay in.', 'Flooded road? Turn around.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── looks per story: sky top/bottom/horizon, fog, sun, hemisphere
const LOOKS = {
  A: ['#F1E3C8', '#F1E3C8', '#F1E3C8', 30, 120, 1.5, 1.25, '#FFF3E0'],
  B: ['#2B2F3A', '#2B2F3A', '#2B2F3A', 30, 120, .9, 1.0, '#FFE6D0'],
  C: ['#2E394A', '#5D6B7E', '#7C8898', 15, 90, .55, .85, '#C9D6E6'],
  D: ['#93A9BD', '#C9D4DD', '#DCE3E8', 35, 180, 1.2, 1.15, '#FFFFFF'],
};

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  for (const [tr, who] of [[mTrack, 'm'], [lTrack, 'l']]) for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i], b = tr[i + 1]; if (a.fly || a.jump && false) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < .2 || d > 12) continue;
    const n = Math.floor(d / .62); for (let s = 1; s <= n; s++) add('step', a.t + (b.t - a.t) * s / (n + 1), { who });
  }
  add('sizzle', 0, { d: C.fire }); add('ignite', C.fire); add('fireLoop', C.fire, { d: C.out - C.fire }); add('clink', C.glass); add('clank', C.lid);
  add('splash', C.throw); add('fwoomp', C.hit); add('xLabel', C.noWater); add('click', C.knob); add('lid', C.cover); add('snuff', C.out); add('tick', C.noAir);
  add('alarm', C.alarm, { d: SEG.C - C.alarm }); add('cough', 22.3); add('cough', 23.0); add('cough', 29.0); add('crawl', C.crawl + .4, { d: 28.5 - C.crawl }); add('knock', C.door + .4); add('hot', C.hot); add('crawl', C.turn, { d: SEG.C - C.turn });
  add('rain', SEG.C, { d: SEG.D - SEG.C }); add('thunder', C.flash); add('snap', C.snap); add('sparks', C.landed, { d: SEG.D - C.landed }); add('grab', C.grab); add('zap', C.live); add('tick', C.noStep); add('phone', C.call);
  add('engine', SEG.D, { d: C.stop - SEG.D }); add('brake', C.stop - .4); add('river', SEG.D, { d: SEG.E - SEG.D }); add('ding', C.rule); add('pop', C.ruler); add('engine2', C.enter, { d: C.float - C.enter }); add('splash2', C.float); add('engine', C.uturn, { d: SEG.E - C.uturn });
  C.ticks.forEach(t => add('tick', t)); add('sting', 66.9);
  for (const t of [SEG.B, SEG.C, SEG.D]) add('banner', t);
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

// ── per frame
const handPos = (rig, s) => { const p = v3(0, 0, 0); rig.arms[s].hand.getWorldPosition(p); return p; };
function render(t) {
  const sg = segOf(t), lk = LOOKS[sg === 'E' ? 'A' : sg];
  const flash = sg === 'C' ? Math.max(Math.exp(-(((t - C.flash) / .07) ** 2)), .7 * Math.exp(-(((t - C.flash - .25) / .05) ** 2)), Math.exp(-(((t - C.snap) / .06) ** 2))) : 0;
  S.sky(lk[0], lk[1], lk[2]); scene.fog.color.set(lk[2]); scene.fog.near = lk[3]; scene.fog.far = lk[4];
  S.sun.intensity = lk[5] + flash * 2; S.hemi.intensity = lk[6] + flash * 1.5; S.sun.color.set(lk[7]);
  if (sg === 'B') { const p = .5 + .5 * Math.sin(t * 9); S.hemi.color.setRGB(1, .82 + .18 * (1 - p), .8 + .2 * (1 - p)); alarm.material.color.setRGB(1, .1 + .5 * p, .05); } else S.hemi.color.set('#FFFFFF');

  // A · fire
  const fireOn = (t >= C.fire && t < C.out + .25 && sg === 'A');
  const fk = !fireOn ? 0 : t < C.hit ? ss(seg(t, C.fire, C.fire + .4)) * .9 : t < 10.6 ? 1.6 : t < C.cover ? 1.0 : 1 - ss(seg(t, C.cover, C.out + .2));
  panFire.visible = fk > .01; panFire.scale.set(1, fk, 1);
  for (const f of panFire.children) { const u = f.userData; f.scale.y = u.h * (.75 + .35 * Math.sin(t * 17 + u.ph) + .15 * Math.sin(t * 31 + u.ph * 2)); f.position.y = .12 * f.scale.y; }
  const sk = sg === 'A' && t >= C.hit ? (t < 10.6 ? ss(seg(t, C.hit, C.spread)) : 1 - ss(seg(t, 10.6, 11.6))) : 0;
  spread.forEach((g, i) => { g.visible = sk > .01; g.scale.set(1, sk * (.9 + .2 * Math.sin(t * 7 + i)), 1); for (const f of g.children) { const u = f.userData; f.scale.y = u.h * (.75 + .35 * Math.sin(t * 15 + u.ph)); f.position.y = .12 * f.scale.y; } });
  for (const b of burst) { const dt = t - C.hit, u = b.userData; b.visible = sg === 'A' && dt > 0 && dt < 1.3; if (b.visible) { const k = eo(clamp(dt / 1.1)); b.position.set(-.2 + Math.cos(u.a) * u.r * k, 1.05 + u.up * k, Math.sin(u.a) * u.r * k * .7); b.scale.setScalar(.6 + 2.4 * k); b.material.opacity = .95 * (1 - k); } }
  for (const s2 of steam) { const dt = t - C.hit, u = s2.userData; s2.visible = sg === 'A' && dt > 0 && dt < 2.2; if (s2.visible) { const k = eo(clamp(dt / 2)); s2.position.set(-.2 + Math.cos(u.a) * .5 * k, 1.1 + 1.3 * k, Math.sin(u.a) * .3 * k); s2.scale.setScalar(.5 + 2 * k); s2.material.opacity = .8 * (1 - k); } }
  // cup, drops, lid, knob
  cup.visible = sg === 'A' && t < C.throw + .3;
  const mHand = handPos(M, 'R'), lHand = handPos(La, 'R');
  if (t < C.glass) cup.position.set(-.95, .99, .12); else if (cup.visible) { M.root.updateMatrixWorld(true); }
  for (const [i, d] of drops.entries()) { const dt = t - C.throw - i * .03; d.visible = sg === 'A' && dt > 0 && dt < .4; }
  knob.rotation.y = sg === 'A' && t >= C.knob ? -1.6 * ss(seg(t, C.knob, C.knob + .3)) : 0;
  // B · smoke and the hot door
  const smBot = sg === 'B' ? lerp(2.25, 1.15, ss(seg(t, SEG.B, 22.2))) : 2.7;
  smoke.visible = sg === 'B'; smoke.scale.y = 2.75 - smBot; smoke.position.y = smBot + smoke.scale.y / 2;
  for (const p of smokePuffs) { const u = p.userData; p.visible = sg === 'B'; p.position.set(X2 + u.x + .3 * Math.sin(t * .5 + u.ph), smBot + .1 + .08 * Math.sin(t * 1.3 + u.ph), u.z); }
  hotGlow.material.opacity = sg === 'B' && t >= C.hot ? .75 + .25 * Math.sin(t * 13) : 0;
  doors.STAIRS.material = (sg === 'B' && t >= C.hot) ? toon('#6E3A2A') : toon('#3D7A4F');
  // C · storm, wire, sparks, live ground
  rain.visible = sg === 'C';
  if (rain.visible) { for (let i = 0; i < RN; i++) { const s2 = rnS[i], y = 12 - ((s2[1] + t * s2[3]) % 12), x = X3 + s2[0], z = s2[2]; rnP.set([x, y, z, x - .05, y - .5, z], i * 6); } rainGeo.attributes.position.needsUpdate = true; rainGeo.setDrawRange(0, RN * 2); }
  fallWire.visible = sg === 'C'; if (sg === 'C') setFallWire(t < C.snap ? 0 : eio(seg(t, C.snap, C.landed)));
  const spOn = sg === 'C' && t >= C.landed - .1; sparks.visible = spOn && Math.sin(t * 40) > -.3;
  if (spOn) { const burstK = Math.exp(-(t - C.landed) * 1.5); for (let i = 0; i < SPK; i++) { const a = i * 2.39 + t * 7, r = (.15 + ((i * 37 + Math.floor(t * 24)) % 10) / 10 * (.4 + 1.2 * burstK)); spP.set([X3 - .2 + Math.cos(a) * r, 1.9 + Math.abs(Math.sin(a * 1.7)) * r * .8, Math.sin(a) * r], i * 3); } sparkGeo.attributes.position.needsUpdate = true; }
  rings.forEach((r, i) => { const on = sg === 'C' && t >= C.live && t < SEG.D; r.visible = on; if (on) { const u = ((t - C.live) * .6 + i / 3) % 1; r.scale.setScalar(2.4 + 3.5 * u); r.material.opacity = .9 * (1 - u) * (.7 + .3 * Math.sin(t * 30 + i)); } });
  // D · water, the car ahead, Marlo's car
  flowTex.offset.set(0, (t * .35) % 1);
  carD.visible = sg === 'D' || (sg === 'C' && false); carR.visible = sg === 'D';
  if (sg === 'D') {
    let x = X4 - 14 + 14 * eo(seg(t, SEG.D, C.stop)), z = 0, ry = 0;
    if (t >= C.uturn) { const k = eio(seg(t, C.uturn, SEG.E)); ry = Math.PI * k; x = X4 - 2.2 * Math.sin(Math.PI * k * .5) - .6 * k; z = 2.2 * Math.sin(Math.PI * k * .6); }
    carD.position.set(x, 0, z); carD.rotation.y = ry;
    let rx = X4 + 5, rz = -.2, ry2 = 0, yy = 0;
    if (t >= C.enter) rx = X4 + 5 + 3.6 * ss(seg(t, C.enter, C.float));
    if (t >= C.float) { const k = seg(t, C.float, C.float + 3); rx += 3.5 * k; rz -= 5.5 * k * k + 1.2 * k; yy = .34 * ss(seg(t, C.float, C.float + .6)) + .04 * Math.sin(t * 3); ry2 = 1.3 * ss(k); }
    carR.position.set(rx, yy, rz); carR.rotation.y = ry2; carR.rotation.z = .05 * Math.sin(t * 2.4) * (t >= C.float ? 1 : 0);
  }
  // characters: in the kitchen and hallway they live in the scene; in C and D inside the car
  const inCar = sg === 'C' || sg === 'D', car = sg === 'C' ? carC : carD;
  for (const r of [M, La]) { const want = inCar ? car : scene; if (r.root.parent !== want) want.add(r.root); }
  animate(M, mTrack, t); animate(La, lTrack, t);
  La.root.visible = sg !== 'D';
  if (inCar) { M.root.position.y += .3; La.root.position.y += .3; }
  if (sg === 'B' && ['crawl'].includes(mTrack.findLast(k => k.t <= t)?.pose)) M.root.position.y = 0;
  scene.updateMatrixWorld(true);
  // props in hands
  if (sg === 'A' && t >= C.glass && t < C.throw + .3) cup.position.copy(handPos(M, 'R')).add(v3(0, .07, .03));
  const lidOnPan = v3(-.2, 1.06, 0);
  lid.visible = sg === 'A' || sg === 'E';
  if (sg === 'E' || t < C.lid) lid.position.set(.95, .955, .12);
  else if (t < C.cover - .3) lid.position.copy(handPos(La, 'R')).add(v3(0, .02, .08));
  else if (t < C.cover) lid.position.copy(handPos(La, 'R')).add(v3(0, .02, .08)).lerp(lidOnPan, ss(seg(t, C.cover - .3, C.cover)));
  else lid.position.copy(lidOnPan);
  for (const [i, d] of drops.entries()) if (d.visible) { const dt = t - C.throw - i * .03, k = clamp(dt / .4), a = handPos(M, 'R'); d.position.set(lerp(a.x, -.2, k), lerp(a.y, 1.0, k) + .35 * Math.sin(k * Math.PI), lerp(a.z, 0, k)); }
  for (const h of hairSmoke) { const on = sg === 'A' && t > C.hit + .3 && t < 16.6; h.visible = on; if (on) { const u = ((t * .7 + h.userData.ph) % 1), hp = v3(0, 0, 0); M.head.getWorldPosition(hp); h.position.set(hp.x + .1 * Math.sin(u * 9 + h.userData.ph * 6), hp.y + .3 + .6 * u, hp.z); h.scale.setScalar(.6 + 1.6 * u); h.material.opacity = .7 * (1 - u); } }

  // camera
  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  if (s.follow) { const r = s.follow === 'M' ? M : La, wp = v3(0, 0, 0); r.root.getWorldPosition(wp); const dx = wp.x - Lk.x; Lk.x += dx * .7; P.x += dx * .7; }
  const sh = s.shake ? s.shake(t) : 0;
  if (sh) { P.x += sh * Math.sin(t * 47); P.y += sh * Math.sin(t * 53 + 1); }
  camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // overlays
  pop(title, t, 0, 2.45);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 2.8, 'translateX(-50%)');
  pop(L.noWater, t, C.noWater, SEG.B); pop(L.lid, t, C.knob, SEG.B); pop(L.noAir, t, C.noAir, SEG.B);
  pop(L.hotSmoke, t, C.smokeDia, 28.6); pop(L.clean, t, C.smokeDia + .6, 28.6); pop(L.hotDoor, t, C.hot + .6, SEG.C);
  pop(L.live, t, C.live, 46.4); pop(L.noStep, t, C.noStep, 46.4); pop(L.call, t, C.call, SEG.D);
  pop(L.bub, t, C.rule, 57.3); pop(L.cm, t, C.ruler, 60.5); pop(L.cm2, t, C.ruler + .7, 60.5);
  pop(card, t, SEG.E + .1, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
