// Marlo & Laura · Ep. 7 · Lava Outside, Ice Inside. Why a microwave heats food from the outside in: a magnetron's
// waves bounce around the metal box, flip the water in the food back and forth (that jiggling is heat), but only reach
// a few centimetres in; ice barely takes them; the plate turns past hot and cold spots; the door's mesh keeps them in.
// Sets far apart in one scene: the kitchen (x ≈ 0), a giant cut-open microwave (x ≈ 100), the molecule studio (x ≈ 200).
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eo, lerp } from './kit/toon.js';
import { makeChar, animate, track } from './kit/chars.js';
import { makeCaptions } from './kit/captions.js';
import { FULL, VO, SEG, CUE as C } from './story.js';

const Q = new URLSearchParams(location.search);
const S = makeStage({ pr: 1.5, fov: 32 });
const { scene, camera } = S;
const ov = document.getElementById('ov');
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function mesh(geo, mat, p, parent = scene, line = true) { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(...p); parent.add(m); if (line) S.outline(m); else S.unline(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const noShadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noShadow = true; } }); return m; };
const segOf = t => t >= SEG.E ? 'E' : t >= SEG.C ? 'C' : t >= SEG.B ? 'B' : 'A';
const X = 100, X2 = 200;
const HOT = '#FF6A2E', COLD = '#8FD3F5';

// ── kitchen (x ≈ 0): tiled back wall, counter, the microwave on the right of the counter
mesh(new THREE.PlaneGeometry(10, 8).rotateX(-Math.PI / 2), '#E3D6BF', [0, 0, 0]);
const tiles = canvasTex(256, 128, g => { g.fillStyle = '#F4EEE2'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#D9CFBF'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); } for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
noShadow(mesh(B(8, 3, .1), new THREE.MeshBasicMaterial({ map: tiles }), [0, 1.5, -2.25], scene, false));
mesh(B(4.4, .9, .65), '#7FA7A3', [0, .45, -1.9]); mesh(B(4.5, .06, .7), '#E6DCC8', [0, .92, -1.9]);
mesh(B(1.4, .9, .06), '#FFFFFF', [-1.1, 1.85, -2.18]); mesh(B(1.25, .75, .04), basic('#8FD0F2'), [-1.1, 1.85, -2.15], scene, false);
mesh(B(.85, 1.95, .7), '#F7F7F4', [-2.6, .975, -1.85]);
const mw = new THREE.Group(); mw.position.set(1.0, .95, -1.85); scene.add(mw);
mesh(B(.7, .42, .48), '#E9ECEF', [0, .21, 0], mw);
const holes = lit => canvasTex(256, 192, g => { g.fillStyle = '#262B31'; g.fillRect(0, 0, 256, 192); g.fillStyle = lit ? '#FFE08A' : '#4A525B'; for (let y = 8; y < 192; y += 16) for (let x = 8; x < 256; x += 16) { g.beginPath(); g.arc(x + (y / 16 % 2) * 8, y, 4.5, 0, 7); g.fill(); } });
const winOff = new THREE.MeshBasicMaterial({ map: holes(false) }), winOn = new THREE.MeshBasicMaterial({ map: holes(true) });
const win = mesh(B(.44, .3, .02), winOff, [-.08, .21, .245], mw, false);
mesh(B(.48, .34, .015), '#B9C1C9', [-.08, .21, .24], mw);
mesh(B(.16, .34, .02), '#C9D1D8', [.25, .21, .245], mw);
const disp = mesh(B(.12, .05, .01), basic('#1F3A2A'), [.25, .33, .258], mw, false);
for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) mesh(B(.04, .03, .01), '#8C949C', [.22 + c * .06, .25 - r * .05, .258], mw);
const plateK = mesh(new THREE.CylinderGeometry(.16, .13, .025, 24), '#FFFFFF', [-.3, .965, -1.75]);
// the burrito: its cut end faces +z and shows the hot outside and the cold middle
function burrito(r, len) {
  const g = new THREE.Group(); scene.add(g);
  mesh(new THREE.CylinderGeometry(r, r, len, 28).rotateX(Math.PI / 2), '#E8C48A', [0, 0, 0], g);
  const ring = mesh(new THREE.CircleGeometry(r * .9, 32), basic(HOT), [0, 0, len / 2 + .001 * r * 10], g, false);
  const core = mesh(new THREE.CircleGeometry(1, 32), basic(COLD), [0, 0, len / 2 + .002 * r * 10], g, false);
  return { g, ring, core, r };
}
const bK = burrito(.055, .24);
const steam = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), basic('#FFFFFF', { transparent: true, depthWrite: false })); m.userData.ph = i / 8; scene.add(S.unline(m)); steam.push(m); }

