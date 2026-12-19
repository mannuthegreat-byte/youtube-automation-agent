// Marlo & Laura · Ep. 5 · Silence From Sound. How noise-cancelling earbuds work. Two sets far apart in one scene: a subway
// car in a tunnel (x ≈ 0) and a studio with a giant earbud in a cut-open ear canal (x ≈ 100, pointing down). Sound waves
// are drawn as SVG over the 3D, anchored to projected points. Times in story.js; sound cues in window.EV for mix.py.
import * as THREE from 'three';
import { makeStage, toon, W, H, clamp, seg, ss, eio, eo, lerp } from './kit/toon.js';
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
const studioT = t => (t >= SEG.B && t < SEG.C) || (t >= C.graph && t < C.swap - .6);

// ── subway car (x ≈ 0): bench along the back wall, windows onto a dark tunnel with passing lights
mesh(B(9, .1, 4), '#5E6B78', [0, -.05, -.4]);
noShadow(mesh(B(9, .9, .1), '#D8DDE2', [0, .45, -1.65])); noShadow(mesh(B(9, .7, .1), '#D8DDE2', [0, 2.05, -1.65]));
for (let i = -4; i <= 4; i++) noShadow(mesh(B(.25, .8, .1), '#D8DDE2', [i * 1.15, 1.3, -1.65]));
mesh(B(8.8, .8, .05), basic('#0D1420', { transparent: true, opacity: .55 }), [0, 1.3, -1.66], scene, false);
noShadow(mesh(B(9, .12, 4), '#EEF1F4', [0, 2.45, -.4]));
for (let i = -3; i <= 3; i++) mesh(B(.7, .03, .18), basic('#FFFBEA'), [i * 1.3, 2.38, -.2], scene, false);
mesh(B(9, .08, .55), '#2C8C8A', [0, .46, -1.3]); mesh(B(9, .4, .5), '#3A4F66', [0, .22, -1.33]); mesh(B(9, .5, .08), '#2C8C8A', [0, .75, -1.58]);
for (const x of [-1.6, 1.6]) mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 10), '#C8CDD2', [x, 1.2, .2]);
mesh(new THREE.CylinderGeometry(.025, .025, 9, 8).rotateZ(Math.PI / 2), '#C8CDD2', [0, 2.05, .2]);
const tunnel = new THREE.Group(); scene.add(tunnel);
mesh(B(30, 4, .1), basic('#121820'), [0, 1.5, -3.2], tunnel, false);
const tLights = []; for (let i = 0; i < 8; i++) tLights.push(mesh(B(.5, .08, .05), basic('#FFD27A'), [0, 1.35, -3.1], tunnel, false));
// a stranger on the bench with a phone
const stranger = new THREE.Group(); stranger.position.set(1.75, 0, -1.2); scene.add(stranger);
mesh(new THREE.CapsuleGeometry(.22, .45, 6, 12), '#7A8C9E', [0, .95, 0], stranger); mesh(new THREE.SphereGeometry(.22, 18, 14), '#C9A27A', [0, 1.55, 0], stranger);
mesh(B(.5, .2, .5), '#4E5A68', [0, .55, .2], stranger); mesh(new THREE.SphereGeometry(.23, 16, 10, 0, 6.3, 0, 1.4), '#3A2A20', [0, 1.6, -.02], stranger);
const phone = mesh(B(.09, .16, .015), '#222', [-.18, 1.05, .28], stranger); const phoneScr = mesh(B(.075, .13, .005), basic('#223'), [0, 0, .01], phone, false);

