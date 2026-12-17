// Marlo & Laura · Ep. 1 · Why Bridges Have Gaps. The page: set, props, both characters' tracks, 12 shots, labels, captions,
// and the sound cues (window.EV) that mix.py reads. All times come from story.js.
import * as THREE from 'three';
import { makeStage, toon, tree, cloud, W, H, clamp, seg, ss, eio, eo, lerp, deg } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, CUTS, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const hex = c => '#' + c.getHexString();
const mixHex = (a, b, k) => hex(new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)));
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);

// ── the bridge: two decks along x meeting at the joint (x = 0); road surface y = 0
const SLOT = .14, SPAN = 60, SEG = 300;
let gapW = SLOT, hump = 0;                    // gap width (diagram shot) and bulge height
const H2 = x => hump * Math.exp(-(((x / 2.2)) ** 2));
const bendable = [];                           // meshes whose vertices follow the bulge
function bend(mesh) { mesh.userData.base = Float32Array.from(mesh.geometry.attributes.position.array); bendable.push(mesh); return mesh; }
function applyBend() {
  for (const m of bendable) {
    const p = m.geometry.attributes.position, b = m.userData.base, ox = m.parent.position.x + m.position.x;
    for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = b[i * 3 + 1] + H2(b[i * 3] + ox);
    p.needsUpdate = true; m.geometry.computeVertexNormals();
  }
}
// road markings: edge lines and a dashed centre line, tiled along the road
const roadTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#5B6068'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '40,44,50' : '120,126,134'},.25)`; g.fillRect(rnd() * 256, rnd() * 512, 2, 2); }
  g.fillStyle = '#F4F1EA'; g.fillRect(0, 36, 256, 12); g.fillRect(0, 464, 256, 12);
  g.fillStyle = '#F2C230'; g.fillRect(0, 248, 128, 14);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(SPAN / 4, 1); t.colorSpace = THREE.NoColorSpace; return t;
})();
const roadMat = new THREE.MeshToonMaterial({ map: roadTex, gradientMap: toon('#fff').gradientMap });
const box = (w, h, d, sx = 1) => new THREE.BoxGeometry(w, h, d, sx, 1, 1);
function span(side) {                          // side −1: left deck (x < 0), +1: right
  const g = new THREE.Group(), L = SPAN, cx = side * L / 2;
  const deckM = [toon('#B8B3A9'), toon('#B8B3A9'), roadMat, toon('#9C978D'), toon('#B8B3A9'), toon('#B8B3A9')];
  const deck = new THREE.Mesh(box(L, 1.0, 7, SEG), deckM); deck.position.set(cx, -.5, 0); g.add(bend(deck));
  for (const sz of [-1, 1]) {
    const walk = new THREE.Mesh(box(L, 1.18, 1.5, SEG), toon('#CFCAC0')); walk.position.set(cx, -.41, sz * 4.25); g.add(bend(walk));
    const rail = new THREE.Mesh(box(L, .09, .09, SEG), toon('#2F6F9F')); rail.position.set(cx, 1.17, sz * 4.85); g.add(bend(rail));
    const rail2 = new THREE.Mesh(box(L, .06, .06, SEG), toon('#2F6F9F')); rail2.position.set(cx, .62, sz * 4.85); g.add(bend(rail2));
    for (let x = .9; x < L; x += 2.2) {
      const post = new THREE.Mesh(box(.08, 1.0, .08, 1), toon('#2F6F9F')); post.position.set(side * x, .68, sz * 4.85); g.add(bend(post));
    }
    const gird = new THREE.Mesh(box(L, 1.3, .5, SEG), toon('#3E6E93')); gird.position.set(cx, -1.65, sz * 2.6); g.add(bend(gird));
  }
  // steel edge plates at the joint (the two lips you see either side of the gap)
  const lip = new THREE.Mesh(box(.12, .06, 10, 1), toon('#6B7480')); lip.position.set(side * .06, -.02, 0); g.add(bend(lip));
  const face = new THREE.Mesh(box(.03, .95, 10, 1), toon('#4E5560')); face.position.set(side * .015, -.48, 0); g.add(bend(face));
  return g;
}
const spanL = span(-1), spanR = span(1); scene.add(S.outline(spanL), S.outline(spanR));
// the gap's insides: a dark rubber seal low down, so the slot reads as a slot
const seal = new THREE.Mesh(box(.5, .05, 10, 1), toon('#26221F')); seal.position.set(0, -.75, 0); scene.add(seal);
// the concrete Marlo pours in
const fill = new THREE.Mesh(box(1, 1, 1, 1), toon('#C9C3B6')); fill.scale.set(SLOT + .01, .9, 9.9); scene.add(S.outline(fill));
// piers, banks, water, hills, trees, clouds
for (const x of [-24, 24]) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9, 6), toon('#ADA79C')); p.position.set(x, -6.8, 0); scene.add(S.outline(p));
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.8, .5, 7.5), toon('#9C968B')); cap.position.set(x, -2.5, 0); scene.add(S.outline(cap));
}
const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), toon('#4C9EC4')); water.position.y = -9; scene.add(water);
for (const sx of [-1, 1]) {
  const bank = new THREE.Mesh(new THREE.BoxGeometry(160, 12, 200), toon('#7DBA5A')); bank.position.set(sx * 125, -7.2, 0); scene.add(S.outline(bank));
  const slope = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 200), toon('#8CC463')); slope.position.set(sx * 47, -11.5, 0); slope.rotation.z = sx * -.42; scene.add(S.outline(slope));
  for (let i = 0; i < 14; i++) { const tr = tree(3 + rnd() * 3, rnd() < .5 ? '#4F9A4A' : '#5DAA4F'); tr.position.set(sx * (50 + rnd() * 50), -1.2, (rnd() - .5) * 120); if (Math.abs(tr.position.z) < 9) tr.position.z += 14; scene.add(S.outline(tr)); }
}
for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(40 + rnd() * 30, 24, 12), toon(i % 2 ? '#6FAE55' : '#7FBC60')); h.position.set(-200 + i * 80, -38, -200 - rnd() * 40); h.scale.y = .55; scene.add(h); }
const clouds = [];
for (let i = 0; i < 7; i++) { const c = cloud(8 + rnd() * 6); c.position.set(-120 + i * 42, 28 + rnd() * 26, -150 - rnd() * 40); scene.add(S.unline(c)); clouds.push(c); }
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFE38A', fog: false })); sunDisc.position.set(-30, 60, -170); scene.add(S.unline(sunDisc));
// cracks: a transparent decal over the road that follows the bulge
const crackTex = (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.strokeStyle = '#1E1A18'; g.lineCap = 'round'; g.lineJoin = 'round';
  const r = (s => () => (s = (s * 48271) % 2147483647) / 2147483647)(5);
  function crack(x, y, a, len, w, d) {
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < len; i++) { a += (r() - .5) * .9; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); if (d < 2 && r() < .12) crack(x, y, a + (r() < .5 ? 1 : -1) * (.6 + r() * .6), len * .45, w * .6, d + 1); }
    g.stroke();
  }
  for (let i = 0; i < 9; i++) { const y = 40 + i * 52 + r() * 20; crack(256, y, r() < .5 ? 0 : Math.PI, 10 + r() * 8, 7, 0); }
  crack(256, 10, Math.PI / 2, 36, 9, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
})();
const crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, depthWrite: false });
const cracks = new THREE.Mesh(new THREE.PlaneGeometry(7, 7, 140, 1).rotateX(-Math.PI / 2), crackMat);
cracks.position.y = .012; const crG = new THREE.Group(); crG.add(cracks); scene.add(S.unline(crG)); bend(cracks);