// ── the giant cut-open microwave (x ≈ 100): back and side walls, floor, a magnetron outside on the right
mesh(B(4.2, 2.6, .1), '#D5DCE2', [X, 1.3, -1.6]); for (const s of [-1, 1]) mesh(B(.1, 2.6, 3.2), '#C9D1D8', [X + s * 2.1, 1.3, 0]);
mesh(B(4.2, .12, 3.2), '#BCC4CC', [X, .06, 0]); mesh(new THREE.PlaneGeometry(30, 20).rotateX(-Math.PI / 2), '#33405E', [X, -.01, 0]);
const mag = new THREE.Group(); mag.position.set(X + 1.2, 3.05, -.8); mag.rotation.z = Math.PI / 2; scene.add(mag);
mesh(B(.7, .7, .7), '#8C949C', [0, 0, 0], mag); for (let i = 0; i < 5; i++) mesh(B(.04, .9, .9), '#B9C1C9', [-.28 + i * .14, 0, 0], mag);
mesh(B(.6, .36, .5), '#B9C1C9', [-.55, 0, 0], mag);
const magGlow = mesh(new THREE.SphereGeometry(.2, 16, 12), basic('#FF8A3D'), [-.1, 0, .45], mag, false);
const turn = new THREE.Group(); turn.position.set(X, .12, 0); scene.add(turn);
mesh(new THREE.CylinderGeometry(1.25, 1.25, .06, 48), '#E9F4F7', [0, .03, 0], turn);
const bBig = burrito(.5, 1.5); turn.add(bBig.g); bBig.g.position.set(0, .56, 0);
const spotTex = canvasTex(256, 192, g => { g.clearRect(0, 0, 256, 192); for (const [x, y, c] of [[50, 50, '255,90,40'], [190, 60, '80,160,255'], [120, 110, '255,90,40'], [40, 150, '80,160,255'], [210, 150, '255,90,40'], [130, 20, '80,160,255'], [120, 180, '80,160,255']]) { const gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, `rgba(${c},.95)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); } });
const spots = mesh(new THREE.PlaneGeometry(4.1, 3.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spotTex, transparent: true, depthWrite: false }), [X, .125, 0], scene, false);

// ── the molecule studio (x ≈ 200): one water molecule large, a crowd of them, then ice
mesh(new THREE.PlaneGeometry(30, 20).rotateX(-Math.PI / 2), '#2E3A57', [X2, -.4, 0]);
function water(s = 1, iceTint = false) {
  const g = new THREE.Group(); scene.add(g);
  mesh(new THREE.SphereGeometry(.45 * s, 24, 16), iceTint ? '#B8D9F0' : '#E8504A', [0, 0, 0], g);
  for (const k of [-1, 1]) mesh(new THREE.SphereGeometry(.28 * s, 20, 14), '#F4F4F4', [k * .42 * s, -.33 * s, 0], g);
  return g;
}
const mol = water(1); mol.position.set(X2, 1.25, 0);
const crowd = []; for (let i = 0; i < 16; i++) { const m = water(.42); m.userData = { x: X2 + (rnd() - .5) * 4.4, y: .2 + rnd() * 2.2, z: -1 - rnd() * 1.5, ph: rnd() * 6 }; crowd.push(m); }
const ice = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const m = water(.42, true); m.userData = { x: X2 - 1.35 + c * .9 + (r % 2) * .45, y: .5 + r * .75 }; ice.push(m); }
const iceBox = mesh(B(4.2, 2.6, 1.2), new THREE.MeshBasicMaterial({ color: '#BFE6FF', transparent: true, opacity: .22, depthWrite: false }), [X2, 1.25, 0], scene, false);

// ── characters
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
const shiver = (dt, P) => { P.headTilt = .08 * Math.sin(dt * 45); P.shoulder = .03 * Math.abs(Math.sin(dt * 30)); P.armFwdL = .55; P.elbowL = 1.6; P.twistL = .8; };
const mTrack = track([
  { t: 0, x: -.4, z: -.6, face: 15, pose: 'hold', expr: 'happy', look: [0, -.2] },
  { t: C.bite, pose: 'cough', expr: 'neutral', blend: .2 },
  { t: C.lava, pose: 'cough', expr: 'shocked', look: [0, .2] },
  { t: C.ice, pose: 'hold', expr: 'worried', look: [0, -.3], fn: shiver },
  { t: C.blame, face: 55, pose: 'point', expr: 'annoyed', look: [.6, 0] },
  { t: C.inOut, face: 20, pose: 'pointUp', expr: 'smug', look: [0, .1] },
  { t: C.other, face: 35, pose: 'idle', expr: 'curious', look: [.7, 0] },
  { jump: 1, t: SEG.B, x: 30, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: -.4, z: -.6, face: 35, pose: 'idle', expr: 'curious', look: [.7, 0] },
  { t: C.eat, pose: 'cough', expr: 'happy', look: [0, -.2], blend: .2 },
  { t: C.smug + .5, pose: 'pointUp', expr: 'smug', look: [.2, .1] },
  { t: C.sure, pose: 'shrug', expr: 'grin', look: [.6, 0] },
  { t: C.card, pose: 'shrug', expr: 'smug', look: [.6, 0] },
]);
const lTrack = track([
  { t: 0, x: 1.35, z: -.7, face: -40, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.other, pose: 'handsHips', expr: 'smug', look: [-.6, 0] },
  { jump: 1, t: SEG.B, x: 31, z: 0, face: 0, pose: 'idle' },
  { jump: 1, t: SEG.E, x: 1.05, z: -1.05, face: 175, pose: 'point', expr: 'neutral', look: [0, -.2] },
  { t: C.rest, face: -35, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.zap2, face: 175, pose: 'point', expr: 'neutral', look: [0, -.2] },
  { t: C.zap2 + .5, x: 1.3, z: -.65, face: -40, pose: 'crossed', expr: 'neutral', look: [-.6, 0] },
  { t: C.sure, pose: 'crossed', expr: 'smug', look: [-.6, .05] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [.25, 1.25, 1.75], p1: [.15, 1.22, 1.45], l0: [-.5, 1.05, -.6], l1: [-.52, 1.05, -.6], fov: 40 },
  { t0: C.blame, p0: [.5, 1.55, 3.7], p1: [.45, 1.5, 3.3], l0: [.45, 1.0, -1.0], l1: [.45, 1.0, -1.0], fov: 46 },
  { t0: SEG.B, p0: [X + .5, 2.7, 8.6], p1: [X + .6, 2.5, 8.0], l0: [X + .6, 1.2, -.3], l1: [X + .6, 1.2, -.3], fov: 48 },
  { t0: C.waves, p0: [X + .4, 2.4, 7.6], p1: [X + .3, 2.3, 7.2], l0: [X + .2, 1.1, -.3], l1: [X + .2, 1.1, -.3], fov: 48 },
  { t0: C.mol, p0: [X2, 1.25, 4.6], p1: [X2, 1.25, 4.1], l0: [X2, 1.15, 0], l1: [X2, 1.15, 0], fov: 40 },
  { t0: C.heat, p0: [X2, 1.3, 6.6], p1: [X2, 1.3, 6.1], l0: [X2, 1.1, -.5], l1: [X2, 1.1, -.5], fov: 44 },
  { t0: C.deep, p0: [X + .6, 1.05, 3.6], p1: [X + .45, 1.0, 3.2], l0: [X, .72, .7], l1: [X, .72, .7], fov: 38 },
  { t0: C.ice2, p0: [X2, 1.25, 5.4], p1: [X2, 1.25, 5.0], l0: [X2, 1.15, 0], l1: [X2, 1.15, 0], fov: 42 },
  { t0: SEG.C, p0: [X, 8.4, 1.6], p1: [X, 7.9, 1.4], l0: [X, 0, 0], l1: [X, 0, 0], fov: 46 },
  { t0: C.door, p0: [1.0, 1.18, -.8], p1: [1.0, 1.17, -.98], l0: [.92, 1.16, -1.61], l1: [.92, 1.16, -1.61], fov: 40 },
  { t0: SEG.E, p0: [.5, 1.5, 3.5], p1: [.45, 1.45, 3.1], l0: [.5, 1.05, -1.0], l1: [.5, 1.05, -1.0], fov: 46 },
  { t0: C.eat - .2, p0: [.25, 1.25, 1.75], p1: [.18, 1.23, 1.55], l0: [-.5, 1.05, -.6], l1: [-.52, 1.05, -.6], fov: 40 },
  { t0: C.sure, p0: [.45, 1.5, 3.4], p1: [.45, 1.45, 3.15], l0: [.45, 1.05, -.8], l1: [.45, 1.05, -.8], fov: 46 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:600px;text-align:center}.tag span{display:inline-block;font:400 52px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 52px/1 "Lilita";color:#fff;background:#221B18;border-radius:16px;padding:12px 18px 8px;white-space:nowrap}
.tm{position:absolute;font:700 64px/1 "Inter";color:#7CFF9A;background:#1F2A24;border:7px solid #221B18;border-radius:16px;padding:12px 22px;letter-spacing:2px;white-space:nowrap}
.therm{position:absolute;left:900px;top:520px;width:70px;height:520px;border:9px solid #221B18;border-radius:40px;background:#FFFDF6;overflow:hidden}.therm i{position:absolute;left:0;right:0;bottom:0;background:#FF6A2E}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 46px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 74px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:48px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const NS = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
const panel = document.createElementNS(NS, 'rect'); panel.setAttribute('rx', 40); panel.setAttribute('fill', 'rgba(255,253,246,.96)'); panel.setAttribute('stroke', '#221B18'); panel.setAttribute('stroke-width', 9); svg.appendChild(panel);
const panelAt = (x, y, w, h) => { if (w) { panel.setAttribute('x', x); panel.setAttribute('y', y); panel.setAttribute('width', w); panel.setAttribute('height', h); panel.style.display = 'block'; } else panel.style.display = 'none'; };
const meshBars = []; for (let i = 0; i < 9; i++) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('fill', '#3A3F46'); r.setAttribute('stroke', '#221B18'); r.setAttribute('stroke-width', 5); svg.appendChild(r); meshBars.push(r); }
const pathEl = (stroke, w) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p); return p; };
function wave(col, wd = 10) { const o = pathEl('#221B18', wd + 12), c = pathEl(col, wd); return { set(d, op = 1) { o.setAttribute('d', d); c.setAttribute('d', d); o.style.opacity = c.style.opacity = op; }, hide() { o.setAttribute('d', ''); c.setAttribute('d', ''); } }; }
const RED = '#FF6B5B', YEL = '#FFD23F';
const sine = u => Math.sin(u * Math.PI * 2);
function wavePath([x0, y0], [x1, y1], amp, cycles, ph, grow = 1) {
  const n = 90, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; let d = '';
  for (let i = 0; i <= n * grow; i++) { const u = i / n, a = amp * sine(u * cycles - ph); d += (i ? ' L' : 'M') + (x0 + dx * u + nx * a).toFixed(1) + ' ' + (y0 + dy * u + ny * a).toFixed(1); }
  return d;
}
// a wave along a 2D polyline, shown up to fraction k of its length; wavelength in px
function polyWave(pts, k, ph, amp = 18, wl = 70) {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = lens.reduce((a, b) => a + b, 0); let left = k * tot, d = '', acc = 0;
  for (let i = 0; i < lens.length && left > 0; i++) { const g = Math.min(1, left / lens[i]); d += wavePath(pts[i], pts[i + 1], amp, lens[i] / wl, ph - acc / wl, g) + ' '; left -= lens[i]; acc += lens[i]; }
  return d;
}
const rays = [wave(RED), wave(RED), wave(RED)];
const RAYS = [[[X + 1.2, 2.5, -.8], [X - 2.05, 1.6, -.9], [X + 1.2, .14, .9], [X + .05, 1.06, .3]],
  [[X + 1.2, 2.5, -.8], [X - .9, .14, -1.2], [X - 2.05, 1.2, .6], [X - .42, .7, .4]],
  [[X + 1.2, 2.5, -.8], [X + .2, 2.55, -1.55], [X + 2.05, .9, .7], [X + .42, .7, .4]]];
const dWave = wave(RED, 12), dWave2 = wave(RED, 12), lightW = [0, 1, 2, 3].map(() => wave(YEL, 7));
const hook = el('lb', '🔥 LAVA OUTSIDE.<br><span style="color:#8FD3F5">🧊 ICE INSIDE.</span>', 'left:0;right:0;top:230px;font-size:92px;-webkit-text-stroke:16px #221B18');
const tease = el('tag', '<span>WHO\'S TO BLAME?</span>');
const banners = [[SEG.B, 'HOW IT WORKS'], [SEG.C, 'TWO MORE TRICKS'], [SEG.E, 'THE FIX']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  lava: el('pt', '🔥 LAVA', 'background:#D8453A'), ice: el('pt', '🧊 ICE', 'background:#3E7FB8'),
  inOut: el('lb', 'INSIDE → OUT?', 'left:0;right:0;top:330px;font-size:92px'),
  no: el('lb', '<span style="color:#FF6B5B">✗</span>', 'left:0;right:0;top:450px;font-size:120px'),
  outIn: el('lb y', 'OUTSIDE → IN ✓', 'left:0;right:0;top:470px;font-size:92px'),
  mag: el('pt', 'MAGNETRON'), invis: el('lb', 'INVISIBLE WAVES', 'left:0;right:0;top:330px;font-size:84px'),
  bounce: el('lb y', 'BOUNCE, BOUNCE, BOUNCE', 'left:0;right:0;top:330px;font-size:80px'),
  water: el('lb', 'WATER, UP CLOSE', 'left:0;right:0;top:330px;font-size:84px'),
  flips: el('lb y', 'FLIP · FLIP · FLIP', 'left:0;right:0;top:330px;font-size:88px'),
  bil: el('lb', 'BILLIONS OF TIMES A SECOND', 'left:0;right:0;top:450px;font-size:60px'),
  heat: el('lb y', 'JIGGLING = HEAT 🔥', 'left:0;right:0;top:330px;font-size:88px'),
  deep: el('pt', 'ONLY A FEW CM', 'background:#D8453A'), wait: el('lb', 'THE MIDDLE WAITS…', 'left:0;right:0;top:330px;font-size:84px'),
  iceL: el('lb', '🧊 ICE: BARELY MOVES', 'left:0;right:0;top:330px;font-size:84px'),
  hotL: el('pt', 'HOT', 'background:#D8453A'), coldL: el('pt', 'COLD', 'background:#3E7FB8'),
  turnL: el('lb y', 'THE PLATE TURNS', 'left:0;right:0;top:330px;font-size:88px'),
  meshL: el('lb', 'TINY HOLES', 'left:0;right:0;top:330px;font-size:92px'),
  big: el('lb', 'WAVES: TOO BIG', 'left:90px;top:460px;font-size:58px;color:#FF6B5B;-webkit-text-stroke:11px #221B18'),
  fits: el('lb y', 'LIGHT: FITS', 'left:640px;top:460px;font-size:58px;-webkit-text-stroke:11px #221B18'),
  stay: el('lb', 'WAVES STAY IN ✓', 'left:0;right:0;top:1120px;font-size:76px'),
  rest: el('lb', 'BURST · REST · BURST', 'left:0;right:0;top:330px;font-size:84px'),
  even: el('pt', 'HOT ALL THROUGH ✓', 'background:#2DB14F'),
};
const timer = el('tm', '0:30');
const therm = el('therm', '<i></i>'); const thermI = therm.querySelector('i');
const card = el('card', `<h1>HOW IT HEATS<small>MARLO'S BURRITO</small></h1>${['Waves bounce around the box.', 'They flip the water in the food.', 'Only the outside few cm.', 'Heat soaks to the middle.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
function pin(d, t, a, b, obj, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(obj.isVector3 ? obj : wp(obj)); d.style.left = (x + dx) + 'px'; d.style.top = (y + dy) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
const RUN = [[SEG.B + .3, SEG.C + .1], [C.zap, C.rest], [C.zap2, C.eat - .6]];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  add('room', 0, { d: SEG.B }); add('room', SEG.E, { d: FULL - SEG.E }); add('room', C.door, { d: SEG.E - C.door });
  add('bite', C.bite + .1); add('sizzle', C.lava); add('shiver', C.ice);
  for (const [a, b] of RUN) add('hum', a, { d: b - a });
  add('zapwave', C.waves); add('zapwave', C.waves + 1.1);
  for (let t = C.flip; t < C.heat - .2; t += 1 / 3.2) add('flip', t);
  add('sizzle', C.heat + .1); add('creak', C.ice2 + .2);
  add('boing', C.diag + .6); add('shine', C.light);
  for (const t of [C.zap - .15, C.zap2 - .15]) add('beep', t, { n: 1 });
  add('beep', C.rest - .1, { n: 3 }); add('beep', C.eat - .6, { n: 3 });
  add('bite', C.eat + .1); add('crunch', C.eat + .35);
  for (const t of [SEG.B, SEG.C, SEG.E]) add('banner', t);
  for (const t of [C.lava, C.ice, C.inOut, C.other, C.mag + .3, C.waves + .2, C.mol + .2, C.flip, C.heat, C.deep + .2, C.soak, C.ice2 + .2, C.spots + .3, C.turn, C.door + .3, C.diag, C.light, C.stay, C.zap + .1, C.eat + .5]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', 0, { d: C.hookEnd - .2 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), kitchen = sg === 'A' || sg === 'E' || (t >= C.door && t < SEG.E), molSet = (t >= C.mol && t < C.deep) || (t >= C.ice2 && t < SEG.C);
  if (kitchen) { S.sky('#F4EEE2', '#F4EEE2', '#F4EEE2'); S.sun.intensity = 1.35; S.hemi.intensity = 1.3; S.sun.color.set('#FFF1DC'); scene.fog.color.set('#F4EEE2'); }
  else if (molSet) { S.sky('#1E2740', '#33405E', '#3E4C70'); S.sun.intensity = 1.4; S.hemi.intensity = 1.3; S.sun.color.set('#FFFFFF'); scene.fog.color.set('#2E3A57'); }
  else { S.sky('#26324E', '#3A4A6B', '#4A5B80'); S.sun.intensity = 1.45; S.hemi.intensity = 1.3; S.sun.color.set('#FFF4E0'); scene.fog.color.set('#33405E'); }
  scene.fog.near = 30; scene.fog.far = 140; S.hemi.color.set('#FFFFFF');

  // the microwave is running?
  const running = RUN.some(([a, b]) => t >= a && t < b);
  win.material = running || (t >= C.door && t < SEG.E) ? winOn : winOff;
  disp.material.color.set(running ? '#7CFF9A' : '#1F3A2A');
  magGlow.visible = t >= C.mag && t < SEG.C; magGlow.scale.setScalar(1 + .25 * Math.sin(t * 30));
  // the big burrito: the hot ring grows as the waves get in, then heat soaks inward
  const coreR = .45 * (1 - .32 * ss(seg(t, C.waves + 1.2, C.waves + 2.4)) - .42 * ss(seg(t, C.soak, C.ice2 - .3)));
  bBig.core.scale.setScalar(coreR); bBig.ring.material.color.set(t < C.waves + 1.2 ? COLD : HOT);
  turn.rotation.y = t >= C.turn && t < SEG.E ? (t - C.turn) * .9 : 0;
  spots.visible = t >= SEG.C && t < C.door;

  // molecules
  const f = Math.tanh(4 * Math.sin(2 * Math.PI * 1.6 * (t - C.flip)));
  mol.visible = t >= C.mol && t < C.heat;
  mol.rotation.z = t >= C.flip ? .9 * f : .15 * Math.sin(t * 2);
  crowd.forEach(m => { const u = m.userData, on = t >= C.heat && t < C.deep, a = on ? .5 : 0; m.visible = on; m.position.set(u.x + .06 * a * Math.sin(t * 23 + u.ph), u.y + .06 * a * Math.cos(t * 19 + u.ph), u.z); m.rotation.z = a * 1.6 * Math.sin(t * 26 + u.ph); });
  const showIce = t >= C.ice2 && t < SEG.C; iceBox.visible = showIce;
  ice.forEach(m => { const u = m.userData; m.visible = showIce; m.position.set(u.x, u.y + .008 * Math.sin(t * 20 + u.x * 9), 0); m.rotation.z = .04 * Math.sin(t * 24 + u.y * 7); });

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.visible = Math.abs(M.root.position.x - 30) > 1; La.root.visible = Math.abs(La.root.position.x - 31) > 1;
  scene.updateMatrixWorld(true);
  // the kitchen burrito: in Marlo's hand in the hook and once it is fixed, otherwise on the plate (or in the microwave)
  const inHand = t < C.hookEnd + .3 || t >= C.eat - .3;
  const fixedB = sg === 'E';
  bK.g.visible = inHand || !(t >= C.zap - .2 && t < C.eat - .3);
  if (inHand) { bK.g.position.copy(wp(M.arms.R.hand)).add(v3(0, .03, .07)); bK.g.rotation.set(0, .37, 0); }
  else { bK.g.position.set(-.3, 1.03, -1.75); bK.g.rotation.set(0, .5, 0); }
  bK.core.scale.setScalar(.03); bK.core.material.color.set(fixedB ? HOT : COLD);
  steam.forEach(m => { const k = ((t * .6 + m.userData.ph) % 1), on = (t >= C.bite && t < C.ice) || (t >= C.eat && t < C.sure); m.visible = on && bK.g.visible; m.position.copy(bK.g.position).add(v3(.03 * Math.sin(k * 9 + m.userData.ph * 6), .05 + k * .35, .02)); m.scale.setScalar(.6 + k * 1.4); m.material.opacity = .7 * (1 - k); });

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);

  // waves in the big microwave: three rays from the magnetron, bouncing off the walls into the burrito
  rays.forEach((r, i) => { const on = t >= C.waves - .3 && t < C.mol; if (!on) return r.hide(); const k = seg(t, C.waves + i * .35, C.waves + i * .35 + 1.6); r.set(polyWave(RAYS[i].map(p => proj(v3(...p))), k, t * 7), 1 - seg(t, C.mol - .3, C.mol)); });
  // the door diagram: long waves bounce off the mesh, short light waves slip through its holes
  const dg = t >= C.diag && t < SEG.E;
  panelAt(...(dg ? [60, 420, 960, 820] : [0, 0, 0, 0]));
  meshBars.forEach((r, i) => { r.style.display = dg ? 'block' : 'none'; r.setAttribute('x', 520); r.setAttribute('y', 560 + i * 72); r.setAttribute('width', 40); r.setAttribute('height', 52); });
  if (dg) {
    const k = seg(t, C.diag + .1, C.diag + 1.0);
    dWave.set(wavePath([110, 760], [505, 760], 70, 2.2, t * 2.5, k), 1);
    if (t > C.diag + .9) dWave2.set(wavePath([505, 760], [130, 1000], 70, 2.2, t * 2.5, seg(t, C.diag + .9, C.diag + 1.7)), .85); else dWave2.hide();
    lightW.forEach((w, i) => { if (t < C.light) return w.hide(); const y = 612 + i * 144 + 26 - 72; w.set(wavePath([120, y + 72], [980, y + 72], 7, 22, t * 9 + i, seg(t, C.light + i * .1, C.light + i * .1 + .9)), 1); });
  } else { dWave.hide(); dWave2.hide(); lightW.forEach(w => w.hide()); }

  // overlays
  pop(hook, t, .15, C.hookEnd); pop(tease, t, 2.9, C.hookEnd);
  pin(L.lava, t, C.lava, C.hookEnd, bK.ring, 60, -130); pin(L.ice, t, C.ice, C.hookEnd, bK.core, 160, 40);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.8, 'translateX(-50%)');
  pop(L.inOut, t, C.inOut, SEG.B); pop(L.no, t, C.other, C.other + .7); pop(L.outIn, t, C.other + .7, SEG.B);
  pin(L.mag, t, C.mag + .3, C.waves, magGlow, 0, -140); pop(L.invis, t, C.mag + 1.4, C.waves);
  pop(L.bounce, t, C.waves + .2, C.mol);
  pop(L.water, t, C.mol + .2, C.flip); pop(L.flips, t, C.flip, C.heat); pop(L.bil, t, C.flip + 1.6, C.heat);
  pop(L.heat, t, C.heat, C.deep); pop(therm, t, C.heat, C.deep); thermI.style.height = (12 + 80 * ss(seg(t, C.heat, C.heat + 1.3))) + '%';
  pin(L.deep, t, C.deep + .2, C.soak, v3(X - .1, 1.2, .76), 0, -60); pop(L.wait, t, C.soak, C.ice2);
  pop(L.iceL, t, C.ice2 + .2, SEG.C);
  pin(L.hotL, t, C.spots + .3, C.door, v3(X - 1.3, .13, -.75), 0, 0); pin(L.coldL, t, C.spots + .6, C.door, v3(X + 1.0, .13, -.6), 0, 0);
  pop(L.turnL, t, C.turn, C.door);
  pop(L.meshL, t, C.door + .3, C.diag); pop(L.big, t, C.diag + .3, SEG.E); pop(L.fits, t, C.light, SEG.E); pop(L.stay, t, C.stay, SEG.E);
  pop(L.rest, t, C.zap + .1, C.eat - .3);
  pin(timer, t, C.zap - .1, C.eat - .4, disp, 0, -150);
  if (t >= C.zap - .1 && t < C.eat - .4) timer.textContent = t < C.rest ? `0:${String(30 - Math.floor(seg(t, C.zap, C.rest) * 29)).padStart(2, '0')}` : t < C.zap2 ? 'REST' : `0:${String(30 - Math.floor(seg(t, C.zap2, C.eat - .6) * 29)).padStart(2, '0')}`;
  pin(L.even, t, C.eat + .5, C.sure, bK.core, 150, -150);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