// ── studio (x ≈ 100): a giant earbud pointing down into a cut-open ear canal
const X = 100;
mesh(B(14, .1, 8), '#CDE9E6', [X, -.05, -1]); mesh(B(14, 7, .1), '#E3F2EF', [X, 3.4, -2.6]);
const skin = '#F2B9A0', skinD = '#D98E78';
for (const s of [-1, 1]) { mesh(B(1.6, 1.5, 1.0), skin, [X + s * 1.02, .95, -.3]); mesh(B(.06, 1.5, 1.0), skinD, [X + s * .23, .95, -.3]); }
mesh(B(.46, 1.5, .1), skinD, [X, .95, -.78]);
const drum = mesh(B(.46, .06, 1.0), '#C4584A', [X, .23, -.3]);
mesh(B(3.6, .2, 1.0), skin, [X, .1, -.3]);
const bud = new THREE.Group(); bud.position.set(X, 2.25, -.3); scene.add(bud);
const shell = mesh(new THREE.SphereGeometry(.42, 28, 20), '#F7F7F4', [0, 0, 0], bud); shell.scale.set(1, .82, .9);
mesh(new THREE.CapsuleGeometry(.11, .55, 6, 12), '#F7F7F4', [.42, .2, 0], bud).rotation.z = -1.1;
mesh(new THREE.CylinderGeometry(.13, .15, .3, 18), '#E2E2DE', [0, -.42, 0], bud);
const tip = mesh(new THREE.SphereGeometry(.26, 22, 16), new THREE.MeshToonMaterial({ color: '#9FB3C2', gradientMap: toon('#fff').gradientMap, transparent: true, opacity: .85 }), [0, -.62, 0], bud); tip.scale.set(1, .7, 1.6);
const micOut = mesh(new THREE.SphereGeometry(.045, 12, 10), basic('#1D1D22'), [-.18, .32, .34], bud, false);
const micIn = mesh(new THREE.SphereGeometry(.035, 12, 10), basic('#1D1D22'), [.08, -.55, .3], bud, false);
const chip = mesh(B(.22, .14, .04), '#2DB14F', [.05, .02, .38], bud); for (let i = 0; i < 4; i++) mesh(B(.015, .03, .02), '#D9B54A', [-.06 + i * .04, -.08, .38], bud);
const tipLabelPt = v3(X, 1.62, -.3);
const canalPt = new THREE.Object3D(); canalPt.position.set(X, .9, -.3); scene.add(canalPt);

// ── characters (seated on the bench; Marlo wears the earbuds)
const M = makeChar('marlo'), La = makeChar('laura');
scene.add(S.outline(M.root), S.outline(La.root));
for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.045, 14, 10), '#F7F7F4', [s * .29, -.03, .02], M.head); mesh(new THREE.CapsuleGeometry(.014, .06, 4, 8), '#F7F7F4', [s * .3, -.1, .04], M.head); }
const SY = .2;
const mTrack = track([
  { t: 0, x: -.4, z: -1.15, face: 0, y: SY, pose: 'seated', expr: 'annoyed', look: [0, 0] },
  { t: C.tap, pose: 'seated', expr: 'neutral', fn: (dt, P) => { const k = ss(clamp(dt / .3)) * (1 - ss(seg(dt, .7, 1.0))); P.armFwdL = lerp(.9, 2.6, k); P.armOutL = lerp(.1, .9, k); P.elbowL = lerp(.5, 2.4, k); } },
  { t: C.quiet, pose: 'seated', expr: 'happy', look: [0, .2], fn: (dt, P) => { P.headTilt = .15; } },
  { t: C.hookEnd, pose: 'seated', expr: 'annoyed', look: [.2, 0] },
  { t: C.plugs, pose: 'seated', expr: 'smug', look: [0, .3], fn: (dt, P) => { P.armFwdL = 2.6; P.armOutL = .9; P.elbowL = 2.4; } },
  { t: C.fight, pose: 'seated', expr: 'curious', look: [.8, 0] },
  { t: SEG.C, pose: 'seated', expr: 'happy', look: [0, .1], fn: (dt, P) => { P.headTilt = .12; } },
  { t: C.ring + .2, pose: 'seated', expr: 'annoyed', look: [.9, 0] },
  { t: C.swap, pose: 'seated', expr: 'curious', look: [.8, -.2], fn: (dt, P) => { P.armFwdR = 1.0; P.elbowR = .6; P.armOutR = -.2; } },
  { t: C.swap + 1.4, pose: 'seated', expr: 'happy', fn: (dt, P) => { P.armFwdL = 2.6; P.armOutL = .9; P.elbowL = 2.4; } },
  { jump: 1, t: SEG.E, x: -.4, z: -1.15, y: SY, face: 0, pose: 'seated', expr: 'annoyed', look: [.8, 0] },
  { t: C.aim, pose: 'seated', expr: 'smug', look: [.8, 0], fn: (dt, P) => { P.armFwdL = 2.6; P.armOutL = .9; P.elbowL = 2.4; P.headYaw = .4; } },
  { t: C.talk + .6, pose: 'facepalm', expr: 'annoyed', y: SY, look: [0, 0], fn: (dt, P) => { P.crouch = .52; P.thighL = P.thighR = 1.5; P.kneeL = P.kneeR = 1.5; } },
  { t: C.card, pose: 'seated', expr: 'annoyed', look: [.8, 0] },
]);
const lTrack = track([
  { t: 0, x: .4, z: -1.15, face: 0, y: SY, pose: 'seated', expr: 'neutral', look: [-.5, 0] },
  { t: C.plugs, pose: 'seated', expr: 'annoyed', look: [-.8, 0] },
  { t: C.fight, pose: 'pointUp', expr: 'smug', y: SY, look: [-.6, 0], fn: (dt, P) => { P.crouch = .52; P.thighL = P.thighR = 1.5; P.kneeL = P.kneeR = 1.5; P.armFwdR = 2.2; } },
  { t: SEG.C, pose: 'seated', expr: 'neutral', look: [0, 0] },
  { t: C.ring + .2, pose: 'seated', expr: 'curious', look: [.9, 0] },
  { t: C.swap - .4, pose: 'seated', expr: 'smug', look: [-.8, 0], fn: (dt, P) => { P.armFwdR = 1.2; P.elbowR = .5; P.armOutR = .3; } },
  { t: C.swap + 1.4, pose: 'seated', expr: 'happy', look: [-.6, 0] },
  { jump: 1, t: SEG.E, x: .4, z: -1.15, y: SY, face: 0, pose: 'seated', expr: 'neutral', look: [-.6, 0] },
  { t: C.talk, pose: 'seated', expr: 'grin', look: [-.8, 0], fn: (dt, P) => { P.armFwdR = .9 + .5 * Math.sin(dt * 5); P.elbowR = 1.0; P.armOutR = .2; } },
  { t: 43.9, pose: 'seated', expr: 'smug', look: [-.4, 0] },
]);