// ── props
function bucket() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.17, .13, .3, 18, 1, true), toon('#5E87B8')));
  const bt = new THREE.Mesh(new THREE.CircleGeometry(.13, 18).rotateX(Math.PI / 2), toon('#4A6E99')); bt.position.y = -.15; g.add(bt);
  const goo = new THREE.Mesh(new THREE.CircleGeometry(.16, 18).rotateX(-Math.PI / 2), toon('#C9C3B6')); goo.position.y = .1; g.add(goo);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.17, .01, 6, 20, Math.PI), toon('#2A2320')); g.add(h);
  g.children[0].material.side = THREE.DoubleSide; return g;
}
const bkt = bucket(); scene.add(S.outline(bkt));
const stream = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1, 10), toon('#C9C3B6')); scene.add(S.outline(stream));
function trowel() {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.11, .012, .26), toon('#B9C1C9')); blade.position.set(0, -.11, .1); g.add(blade);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .09, 6), toon('#6B7480')); st.position.set(0, -.07, 0); g.add(st);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .12, 8).rotateX(Math.PI / 2), toon('#B54A2C')); hd.position.set(0, 0, 0); g.add(hd);
  return g;
}
const trw = trowel();
function clipboard() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(.24, .32, .015), toon('#9A6B3E')));
  const p = new THREE.Mesh(new THREE.BoxGeometry(.2, .26, .005), toon('#FBFAF5')); p.position.set(0, -.015, .01); g.add(p);
  const k = new THREE.Mesh(new THREE.BoxGeometry(.09, .03, .03), toon('#B9C1C9')); k.position.set(0, .15, .01); g.add(k);
  return g;
}
const clip = clipboard();
function jackhammer() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .5, 14), toon('#E2492F')); body.position.y = .55; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, .12, 14), toon('#3A3F46')); top.position.y = .86; g.add(top);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .52, 8).rotateZ(Math.PI / 2), toon('#3A3F46')); bar.position.y = .93; g.add(bar);
  for (const sx of [-1, 1]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .12, 8).rotateZ(Math.PI / 2), toon('#22262B')); gr.position.set(sx * .28, .93, 0); g.add(gr); }
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(.025, .012, .32, 8), toon('#8D96A0')); bit.position.y = .15; g.add(bit);
  return g;
}
const jack = jackhammer(); scene.add(S.outline(jack));
const plaster = new THREE.Group();
for (const r of [.5, -.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, .02), toon('#F3D8B5')); p.rotation.z = r; plaster.add(p); }
// arrows (shot 7): both decks growing toward the joint
function arrow(dir) {
  const g = new THREE.Group(), m = toon('#FF5A36');
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 3.6, 12).rotateZ(Math.PI / 2), m); shaft.position.x = -dir * 1.8; g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.2, 16).rotateZ(-dir * Math.PI / 2), m); head.position.x = dir * .6; g.add(head);
  return g;
}
const arL = arrow(1), arR = arrow(-1); scene.add(S.outline(arL), S.outline(arR));
// dust puffs and concrete chunks
const puffs = [];
for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.25, 12, 8), new THREE.MeshToonMaterial({ color: '#E6DFD2', gradientMap: roadMat.gradientMap, transparent: true })); m.userData.a = i / 14 * Math.PI * 2 + rnd() * .3; m.userData.r = .6 + rnd() * .8; scene.add(S.unline(m)); puffs.push(m); }
const chunks = [];
for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.06 + rnd() * .06, .05 + rnd() * .05, .06 + rnd() * .06), toon('#C9C3B6')); m.userData = { t0: C.hammer0 + i * .095, vx: (rnd() - .5) * 2.2, vy: 2.5 + rnd() * 2.2, vz: (rnd() - .2) * 2.2, z0: .4 + rnd() * 1.6, sp: rnd() * 9 }; scene.add(m); chunks.push(m); }
// snow (diagram winter)
const snowGeo = new THREE.BufferGeometry(), SN = 260, snowP = new Float32Array(SN * 3), snowS = [];
for (let i = 0; i < SN; i++) snowS.push([(rnd() - .5) * 6, rnd() * 4, 3 + rnd() * 5, .4 + rnd() * .5]);
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowP, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#FFFFFF', size: .05, fog: false })); scene.add(S.unline(snow));