// ── shots
const SH = [
  { t0: 0, p0: [-.15, 1.25, 1.1], p1: [-.25, 1.22, .75], l0: [-.4, 1.15, -1.15], l1: [-.4, 1.15, -1.15], fov: 40 },
  { t0: C.hookEnd, p0: [.2, 1.5, 3.6], p1: [.1, 1.4, 3.2], l0: [0, 1.05, -1.2], l1: [0, 1.05, -1.2], fov: 48 },
  { t0: 7.1, p0: [-.3, 1.25, 1.5], p1: [-.35, 1.22, 1.3], l0: [-.4, 1.15, -1.15], l1: [-.4, 1.15, -1.15], fov: 40 },
  { t0: 9.6, p0: [.1, 1.3, 2.4], p1: [.05, 1.3, 2.2], l0: [0, 1.1, -1.15], l1: [0, 1.1, -1.15], fov: 42 },
  { t0: SEG.B, p0: [X, 1.4, 6.6], p1: [X, 1.4, 6.2], l0: [X, 1.35, -.3], l1: [X, 1.35, -.3], fov: 38 },
  { t0: 15.0, p0: [X - .3, 2.3, 3.4], p1: [X - .3, 2.3, 3.1], l0: [X - .1, 2.2, -.3], l1: [X - .1, 2.25, -.3], fov: 40 },
  { t0: 17.7, p0: [X, 1.45, 5.4], p1: [X, 1.45, 5.0], l0: [X, 1.35, -.3], l1: [X, 1.35, -.3], fov: 38 },
  { t0: 21.1, p0: [X, 1.0, 3.6], p1: [X, 1.0, 3.3], l0: [X, .95, -.3], l1: [X, .95, -.3], fov: 38 },
  { t0: 23.3, p0: [X + .3, 1.8, 3.2], p1: [X + .3, 1.75, 2.9], l0: [X + .05, 1.7, -.3], l1: [X + .05, 1.68, -.3], fov: 40 },
  { t0: SEG.C, p0: [1.0, 1.4, 3.4], p1: [.95, 1.35, 3.1], l0: [.75, 1.05, -1.2], l1: [.75, 1.05, -1.2], fov: 50 },
  { t0: C.graph, p0: [X, 1.45, 6.0], p1: [X, 1.45, 5.8], l0: [X, 1.35, -.3], l1: [X, 1.35, -.3], fov: 38 },
  { t0: C.tip, p0: [X - .2, 1.7, 3.1], p1: [X - .2, 1.65, 2.8], l0: [X, 1.45, -.3], l1: [X, 1.45, -.3], fov: 40 },
  { t0: C.swap - .6, p0: [0, 1.3, 2.4], p1: [0, 1.28, 2.2], l0: [0, 1.1, -1.15], l1: [0, 1.1, -1.15], fov: 42 },
  { t0: SEG.E, p0: [.1, 1.3, 2.5], p1: [.05, 1.28, 2.25], l0: [0, 1.1, -1.15], l1: [0, 1.1, -1.15], fov: 42 },
  { t0: C.card, p0: [0, 1.25, 2.9], p1: [0, 1.22, 2.7], l0: [0, .95, -1.15], l1: [0, .95, -1.15], fov: 42 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1] ? SH[i + 1].t0 : FULL);