// ── the characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
M.arms.R.hand.add(S.outline(trw)); trw.rotation.set(-1.2, 0, 0); trw.position.set(0, -.03, .03);
La.arms.L.hand.add(S.outline(clip)); clip.position.set(0, -.08, .12); clip.rotation.set(-.4, 0, 0);
M.head.add(S.outline(plaster)); plaster.position.set(.13, .18, .2); plaster.rotation.set(-.4, .5, 0);

const mTrack = track([
  { t: 0, x: -6.2, z: 1.5, face: 90, pose: 'idle', expr: 'happy' },
  { t: C.arrive, x: -.62, z: 1.5, face: 90, pose: 'idle', expr: 'curious', look: [.2, -.8] },
  { t: C.reach, pose: 'crouchReach', expr: 'curious', look: [0, -1], blend: .4 },
  { t: C.wow, pose: 'crouchReach', expr: 'grin', look: [.6, .1] },
  { t: 5.8, pose: 'pointUp', expr: 'smug', look: [.6, .2], blend: .12 },
  { t: 8.8, pose: 'pour', expr: 'grin', look: [0, -1], blend: .1 },
  { jump: 1, t: 10.75, x: -.55, z: 1.4, face: 90, pose: 'crouch', expr: 'happy', look: [0, -1], blend: .05, fn: smooth },
  { t: 13.9, pose: 'crouch', expr: 'grin', look: [.8, .3], fn: smooth },
  { jump: 1, t: 16.6, x: -.1, z: 1.5, face: 30, pose: 'handsHips', expr: 'happy', blend: .05 },
  { jump: 1, t: 24.0, x: .1, z: 1.5, face: 25, pose: 'idle', expr: 'curious', look: [0, -1], blend: .05 },
  { t: C.creak[1], pose: 'panic', expr: 'shocked', look: [0, -.6] },
  { t: C.launch, x: .1, z: 1.5, face: 25, pose: 'panic', expr: 'shocked', fly: 1 },
  { t: C.launch + .02, x: .1, z: 1.5, face: 25, pose: 'air', expr: 'shocked', fly: 1, blend: .15, fn: (dt, P, r) => { const u = clamp(dt / (C.land - C.launch)); r.root.position.y = 4 * 2.4 * u * (1 - u) + H2(r.root.position.x) * (1 - u); } },
  { t: C.land, x: 1.7, z: 1.0, face: -10, pose: 'sit', expr: 'dazed', blend: .08, fly: 1 },
  { jump: 1, t: 38.6, x: -2.3, z: 2.3, face: 55, pose: 'sit', expr: 'worried', look: [.8, 0], blend: .01 },
  { jump: 1, t: 41.4, x: -3.8, z: 1.5, face: 90, pose: 'idle', expr: 'neutral', look: [.4, -.8], blend: .01 },
  { t: 42.45, x: -.42, z: 1.5, face: 90, pose: 'idle', expr: 'worried', look: [.3, -1], fly: 1 },
  { t: C.hop - .05, x: -.42, z: 1.5, face: 90, pose: 'air', expr: 'worried', look: [.3, -1], fly: 1, blend: .12, fn: (dt, P, r) => { const u = clamp(dt / .55); r.root.position.y = 4 * .32 * u * (1 - u); P.thighL = 1.1; P.kneeL = 1.3; P.thighR = .5; P.kneeR = 1; P.armOutL = P.armOutR = 1.2; P.armFwdL = P.armFwdR = .6; } },
  { t: C.hop + .5, x: .45, z: 1.5, face: 90, pose: 'idle', expr: 'happy' },
  { t: C.thumbs - .15, x: 1.3, z: 1.6, face: 15, pose: 'thumbsUp', expr: 'smug', look: [0, .1] },
  { t: FULL, x: 1.3, z: 1.6, face: 15, pose: 'thumbsUp', expr: 'smug' },
]);
function smooth(dt, P) { const w = Math.sin(dt * 7.5); P.armOutR += .25 * w; P.armFwdR += .15; P.twistR += .1 * w; P.elbowR = .5; P.headYaw = 0; }
const lTrack = track([
  { t: 0, x: 30, z: 2.6, face: -90, pose: 'idle' },
  { jump: 1, t: C.laura, x: 4.6, z: 2.6, face: -90, pose: 'clipboard', expr: 'neutral', hat: 1, blend: .01 },
  { t: C.point, x: 1.25, z: 2.5, face: -125, pose: 'point', expr: 'worried', hat: 1, look: [.2, -.3] },
  { t: C.board, pose: 'clipboard', expr: 'annoyed', hat: 1, look: [0, -.5] },
  { t: C.crossed, pose: 'crossed', expr: 'annoyed', hat: 1, look: [.3, -.4] },
  { jump: 1, t: 16.6, x: 3.6, z: 2.9, face: -80, pose: 'crossed', expr: 'neutral', hat: 1, blend: .01 },
  { t: 24.0, x: 3.6, z: 2.9, face: -100, pose: 'crossed', expr: 'worried', hat: 1, look: [0, -.4] },
  { t: C.launch, pose: 'shrug', expr: 'shocked', hat: 1, look: [0, .6] },
  { t: C.facepalm, pose: 'facepalm', expr: 'annoyed', hat: 1 },
  { jump: 1, t: 38.6, x: -.62, z: 1.2, face: 90, pose: 'hammer', expr: 'annoyed', hat: 1, look: [0, -1], blend: .01, fn: (dt, P) => { P.shoulder += .012 * Math.sin(dt * 90); } },
  { jump: 1, t: 41.4, x: 2.7, z: 2.6, face: -115, pose: 'crossed', expr: 'neutral', hat: 1, blend: .01 },
  { t: C.thumbs, pose: 'crossed', expr: 'happy', hat: 1 },
]);