const V = (a, b, k) => v3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));

// ── overlays
const el = (cls, html, css = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; ov.appendChild(d); return d; };
const st = document.createElement('style'); st.textContent = `.ban{position:absolute;left:50%;top:200px;font:400 66px/1 "Lilita";color:#fff;background:#2C8C8A;border:9px solid #221B18;border-radius:60px;padding:22px 46px 18px;white-space:nowrap}
.tag{position:absolute;left:0;right:0;top:470px;text-align:center}.tag span{display:inline-block;font:400 56px/1 "Lilita";color:#221B18;background:#FFD23F;border:8px solid #221B18;border-radius:20px;padding:16px 30px 12px;transform:rotate(-3deg)}
.pt{position:absolute;font:400 52px/1 "Lilita";color:#fff;background:#221B18;border-radius:16px;padding:12px 18px 8px;white-space:nowrap;transform:translate(-50%,-50%)}
.tips{position:absolute;left:0;right:0;top:420px;display:flex;justify-content:center;gap:50px;align-items:flex-end}.tips b{display:flex;align-items:center;justify-content:center;border-radius:50%;background:#9FB3C2;border:9px solid #221B18;font:400 64px/1 "Lilita";color:#fff;-webkit-text-stroke:10px #221B18;paint-order:stroke fill}
.card{position:absolute;left:70px;right:70px;top:150px;background:#FFFDF6;border:10px solid #221B18;border-radius:34px;padding:30px 34px 26px;font:400 48px/1.3 "Lilita";color:#221B18;transform-origin:50% 0}
.card h1{margin:0 0 14px;font:400 76px/1 "Lilita";color:#2C8C8A;text-align:center}.card h1 small{display:block;font-size:50px;color:#6c6158;margin-top:6px}.card div{display:flex;gap:20px;align-items:center}.card i{font-style:normal;color:#2DB14F;font-size:62px;width:56px}`;
document.head.appendChild(st);
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); ov.insertBefore(svg, ov.firstChild);
const NS = 'http://www.w3.org/2000/svg';
const pathEl = (stroke, w) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p); return p; };
// a wave is drawn twice (dark outline, then colour) so it reads over anything
function wave(col) { const o = pathEl('#221B18', 22), c = pathEl(col, 10); return { set(d, op = 1) { o.setAttribute('d', d); c.setAttribute('d', d); o.style.opacity = c.style.opacity = op; }, hide() { o.setAttribute('d', ''); c.setAttribute('d', ''); } }; }
const RED = '#FF6B5B', BLUE = '#4FA8FF', GREEN = '#5BE07A', YEL = '#FFD23F';
const wNoise = wave(RED), wAnti = wave(BLUE), wSum = wave(GREEN), wNoise2 = wave(RED), wAnti2 = wave(BLUE), wSum2 = wave(GREEN), wVoice = wave(YEL);
// a wave along the segment a→b: amp(px), cycles over the length, phase; f(u) gives the shape of one cycle (sine by default)
const sine = u => Math.sin(u * Math.PI * 2);
const spiky = u => { const v = (u % 1 + 1) % 1; return v < .15 ? v / .15 : v < .3 ? 1 - 2 * (v - .15) / .15 : v < .45 ? -1 + (v - .3) / .15 : 0; };
function wavePath([x0, y0], [x1, y1], amp, cycles, ph, f = sine, grow = 1) {
  const n = 120, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; let d = '';
  for (let i = 0; i <= n * grow; i++) { const u = i / n, a = amp * f(u * cycles - ph); d += (i ? ' L' : 'M') + (x0 + dx * u + nx * a).toFixed(1) + ' ' + (y0 + dy * u + ny * a).toFixed(1); }
  return d;
}
const panel = document.createElementNS(NS, 'rect'); panel.setAttribute('rx', 40); panel.setAttribute('fill', 'rgba(255,253,246,.9)'); panel.setAttribute('stroke', '#221B18'); panel.setAttribute('stroke-width', 8); svg.insertBefore(panel, svg.firstChild);
const panelAt = (x, y, w, h) => { if (w) { panel.setAttribute('x', x); panel.setAttribute('y', y); panel.setAttribute('width', w); panel.setAttribute('height', h); panel.style.display = 'block'; } else panel.style.display = 'none'; };
const dots = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 26; c++) { const e = document.createElementNS(NS, 'circle'); e.setAttribute('r', 11); e.setAttribute('fill', '#4FA8FF'); e.setAttribute('stroke', '#221B18'); e.setAttribute('stroke-width', 5); svg.appendChild(e); dots.push({ e, r, c }); }
const hook = el('lb', 'THEY ADD SOUND<br><span style="color:#FFD23F">TO MAKE SILENCE?</span>', 'left:0;right:0;top:230px;font-size:96px;-webkit-text-stroke:16px #221B18');
const tease = el('tag', "<span>WAIT FOR MARLO'S MISTAKE</span>");
const banners = [[SEG.B, 'HOW IT WORKS'], [C.ring - .1, 'THE CATCH'], [SEG.E, 'THE TEST']].map(([t, s]) => [t, el('ban', s)]);
const L = {
  plugs: el('lb', 'JUST EARPLUGS? <span style="color:#FF6B5B">✗</span>', 'left:0;right:0;top:330px;font-size:84px'),
  fight: el('lb y', 'SOUND VS SOUND', 'left:0;right:0;top:330px;font-size:96px'),
  air: el('lb', 'SOUND = <span style="color:#FFD23F">AIR</span><br>PUSH · PULL · PUSH', 'left:0;right:0;top:250px;font-size:80px'),
  canalL: el('pt', 'EAR CANAL'), drumL: el('pt', 'EARDRUM'), ringL: el('pt', '🔔 RING RING', 'background:#D8453A'),
  micL: el('pt', 'OUTSIDE MIC'), chipL: el('pt', 'CHIP'), innerL: el('pt', 'INSIDE MIC'), tipL: el('pt', 'SOFT TIP'),
  opp: el('lb', '<span style="color:#FF6B5B">NOISE</span> + <span style="color:#4FA8FF">OPPOSITE</span>', 'left:0;right:0;top:250px;font-size:80px'),
  zero: el('lb', '= <span style="color:#5BE07A">SILENCE</span>', 'left:0;right:0;top:360px;font-size:96px'),
  fix: el('lb', 'CHECK · FIX · REPEAT', 'left:0;right:0;top:250px;font-size:76px'),
  ok: el('lb', 'STEADY RUMBLE <span style="color:#5BE07A">✓</span>', 'left:0;right:0;top:300px;font-size:68px'),
  bad: el('lb', 'QUICK & HIGH <span style="color:#FF6B5B">✗</span>', 'left:0;right:0;top:860px;font-size:68px'),
  seal: el('lb y', 'THE SEAL BLOCKS IT', 'left:0;right:0;top:250px;font-size:80px'),
  voice: el('lb', 'VOICES: TOO QUICK', 'left:0;right:0;top:330px;font-size:80px'),
};
const tips = el('', '<div class="tips"><b style="width:110px;height:110px">S</b><b style="width:150px;height:150px">M</b><b style="width:190px;height:190px;background:#5BE07A">L</b></div>', 'position:absolute;left:0;right:0;top:0');
const card = el('card', `<h1>HOW IT WORKS<small>NOISE CANCELLING</small></h1>${['A mic hears the noise.', 'A chip plays the opposite wave.', 'The two waves cancel out.', 'The tip blocks quick, high sounds.'].map((r, i) => `<div><i id="tk${i}">✓</i>${r}</div>`).join('')}`);
const ticks = [0, 1, 2, 3].map(i => card.querySelector('#tk' + i));
const pop = (d, t, a, b, tf = '') => { const on = t >= a && t < b; d.style.display = on ? 'block' : 'none'; if (on) { const k = eo(seg(t, a, a + .22)); d.style.transform = `${tf} scale(${.6 + .4 * k + .08 * Math.sin(seg(t, a, a + .35) * Math.PI)})`; d.style.opacity = 1 - seg(t, b - .15, b); } };
const proj = p => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const wp = o => { const p = v3(0, 0, 0); o.getWorldPosition(p); return p; };
function pin(d, t, a, b, obj, dx, dy) { pop(d, t, a, b, 'translate(-50%,-50%)'); if (t >= a && t < b) { const [x, y] = proj(wp(obj)); d.style.left = (x + dx) + 'px'; d.style.top = (y + dy) + 'px'; } }

const [lines, words] = await Promise.all([fetch('voice/lines_en.json').then(r => r.json()), fetch('voice/en/words.json').then(r => r.json())]);
const caps = makeCaptions(ov, VO, words, lines, { y: 1300, size: 96 });

// ── sound cues
const EV = [];
{
  const add = (type, t, o = {}) => EV.push({ type, t: +(+t).toFixed(3), ...o });
  const trainOn = [[0, SEG.B], [SEG.C, C.graph], [C.swap - .6, FULL]];
  for (const [a, b] of trainOn) add('train', a, { d: b - a });
  add('tap', C.tap); add('anc', C.tap + .2, { d: C.hookEnd - C.tap - .2 }); add('tap', C.plugs);
  add('tone', SEG.B + .2, { d: 2.6 }); add('tone', C.mic, { d: 2.6 }); add('anti', C.anti, { d: 3.2 }); add('null', C.cancel + .2); add('blip', C.inner + .3); add('blip', C.inner + 1.1); add('blip', C.inner + 1.9);
  add('ring', C.ring, { d: 2.0 }); add('ring', C.graph + 1.4, { d: 1.0 }); add('thock', C.tip + 1.0); add('squish', C.swap + .4); add('squish', C.swap + 1.4);
  add('tap', C.aim + .2); add('chatter', C.talk, { d: 3.0 });
  for (const t of [SEG.B, C.ring - .1, SEG.E]) add('banner', t);
  for (const t of [C.plugs + .2, C.fight + .2, SEG.B + 2.0, C.mic + .4, C.anti + .3, C.cancel, C.cancel + .6, C.inner + .2, C.graph + .1, C.graph + 1.2, C.tip + .3, C.swap - .3, C.talk + 1.2]) add('pop', t);
  C.ticks.forEach(t => add('tick', t)); add('sting', C.sting);
  add('musicStop', C.quiet, { d: C.hookEnd - C.quiet }); add('musicStop', C.cancel + .2, { d: 1.3 });
  EV.sort((a, b) => a.t - b.t);
}
window.EV = EV; window.DUR = FULL; window.TEXTS = lines;