// ── shots: camera from p0 → p1 looking from l0 → l1; shake amount
const SH = [
  { t0: 0, p0: [-24, 11, 27], p1: [-5.6, 2.3, 8.6], l0: [-3, 0, 0], l1: [-.9, .7, 1.4], e: 'eo' },
  { t0: 3.0, p0: [2.5, 1.45, 4.45], p1: [2.25, 1.3, 4.3], l0: [-.35, .35, 1.45], l1: [-.3, .3, 1.45] },
  { t0: 5.8, p0: [2.3, 1.45, 4.3], p1: [2.05, 1.4, 4.0], l0: [-.6, 1.05, 1.5], l1: [-.6, 1.05, 1.5] },
  { t0: 8.8, p0: [3.0, 1.65, 4.6], p1: [2.8, 1.5, 4.5], l0: [-.15, .5, 1.4], l1: [-.1, .4, 1.4] },
  { t0: 10.8, p0: [2.8, 3.4, 8.4], p1: [2.5, 3.2, 7.9], l0: [.35, .55, 1.8], l1: [.35, .55, 1.8] },
  { t0: 16.6, p0: [-17, 3.6, 27], p1: [-15.5, 3.8, 25], l0: [0, 1.6, 0], l1: [0, 2.2, 0] },
  { t0: 18.2, p0: [-27, 21, 33], p1: [-24, 19, 30], l0: [0, -.5, 0], l1: [0, -.5, 0] },
  { t0: 24.0, p0: [1.2, 1.45, 4.4], p1: [1.0, 1.3, 3.9], l0: [.15, 1.0, 1.5], l1: [.15, .95, 1.5], shake: t => .006 + .03 * seg(t, 24.3, 28.2) },
  { t0: 28.2, p0: [4.4, 3.9, 13], p1: [4.2, 4.0, 12.6], l0: [.8, 1.25, 1.2], l1: [.8, 1.35, 1.2], shake: t => .04 * seg(t, 28.2, 28.8) + .16 * Math.exp(-(((t - 29.35) / .35) ** 2)) + .12 * Math.exp(-(((t - C.land) / .2) ** 2)) },
  { t0: 31.6, p0: [0, 3.3, 3.9], p1: [0, 3.1, 3.7], l0: [0, 0, .5], l1: [0, 0, .5] },
  { t0: 38.6, p0: [-3.4, 3.3, 8.2], p1: [-3.1, 3.1, 7.7], l0: [-1.1, .55, 1.6], l1: [-1.1, .55, 1.6], shake: t => .012 * seg(t, C.hammer0, C.hammer0 + .1) * (t < C.hammer1 ? 1 : 0) },
  { t0: 41.4, p0: [1.6, 3.4, 8.8], p1: [2.2, 3.0, 7.7], l0: [-2.0, .75, 1.5], l1: [.9, .85, 1.7], e: 'eio', follow: 1 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const shotAt = t => SH.findLast(s => t >= s.t0);
const V = (a, b, k) => new THREE.Vector3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays (labels drawn over the picture, in the captions' style)
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const title = el('lb', 'WHY DO BRIDGES<br>HAVE <span style="color:#FFD23F">GAPS?</span>', 'left:0;right:0;top:250px;font-size:104px;-webkit-text-stroke:17px #221B18');
const growLb = el('lb y', '+4 CM<br><span class="sm" style="color:#fff">PER 100 M</span>', 'left:0;right:0;top:420px');
const ejLb = el('lb y', 'EXPANSION<br>JOINT', 'left:40px;top:300px;font-size:92px;-webkit-text-stroke:15px #221B18;text-align:left');
const sumLb = el('lb', '☀ SUMMER:<br><span style="color:#FFD23F">GAP CLOSES</span>', 'left:40px;top:560px;font-size:68px;-webkit-text-stroke:12px #221B18;text-align:left');
const winLb = el('lb', '❄ WINTER:<br><span style="color:#8FD3FF">GAP OPENS</span>', 'left:40px;top:560px;font-size:68px;-webkit-text-stroke:12px #221B18;text-align:left');
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.appendChild(svg);
svg.innerHTML = `<g id="thermo" transform="translate(905 230)">
  <rect x="-30" y="-10" width="60" height="330" rx="30" fill="#fff" stroke="#221B18" stroke-width="10"/>
  <circle cx="0" cy="340" r="58" fill="#fff" stroke="#221B18" stroke-width="10"/>
  <rect id="thfill" x="-15" y="100" width="30" height="240" rx="15" fill="#E8432E"/><circle cx="0" cy="340" r="42" fill="#E8432E"/>
  <text id="thtxt" x="0" y="470" text-anchor="middle" font-family="Lilita" font-size="70" fill="#fff" stroke="#221B18" stroke-width="12" paint-order="stroke">18°C</text></g>
  <path id="ptr" d="" fill="none" stroke="#FFD23F" stroke-width="10" stroke-linecap="round"/><path id="ptr2" d="" fill="none" stroke="#221B18" stroke-width="22" stroke-linecap="round"/>`;
const thermo = svg.querySelector('#thermo'), thfill = svg.querySelector('#thfill'), thtxt = svg.querySelector('#thtxt'), ptr = svg.querySelector('#ptr'), ptr2 = svg.querySelector('#ptr2');
svg.insertBefore(ptr2, ptr);
const pop = (d, t, a, b, base = 1) => { if (d.style.textAlign === 'left') d.style.transformOrigin = '0 50%'; const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `scale(${base * (.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI))})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

// ── captions
const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── seasons: [sky top, sky bottom, horizon, sun colour, sun intensity, hemisphere]
const SEASON = {
  spring: ['#6FBFEE', '#BFE4F5', '#DDF0F7', '#FFFFFF', 1.9, 1.15],
  summer: ['#F2A93B', '#FAD77E', '#FCEBB8', '#FFE2B0', 2.3, 1.2],
  winter: ['#9DB9D2', '#DCE7EF', '#EEF3F6', '#DCE8FF', 1.4, 1.3],
};
function season(t) {
  if (t >= 31.6 && t < 38.6) return t < C.winterDia ? [SEASON.summer, SEASON.summer, 0] : [SEASON.winter, SEASON.winter, 0];
  if (t < C.summer0 || t >= 38.6) return [SEASON.spring, SEASON.spring, 0];
  return [SEASON.spring, SEASON.summer, ss(seg(t, C.summer0, C.summer1))];
}

// ── sound cues (mix.py)
const EV = [];
{
  // footsteps from the walk segments
  for (const [tr, who] of [[mTrack, 'm'], [lTrack, 'l']]) for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i], b = tr[i + 1]; if (a.fly) continue; const d = Math.hypot((b.x ?? a.x) - a.x, (b.z ?? a.z) - a.z); if (d < .2 || b.t - a.t > 4) continue;
    for (let s = 0; s < 400; s++) { const t = a.t + s / 400 * (b.t - a.t), k = eio(seg(t, a.t, b.t)), n = Math.floor(d * k / .62); if (n > (EV.filter(e => e.type === 'step' && e.who === who && e.t >= a.t && e.t < b.t).length)) EV.push({ type: 'step', who, t: +t.toFixed(3) }); }
  }
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('pop', 0.15); add('peek', C.arrive); add('hand', C.handIn); add('ding', C.smug + .1);
  add('glop', C.pour0); add('pourEnd', C.pour1); for (let t = 11.0; t < 16.5; t += .53) add('scrape', t);
  add('laura', C.laura + .1); add('point', C.point); add('summer', C.summer0); add('arrow', C.arrows); add('label', C.growLabel);
  add('rumble', C.rumble, { d: C.hump0 - C.rumble + .6 }); C.creak.forEach(t => add('creak', t)); add('musicStop', C.rumble);
  add('crack', C.hump0); add('bulge', C.hump0, { d: C.hump1 - C.hump0 }); add('launch', C.launch); add('whoosh', C.launch + .05); add('thud', C.land); add('boing', C.land + .05);
  add('musicBack', 31.6); add('label', C.ejLabel); add('summerDia', C.summerDia); add('winterDia', C.winterDia);
  add('jack', C.hammer0, { d: C.hammer1 - C.hammer0 }); add('hop', C.hop); add('land', C.hop + .5); add('sting', C.thumbs);
  for (const t of CUTS) add('cut', t);
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

// ── per-frame
function render(t) {
  // set state
  const fillOn = t >= C.pour0 && !(t >= 31.6 && t < 38.6) && t < C.hammer1;
  fill.visible = fillOn;
  const fillTop = t < C.pour1 ? lerp(-.9, 0, ss(seg(t, C.pour0, C.pour1))) : 0;
  let fillLeft = 1; if (t >= 38.6) fillLeft = 1 - seg(t, C.hammer0 + .2, C.hammer1);
  // the gap (diagram: summer closes, winter opens)
  gapW = SLOT;
  if (t >= 31.6 && t < 38.6) gapW = t < C.winterDia ? lerp(SLOT, .03, ss(seg(t, C.summerDia, C.summerDia + 1.3))) : lerp(.03, .34, ss(seg(t, C.winterDia + .1, C.winterDia + 1.6)));
  hump = 0;
  if (t >= 24 && t < 31.6) hump = .06 * ss(seg(t, 25.4, 28.2)) + .84 * eo(seg(t, C.hump0, C.hump1));
  if (t >= 38.6 && t < 41.4) hump = .0;
  spanL.position.x = -(gapW - SLOT) / 2 - SLOT / 2 + SLOT / 2; spanR.position.x = (gapW - SLOT) / 2;
  spanL.position.x = -(gapW - SLOT) / 2;
  applyBend();
  seal.position.y = -.75 + H2(0);
  fill.scale.set(SLOT + .012, (fillTop + .9) * fillLeft, 9.96); fill.position.set(0, -.9 + fill.scale.y / 2 + H2(0) + (t >= 24 && t < 31.6 ? .02 * ss(seg(t, 24.5, 28)) : 0), 0);
  if (fillOn && fill.scale.y < .001) fill.visible = false;
  crackMat.opacity = (t >= 24 && t < 31.6) ? clamp(seg(t, C.creak[0], C.hump0 + .3) * 1.1) * .95 : (t >= 38.6 && t < 41.4 ? .7 : 0);
  // bucket + stream (shot 4)
  bkt.visible = t >= 8.8 && t < 10.8; stream.visible = t >= C.pour0 && t < C.pour1 + .1;
  // seasons
  const [sa, sb, k] = season(t), sv = i => typeof sa[i] === 'number' ? lerp(sa[i], sb[i], k) : mixHex(sa[i], sb[i], k);
  S.sky(sv(0), sv(1), sv(2)); scene.fog.color.set(sv(2)); S.sun.color.set(sv(3)); S.sun.intensity = sv(4); S.hemi.intensity = sv(5);
  const summerK = (t >= C.summer0 && t < 31.6) ? ss(seg(t, C.summer0, C.summer1)) : (t >= 31.6 && t < C.winterDia ? 1 : 0);
  sunDisc.visible = summerK > 0; sunDisc.scale.setScalar(.6 + .9 * summerK);
  for (const [i, c] of clouds.entries()) c.position.x = -120 + i * 42 + t * .6;
  snow.visible = t >= C.winterDia && t < 38.6;
  if (snow.visible) { for (let i = 0; i < SN; i++) { const s = snowS[i], y = 2.2 - ((s[1] + (t - C.winterDia) * s[3]) % 4.4); snowP[i * 3] = s[0] + .1 * Math.sin(t * 1.3 + i); snowP[i * 3 + 1] = y; snowP[i * 3 + 2] = s[2]; } snowGeo.attributes.position.needsUpdate = true; }
  // arrows
  const arOn = t >= C.arrows && t < 24; arL.visible = arR.visible = arOn;
  if (arOn) { const p = .5 + .5 * Math.sin((t - C.arrows) * 5), k2 = eo(seg(t, C.arrows, C.arrows + .4)); arL.position.set(-5 - 2 * (1 - k2) + .5 * p, 1.6, 0); arR.position.set(5 + 2 * (1 - k2) - .5 * p, 1.6, 0); arL.scale.setScalar(1.6 * k2); arR.scale.setScalar(1.6 * k2); }

  // characters
  const inDiagram = t >= 31.6 && t < 38.6;
  const m = animate(M, mTrack, t);
  M.root.visible = !inDiagram;
  if (!(t >= C.launch && t < C.land) && t >= 24 && t < 31.6) M.root.position.y += H2(m.x);
  if (t >= C.land && t < 31.6) M.root.position.y = H2(m.x) + Math.max(0, .1 * Math.exp(-(t - C.land) * 9) * Math.abs(Math.sin((t - C.land) * 22)));
  if (t >= C.land && t < C.land + .6) { const sq = Math.exp(-(t - C.land) * 10); M.root.scale.set(1 + .18 * sq, 1 - .2 * sq, 1 + .18 * sq); } else M.root.scale.setScalar(1);
  if (t >= 24 && t < C.launch) { M.root.position.x += .015 * Math.sin(t * 61); }
  plaster.visible = t >= 38.6;
  trw.visible = t >= 10.75 && t < 16.6;
  const l = animate(La, lTrack, t);
  La.root.visible = t >= C.laura && !inDiagram && !(t >= 16.6 && t < 18.2 && false);
  clip.visible = t >= C.laura && t < 16.6;
  // props that follow hands
  if (bkt.visible) {
    const hL = new THREE.Vector3(), hR = new THREE.Vector3(); M.arms.L.hand.getWorldPosition(hL); M.arms.R.hand.getWorldPosition(hR);
    const mid = hL.add(hR).multiplyScalar(.5); bkt.position.copy(mid).add(new THREE.Vector3(.1, -.05, 0));
    const tip = ss(seg(t, 9.0, 9.4)) * (1 - ss(seg(t, C.pour1, C.pour1 + .3))); bkt.rotation.set(0, 0, -tip * 1.9);
    if (stream.visible) { const mouth = new THREE.Vector3(.0, .14, 0).applyEuler(bkt.rotation).add(bkt.position).add(new THREE.Vector3(.12 * tip, 0, 0)); const top = mouth.y, bot = fillTop; const len = Math.max(.01, top - bot) * (t < C.pour0 + .15 ? seg(t, C.pour0, C.pour0 + .15) : 1); stream.scale.set(1, len, 1); stream.position.set(Math.max(.0, mouth.x * .3), top - len / 2, mouth.z); stream.visible = len > .02 && t < C.pour1; }
  }
  jack.visible = t >= 38.6 && t < 41.4;
  if (jack.visible) { jack.position.set(-.05, H2(0) + .02 * Math.abs(Math.sin(t * 95)) + .12 - .9 * (1 - fillLeft) * 0, 1.2); jack.rotation.set(0, Math.PI / 2, .03 * Math.sin(t * 80)); }
  for (const c of chunks) { const u = c.userData, dt = t - u.t0; c.visible = t >= 38.6 && t < 41.4 && dt > 0 && dt < 1.2; if (c.visible) { c.position.set(.0 + u.vx * dt, .05 + u.vy * dt - 4.9 * dt * dt, u.z0 + u.vz * dt); if (c.position.y < 0) c.position.y = 0; c.rotation.set(u.sp * dt, u.sp * dt * .7, 0); } }
  for (const p of puffs) { const dt = t - C.land; p.visible = dt > 0 && dt < 1.4 && t < 31.6; if (p.visible) { const k = eo(clamp(dt / 1.2)); p.position.set(1.7 + Math.cos(p.userData.a) * p.userData.r * k * 1.4, H2(1.7) + .12 + .35 * k, 1.0 + Math.sin(p.userData.a) * p.userData.r * k * 1.4); p.scale.setScalar(.6 + 1.4 * k); p.material.opacity = .9 * (1 - k); } }

  // camera
  const s = shotAt(t), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = s.e === 'eo' ? eo(u) : s.e === 'eio' ? eio(u) : ss(u);
  const P = V(s.p0, s.p1, ek), L = V(s.l0, s.l1, ek);
  if (s.follow) L.x = lerp(L.x, M.root.position.x, .75);
  const sh = s.shake ? s.shake(t) : 0;
  if (sh) { P.x += sh * (Math.sin(t * 47) + .6 * Math.sin(t * 83)); P.y += sh * (Math.sin(t * 53 + 1) + .5 * Math.sin(t * 97)); L.x += sh * .5 * Math.sin(t * 61 + 2); }
  camera.position.copy(P); camera.lookAt(L); camera.fov = s.fov || 32; camera.updateProjectionMatrix();
  S.focusShadow(L.x, clamp(L.z, -3, 3));

  // overlays
  const subs = Q.get('q') !== 'nosubs';
  pop(title, t, 0.0, 3.0);
  title.style.display = t < 3 ? 'block' : 'none'; title.style.transform = `scale(${.75 + .25 * eo(seg(t, 0, .3))})`;
  const thOn = t >= C.summer0 && t < 24; thermo.style.display = thOn ? 'block' : 'none';
  if (thOn) { const T = Math.round(lerp(18, 35, ss(seg(t, C.summer0 + .2, C.summer1 + .5)))); const hgt = 60 + 260 * (T - 10) / 30; thfill.setAttribute('y', 340 - hgt); thfill.setAttribute('height', hgt); thtxt.textContent = T + '°C'; thermo.setAttribute('transform', `translate(905 230) scale(${.8 + .2 * eo(seg(t, C.summer0, C.summer0 + .3))})`); }
  pop(growLb, t, C.growLabel, 24);
  pop(ejLb, t, C.ejLabel, 38.6); pop(sumLb, t, C.summerDia, C.winterDia); pop(winLb, t, C.winterDia + .1, 38.6);
  if (t >= C.ejLabel && t < 38.6) {
    camera.updateMatrixWorld(); const [px, py] = proj(0, .02, 1.3), k = eo(seg(t, C.ejLabel, C.ejLabel + .4));
    const x0 = 250, y0 = 740, x1 = lerp(x0, px, k), y1 = lerp(y0, py - 30, k);
    const d = `M${x0} ${y0} L${x1} ${y1}`; ptr.setAttribute('d', d); ptr2.setAttribute('d', d);
  } else { ptr.setAttribute('d', ''); ptr2.setAttribute('d', ''); }
  if (subs) caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