function render(t) {
  const sg = segOf(t), stu = studioT(t);
  if (stu) { S.sky('#E3F2EF', '#E3F2EF', '#E3F2EF'); scene.fog.color.set('#E3F2EF'); S.sun.intensity = 1.5; S.hemi.intensity = 1.3; }
  else { S.sky('#121820', '#121820', '#121820'); scene.fog.color.set('#121820'); S.sun.intensity = 1.1; S.hemi.intensity = 1.35; }
  scene.fog.near = 30; scene.fog.far = 160; S.sun.color.set('#FFF6E8'); S.hemi.color.set('#FFFFFF');
  tLights.forEach((l, i) => { l.position.x = 15 - (((t * 14 + i * 3.7) % 30) + 30) % 30; });
  const rumble = !stu ? .006 * Math.sin(t * 31) + .004 * Math.sin(t * 17) : 0;
  const ringing = (t >= C.ring && t < C.ring + 2.0) || (t >= C.graph + 1.4 && t < C.graph + 2.4);
  phoneScr.material.color.set(ringing && Math.sin(t * 20) > -.3 ? '#9FE7FF' : '#223');
  phone.rotation.z = ringing ? .08 * Math.sin(t * 60) : 0;
  tip.scale.set(t >= C.swap + .5 || t >= SEG.E ? 1.12 : 1, .7, 1.6);
  tip.material.color.set(t >= C.tip && t < C.swap - .6 ? (Math.sin(t * 6) > 0 ? '#6FD6C0' : '#9FB3C2') : '#9FB3C2');
  micOut.material.color.set(t >= C.mic && t < C.anti + 1 && Math.sin(t * 8) > 0 ? '#FF6B5B' : '#1D1D22');
  micIn.material.color.set(t >= C.inner && t < SEG.C && Math.sin(t * 8) > 0 ? '#5BE07A' : '#1D1D22');
  chip.material = toon(t >= C.anti && t < SEG.C && Math.sin(t * 10) > 0 ? '#7CF09A' : '#2DB14F');

  animate(M, mTrack, t); animate(La, lTrack, t);
  M.root.position.y += rumble; La.root.position.y += rumble * .8;

  const s = SH.findLast(x => t >= x.t0), u = clamp((t - s.t0) / (s.t1 - s.t0)), ek = ss(u);
  const P = V(s.p0, s.p1, ek), Lk = V(s.l0, s.l1, ek);
  P.y += rumble * .6;
  camera.fov = s.fov || 32; camera.position.copy(P); camera.lookAt(Lk); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.focusShadow(Lk.x, Lk.z);
  scene.updateMatrixWorld(true);

  // waves
  [wNoise, wAnti, wSum, wNoise2, wAnti2, wSum2, wVoice].forEach(w => w.hide());
  if (sg === 'B' && t < C.mic) panelAt(10, 500, W - 20, 420); else if (t >= C.graph && t < C.tip) panelAt(40, 420, W - 80, 820); else panelAt();
  const ph = t * 1.6;
  if (t < C.hookEnd) {                                     // hook: noise pours into Marlo's ear, then flattens
    const ear = proj(wp(M.head).add(v3(-.3, 0, 0))), k = 1 - ss(seg(t, C.quiet - .5, C.quiet + .4));
    wNoise.set(wavePath([-40, ear[1] - 260], [ear[0] - 30, ear[1]], 60 * k + 2, 5, ph * 2, spiky), 1);
    if (t > C.tap + .2) wAnti.set(wavePath([ear[0] - 30, ear[1]], [ear[0] - 230, ear[1] - 200], 50 * k, 3, -ph * 2), seg(t, C.tap + .2, C.tap + .6) * k);
  } else if (t >= C.hookEnd && t < C.plugs && sg === 'A') {
    const ear = proj(wp(M.head).add(v3(-.3, 0, 0)));
    wNoise.set(wavePath([-40, ear[1] - 160], [ear[0] - 40, ear[1]], 46, 4, ph * 2, spiky), 1);
  }
  if (sg === 'B') {
    const top = [W / 2 - 120, 0], mic = proj(wp(micOut)), spk = proj(v3(X, 1.6, -.3)), dr = proj(v3(X, .3, -.3));
    if (t < C.mic) {                                       // b1: air dots squeezing and spreading, with the pressure curve
      dots.forEach(({ e, r, c }) => { const x0 = 40 + c * 40, p = Math.sin(x0 / 140 - t * 4); e.setAttribute('cx', x0 + 18 * p); e.setAttribute('cy', 560 + r * 40); e.style.display = 'block'; });
      wNoise.set(wavePath([20, 820], [W - 20, 820], 60, 7.7, t * 4 / (Math.PI * 2) * 1, sine, seg(t, SEG.B + .3, SEG.B + 1.2)), 1);
    } else dots.forEach(d => d.e.style.display = 'none');
    if (t >= C.mic) wNoise.set(wavePath(top, mic, 34, 4, ph * 3), 1);
    if (t >= C.anti) {
      const k = seg(t, C.anti, C.anti + .8), fade = 1 - .75 * ss(seg(t, C.cancel, C.cancel + .6));
      wNoise2.set(wavePath([spk[0] - 16, spk[1]], [dr[0] - 16, dr[1]], 30, 3, ph * 3), fade);
      wAnti2.set(wavePath([spk[0] + 16, spk[1]], [dr[0] + 16, dr[1]], 30, 3, ph * 3 + .5, sine, k), fade);
    }
    if (t >= C.cancel) wSum2.set(wavePath(spk, dr, 30 * (1 - ss(seg(t, C.cancel, C.cancel + .7))) + 1.5 * Math.sin(t * 9) * seg(t, C.inner, C.inner + .5), 3, ph * 3), 1);
  } else dots.forEach(d => d.e.style.display = 'none');
  if (t >= C.graph && t < C.tip) {                          // c2: slow rumble cancels; quick high sound slips through
    wNoise.set(wavePath([90, 520], [W - 90, 520], 50, 2, ph), 1); wAnti.set(wavePath([90, 520], [W - 90, 520], 50, 2, ph + .5), .9);
    wSum.set(wavePath([90, 700], [W - 90, 700], 2, 2, ph), 1);
    wNoise2.set(wavePath([90, 1000], [W - 90, 1000], 55, 9, ph * 5, spiky), 1); wAnti2.set(wavePath([90, 1000], [W - 90, 1000], 55, 9, ph * 5 + .5 - .22, spiky), .8);
    wSum2.set(wavePath([90, 1150], [W - 90, 1150], 45, 9, ph * 5, spiky), 1);
  }
  if (t >= C.tip && t < C.swap - .6) {                      // c3: a quick sound bounces off the sealed tip
    const tp = proj(v3(X - .4, 1.62, -.3)), top = [tp[0] - 260, 0], k = ((t - C.tip) * .7) % 1;
    wNoise.set(wavePath(top, tp, 40, 8, ph * 5, spiky), 1);
    wNoise2.set(wavePath(tp, [tp[0] - 280, tp[1] + 120], 40 * (1 - k), 4, ph * 5, spiky), .7);
  }
  if (t >= C.talk && t < C.card) {                          // e2: Laura's voice goes straight past the earbuds
    const mouth = proj(wp(La.head).add(v3(0, -.12, .25))), ear = proj(wp(M.head).add(v3(.3, 0, 0)));
    wVoice.set(wavePath(mouth, ear, 22, 6, ph * 6, spiky, seg(t, C.talk, C.talk + .5)), 1);
  }

  // overlays
  pop(hook, t, 0, C.hookEnd); pop(tease, t, .9, C.hookEnd);
  for (const [b0, d] of banners) pop(d, t, b0, b0 + 1.8, 'translateX(-50%)');
  pop(L.plugs, t, C.plugs + .2, C.fight); pop(L.fight, t, C.fight + .2, SEG.B);
  pop(L.air, t, SEG.B + 2.0, C.mic);
  pin(L.micL, t, C.mic + .4, C.anti + .5, micOut, -200, -60); pin(L.canalL, t, C.anti + .9, C.cancel, canalPt, -250, 0); pin(L.drumL, t, C.anti + 1.3, C.cancel, drum, 0, 80); pin(L.ringL, t, C.ring + .1, C.graph, phone, -40, -110); pin(L.chipL, t, C.anti + .3, C.cancel, chip, 220, -40);
  pin(L.innerL, t, C.inner + .2, SEG.C, micIn, 230, 30);
  pop(L.opp, t, C.anti + .6, C.cancel); pop(L.zero, t, C.cancel + .6, C.inner); pop(L.fix, t, C.inner + .6, SEG.C);
  pop(L.ok, t, C.graph + .1, C.tip); pop(L.bad, t, C.graph + 1.2, C.tip);
  pin(L.tipL, t, C.tip + .3, C.swap - .6, tip, 260, 10); pop(L.seal, t, C.tip + .9, C.swap - .6);
  pop(tips, t, C.swap - .3, SEG.E); pop(L.voice, t, C.talk + 1.2, C.card);
  pop(card, t, C.card, FULL + 1);
  ticks.forEach((k, i) => { const on = t >= C.ticks[i]; k.style.opacity = on ? 1 : .15; k.style.transform = on ? `scale(${1 + .5 * Math.exp(-(t - C.ticks[i]) * 8)})` : ''; });
  if (Q.get('q') !== 'nosubs') caps.update(t); else caps.update(-1);
  S.render();
}
window.render = render;
await document.fonts.ready;
render(0);
window.READY = true;
