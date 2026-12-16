// How a drone stays in the air: Isometric Infographic style, vertical 1080×1920.
import { Iso, PAL, tri, pin, inset, ring, haloText, FONT, clamp, lerp, seg, ss, eo, eio, back, TAU, C30 } from './engine.js';
import { DUR, SECS, secAt, VO, T } from './story.js';

const W = innerWidth, H = innerHeight;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const g = cv.getContext('2d');
const iso = new Iso(g, W, H);
const QS = new URLSearchParams(location.search);
let CAP = {};

// —— colours: one hue per role ——
const C = {
  frame: tri('#4A4F5A'), motor: tri('#4C86B8'), esc: PAL.mustard, cw: tri('#E2674F'), ccw: tri('#2FA59A'),
  brain: tri('#5E9A4E'), chip: tri('#2E2522'), gps: tri('#F4EFE6'), air: '#7FB7E0', sat: tri('#9AA7B5'),
};
const ROLE = [['FRAME', C.frame], ['MOTOR', C.motor], ['ESC', C.esc], ['PROPS', C.cw], ['BRAIN', C.brain], ['GYRO', C.chip], ['GPS', C.gps]];

// —— helpers ——
const land = (t, k) => back(seg(t, T.land[k], T.land[k] + .45), 1.6);      // 0 → 1 with overshoot (squash on landing)
const hold = (t, a, b, f = .3) => Math.min(ss(seg(t, a, a + f)), 1 - ss(seg(t, b - f, b)));
const pulse = (t, at, span = .5) => (t >= at && t - at < span * 4) ? Math.exp(-(t - at) / span) : 0;
const TIPS = [[6, 0], [0, 6], [-6, 0], [0, -6]];      // motor positions in the drone's rotated frame
const PROPDIR = [1, -1, 1, -1];                     // +1 clockwise (coral), −1 counter (teal)

// drone pose in the world: position, yaw, pitch/roll as z-shear (dz per unit of world x / y)
function pose(t) {
  let x = 0, y = 0, z = 9 + .25 * Math.sin(t * 2.1), yaw = 0, px = 0, py = 0;
  const w = seg(t, ...T.wrong); if (w > 0 && w < 1) yaw = -TAU * 2 * eio(w);   // two whole turns: ends where it began
  const f = hold(t, ...T.forward, .7); px = -.07 * f; x += 5 * ss(seg(t, T.forward[0] + .3, T.forward[1])) * (1 - ss(seg(t, T.forward[1], 37)));
  const gu = seg(t, T.gust[0], T.gust[1]), fx = ss(seg(t, T.fix, T.fix + .9));
  if (t > T.gust[0] && t < T.fix + 1) { py = .09 * Math.sin(Math.PI * Math.min(1, gu * 1.2)) * (1 - fx) + .03 * Math.sin(t * 13) * (1 - fx) * (t < T.fix ? 1 : 0); y += 3.5 * ss(gu) * (1 - fx); }
  return { x, y, z, yaw, px, py };
}

// exploded offsets (z) per part, relative to the assembled drone
const EXPL = { esc: -5.5, frame: 0, motor: 3.2, prop: 6.2, brain: 9.2, gps: 12.4 };
function off(t, part, key) {
  const burst = eo(seg(t, ...T.burst));
  if (t < T.burst[0]) return 0;
  const L = land(t, key || part);
  return EXPL[part] * burst * (1 - L);
}

function drawDrone(t, P, st = {}) {
  const yawR = P.yaw + Math.PI / 4, c = Math.cos(yawR), s = Math.sin(yawR);
  const tilt = (lx, ly) => (lx * c - ly * s) * P.px + (lx * s + ly * c) * P.py;
  iso.push(P.x, P.y, P.z, yawR);
  const K = st.keep || null, isK = k => (iso.keep = K === k);
  // ESC (under)
  isK('esc'); { const o = off(t, 'esc'); iso.box(-1.1, -1.1, -1.3 + o + tilt(0, 0), 2.2, 2.2, .6, C.esc); }
  // frame
  isK('frame'); { const o = off(t, 'frame');
    iso.box(-1.7, -1.7, -.55 + o + tilt(0, 0), 3.4, 3.4, .55, C.frame);
    for (const [ax, ay] of TIPS) {   // arms as short segments so the tilt follows them
      for (let k = 0; k < 3; k++) { const u0 = 1.7 + k * 1.45, cx = Math.sign(ax) * (u0 + .72), cy = Math.sign(ay) * (u0 + .72);
        if (ax) iso.box(Math.sign(ax) > 0 ? u0 : -u0 - 1.45, -.38, -.45 + o + tilt(cx, 0), 1.45, .76, .38, C.frame);
        else iso.box(-.38, Math.sign(ay) > 0 ? u0 : -u0 - 1.45, -.45 + o + tilt(0, cy), .76, 1.45, .38, C.frame); }
    }
  }
  // motors
  isK('motor'); TIPS.forEach(([x, y], i) => { const o = off(t, 'motor', 'motor' + i); iso.cyl(x, y, -.1 + o + tilt(x, y), .8, 1.0, C.motor, { n: 18 }); });
  // props
  isK('props'); TIPS.forEach(([x, y], i) => {
    const o = off(t, 'prop', 'prop' + i), dir = st.allCW ? 1 : PROPDIR[i], z = 1.0 + o + tilt(x, y);
    const sp = t * (st.spin ?? 2.4) * TAU * dir + i;
    iso.cyl(x, y, z - .1, .28, .3, C.frame, { n: 10 });
    iso.push(x, y, z + .18, sp); iso.box(-2.7, -.24, 0, 5.4, .48, .1, dir > 0 ? C.cw : C.ccw); iso.pop();
  });
  // flight controller + gyro chip
  isK('brain'); { const o = off(t, 'brain'); iso.box(-1.25, -1.25, .02 + o + tilt(0, 0), 2.5, 2.5, .28, C.brain);
    iso.keep = K === 'brain' || K === 'gyro'; iso.box(-.42, -.42, .3 + o + tilt(0, 0), .84, .84, .2, C.chip); }
  // GPS
  isK('gps'); { const o = off(t, 'gps') + (t < T.land.gps ? 0 : 0);
    if (t >= T.burst[0] || true) { iso.cyl(.0, .0, .5 + o + tilt(0, 0), .13, 1.7, C.frame, { n: 8 }); iso.cyl(0, 0, 2.2 + o + tilt(0, 0), .75, .38, C.gps, { n: 20 }); } }
  iso.keep = false;
  iso.pop();
}

// screen position of a drone-local point (for pins, arrows, insets)
function scr(P, lx, ly, lz) {
  const yawR = P.yaw + Math.PI / 4, c = Math.cos(yawR), s = Math.sin(yawR);
  const wx = lx * c - ly * s, wy = lx * s + ly * c;
  return iso.P(P.x + wx, P.y + wy, P.z + lz + wx * P.px + wy * P.py);
}

function board() {
  iso.box(-9, -9, -3.4, 18, 18, 2.8, PAL.soil);
  iso.box(-9, -9, -.6, 18, 18, .6, PAL.green);
}

// camera keys per section: [cz, k]; centre follows the drone in x/y
const CAM = { hook: [12, 44], frame: [9, 56], motor: [10.5, 52], esc: [8, 60], props: [11, 50], brain: [10, 46], gyro: [10, 48], gps: [15, 34], end: [7, 24] };
function camera(t, P) {
  const [t0, , name] = secAt(t), i = SECS.findIndex(s => s[2] === name), prev = i > 0 ? CAM[SECS[i - 1][2]] : CAM[name];
  const u = eio(seg(t, t0, t0 + 1.0)), cur = CAM[name];
  const k = Math.exp(lerp(Math.log(prev[1]), Math.log(cur[1]), u)), cz = lerp(prev[0], cur[0], u);
  iso.cam = { x: P.x * .8, y: P.y * .8, z: cz, k };
}

// —— background: pale ground + iso dot lattice + board shadow ——
function ground() {
  g.fillStyle = PAL.bg; g.fillRect(0, 0, W, H);
  const k = iso.cam.k; g.fillStyle = 'rgba(46,37,34,.10)';
  const step = 3; for (let a = -40; a <= 40; a += step) for (let b = -40; b <= 40; b += step) { const [x, y] = iso.P(a, b, -12); if (x > -5 && x < W + 5 && y > -5 && y < H + 5) { g.beginPath(); g.arc(x, y, Math.max(1, k * .035), 0, TAU); g.fill(); } }
  const [sx, sy] = iso.P(0, 0, -8); g.save(); g.filter = `blur(${Math.round(k * .9)}px)`; g.fillStyle = 'rgba(46,37,34,.22)';
  g.beginPath(); g.ellipse(sx, sy, 18 * C30 * k, 9 * k, 0, 0, TAU); g.fill(); g.restore();
}

function arrow(x0, y0, x1, y1, col, lw = 4, head = 14) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1 + Math.cos(a) * head * .4, y1 + Math.sin(a) * head * .4);
  g.lineTo(x1 - Math.cos(a - .5) * head, y1 - Math.sin(a - .5) * head); g.lineTo(x1 - Math.cos(a + .5) * head, y1 - Math.sin(a + .5) * head); g.closePath(); g.fill(); g.restore();
}
function spinArrow(cx, cy, r, dir, col, t) {   // an iso-flattened circular arrow around a prop
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 4; g.lineCap = 'round';
  const a0 = t * 3 * dir, a1 = a0 + dir * 4.2; g.beginPath();
  for (let i = 0; i <= 30; i++) { const a = lerp(a0, a1, i / 30); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const ax = cx + Math.cos(a1) * r, ay = cy + Math.sin(a1) * r * .5, tx = -Math.sin(a1) * dir, ty = Math.cos(a1) * .5 * dir, L = Math.hypot(tx, ty);
  arrow(ax - tx / L * 2, ay - ty / L * 2, ax + tx / L * 6, ay + ty / L * 6, col, 4, 16); g.restore();
}
function airDown(P, t, a, n = 4) {   // pale-blue air arrows below the props
  if (a <= 0) return; g.save(); g.globalAlpha = a;
  TIPS.forEach(([x, y], i) => { for (let j = 0; j < n; j++) { const ph = ((t * .9 + j / n + i * .13) % 1); const [sx, sy] = scr(P, x, y, -1 - ph * 6); arrow(sx, sy - 30, sx, sy + 10, C.air, 5, 16); } });
  g.restore();
}
function wind(t, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = '#8FB4CC'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = H * (.28 + i * .05), ph = ((t * .7 + i * .37) % 1), x = lerp(-300, W + 300, ph);
    g.beginPath(); for (let k = 0; k <= 20; k++) { const xx = x - 260 + k * 13, yy = y + Math.sin(k * .5 + t * 4 + i) * 10; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
  g.restore();
}

// —— caption: a map label card ——
function wrap(text, maxw) { const words = text.split(' '), out = []; let cur = ''; for (const w of words) { const t2 = (cur + ' ' + w).trim(); if (g.measureText(t2).width <= maxw) cur = t2; else { out.push(cur); cur = w; } } out.push(cur); return out; }
function caption(t) {
  const i = VO.findIndex((v, j) => t >= (j ? Math.max(SECS[j][0], v.t - .1) : 0) && t < SECS[j][1]); if (i < 0) return;
  const text = CAP[VO[i].id]; if (!text) return;
  const t0 = i ? Math.max(SECS[i][0], VO[i].t - .1) : 0, a = seg(t, t0, t0 + .35);
  g.save(); g.font = `500 46px ${FONT}`; const lines = wrap(text, 860), lh = 58, h = lines.length * lh + 44, y0 = 1480 - h / 2, x0 = 70, w = W - 140;
  const bw = eo(seg(a, 0, .5));
  g.fillStyle = 'rgba(46,37,34,.14)'; rr(x0 + 6, y0 + 9, w, h, 14); g.fill();
  g.fillStyle = PAL.paper; rr(x0, y0, w, h, 14); g.fill();
  g.strokeStyle = PAL.ink; g.lineWidth = 3; g.save(); g.beginPath(); g.rect(x0 - 10, y0 - 10, (w + 20) * bw, h + 20); g.clip(); rr(x0, y0, w, h, 14); g.stroke(); g.restore();
  // legend chip: a tiny iso cube
  const cx = x0 + 30, cy = y0, s = 12; const f = (pts, c) => { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(cx + p[0] * s, cy + p[1] * s) : g.moveTo(cx + p[0] * s, cy + p[1] * s)); g.closePath(); g.fillStyle = c; g.fill(); };
  const sec = secAt(t)[2], col = { hook: C.motor, frame: C.frame, motor: C.motor, esc: C.esc, props: C.cw, brain: C.brain, gyro: C.chip, gps: C.motor, end: C.brain }[sec];
  f([[0, -1], [C30, -.5], [0, 0], [-C30, -.5]], col[0]); f([[-C30, -.5], [0, 0], [0, 1], [-C30, .5]], col[1]); f([[0, 0], [C30, -.5], [C30, .5], [0, 1]], col[2]);
  g.save(); g.beginPath(); g.rect(x0, y0, w * ss(seg(a, .2, 1)), h); g.clip();
  g.fillStyle = PAL.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, k) => g.fillText(ln, W / 2, y0 + 22 + lh * (k + .5) + 2)); g.restore();
  g.restore();
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// —— the frame ——
let texts = [];
function render(t) {
  texts = [];
  const [s0, s1, name] = secAt(t), P = pose(t);
  camera(t, P);
  ground();
  iso.desat = 0;
  const keepOf = { frame: 'frame', motor: 'motor', esc: 'esc', props: 'props', brain: 'brain', gyro: 'gyro', gps: 'gps' }[name];
  if (keepOf) iso.desat = .62 * hold(t, s0 + .2, s1 - .2, .5) * (name === 'gyro' ? 1 : (t < (T.land[keepOf] ?? T.land[keepOf + '0'] ?? s0) ? .4 : 1));
  board();
  // drone shadow on the board
  { const sh = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; sh.push([P.x + Math.cos(a) * 6.5, P.y + Math.sin(a) * 6.5]); } iso.flat(sh, 0.02, '#4F7A3C'); }
  drawDrone(t, P, { keep: keepOf, allCW: t >= T.wrong[0] && t < T.wrong[1], spin: name === 'hook' ? 3 : 2.4 });
  // satellites
  if (name === 'gps') {
    const SAT = [[-8, -14, 24], [-9, 3, 25], [2, -11, 26]];
    SAT.forEach(([x, y, z], i) => { const a = land2(t, T.sats[i]); if (a <= 0) return; const zz = z + (1 - a) * 6;
      iso.box(x - .8, y - .8, zz, 1.6, 1.6, 1.2, C.sat); iso.box(x - 3.6, y - .3, zz + .5, 2.6, .6, .1, C.motor); iso.box(x + 1, y - .3, zz + .5, 2.6, .6, .1, C.motor); });
  }
  iso.flush();

  // —— infographic layer ——
  const g2 = g;
  if (name === 'hook' || name === 'frame') airDown(P, t, (name === 'hook' ? (1 - ss(seg(t, 2.6, 3.0))) : ss(seg(t, 7.2, 7.8))) , 4);
  if (name === 'hook') {   // cut line around the drone before it bursts
    const a = seg(t, 2.2, 2.95); if (a > 0 && t < 3.2) { const [cx, cy] = scr(P, 0, 0, .5); g2.save(); g2.setLineDash([10, 7]); g2.strokeStyle = PAL.ink; g2.lineWidth = 2.5; g2.beginPath(); g2.ellipse(cx, cy, 8 * iso.cam.k * 1.05, 4.4 * iso.cam.k, 0, -Math.PI / 2, -Math.PI / 2 + TAU * a); g2.stroke(); g2.restore(); }
  }
  const pinAt = (lx, ly, lz, title, num, a0, dir = 1, up = 170, len = 70) => { const a = seg(t, a0, a0 + 1.1) * (1 - ss(seg(t, s1 - .3, s1))); if (a <= 0) return;
    const [sx, sy] = scr(P, lx, ly, lz); const [X, Y] = iso.unP(sx, sy, 0); pin(iso, X, Y, 0, { title, num, a, dir, up, len, ts: 40, ns: 72 });
    texts.push({ id: 'pin-' + title, text: num + ' ' + title, x0: sx + (dir > 0 ? 0 : -360), y0: sy - up - 60, x1: sx + (dir > 0 ? 360 : 0), y1: sy - up + 70 }); };
  if (name === 'frame') pinAt(3.2, 0, 0, 'FRAME', '1', 6.4, 1, 240);
  if (name === 'motor') { pinAt(6, 0, 1, 'MOTOR', '2', 11.6, 1, 260);
    const [ax, ay] = scr(P, -6, 0, .5), a = seg(t, T.inset3[0], T.inset3[0] + 1) * (1 - ss(seg(t, T.inset3[1] - .3, T.inset3[1])));
    inset(iso, ax, ay, 330, 470, 210, a, (gg, cx, cy, R) => {   // cutaway: coils stay still, the magnet ring turns
      gg.fillStyle = '#E8DCC6'; gg.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      const rot = t * 2.2;
      for (let k = 0; k < 12; k++) { const a0 = rot + k / 12 * TAU, a1 = a0 + TAU / 12; gg.beginPath(); gg.arc(cx, cy, 170, a0, a1); gg.arc(cx, cy, 140, a1, a0, true); gg.closePath(); gg.fillStyle = k % 2 ? '#B3352B' : '#3C7FB1'; gg.fill(); }
      gg.beginPath(); gg.arc(cx, cy, 128, 0, TAU); gg.fillStyle = '#E8DCC6'; gg.fill();
      for (let k = 0; k < 9; k++) { gg.save(); gg.translate(cx, cy); gg.rotate(k / 9 * TAU); gg.fillStyle = '#B87333'; gg.fillRect(40, -16, 82, 32); gg.fillStyle = C.frame[2]; gg.fillRect(36, -8, 92, 16); gg.restore(); }
      gg.beginPath(); gg.arc(cx, cy, 40, 0, TAU); gg.fillStyle = C.frame[1]; gg.fill();
      haloText(gg, 'COIL', cx, cy + 8, { font: `600 26px ${FONT}`, align: 'center', track: 3 });
      haloText(gg, 'MAGNET', cx, cy - 178, { font: `600 26px ${FONT}`, align: 'center', track: 3 });
    });
    if (a > .5) texts.push({ id: 'inset3', text: 'COIL MAGNET', x0: 130, y0: 270, x1: 530, y1: 670, pass: true });
  }
  if (name === 'esc') { pinAt(0, 0, -1.3, 'ESC', '3', 17.8, -1, -170);
    const wa = seg(t, 17.9, 18.4) * (1 - ss(seg(t, 22.1, 22.5)));
    if (wa > 0) TIPS.forEach(([x, y], i) => {   // wires ESC → each motor; one lit at a time
      const A = scr(P, 0, 0, -1.0), M = scr(P, x * .5, y * .5, -1.0), B = scr(P, x, y, 0);
      const act = t >= T.pulses[0] && t < T.pulses[1] && Math.floor((t - T.pulses[0]) / .3) % 4 === i;
      g2.save(); g2.globalAlpha = wa; g2.strokeStyle = act ? C.esc[2] : PAL.ink; g2.lineWidth = act ? 7 : 2.5; g2.lineCap = 'round';
      g2.beginPath(); g2.moveTo(A[0], A[1]); g2.lineTo(M[0], M[1]); g2.lineTo(B[0], B[1]); g2.stroke();
      if (act) { const u = ((t - T.pulses[0]) % .3) / .3, q = u < .5 ? [lerp(A[0], M[0], u * 2), lerp(A[1], M[1], u * 2)] : [lerp(M[0], B[0], u * 2 - 1), lerp(M[1], B[1], u * 2 - 1)];
        g2.beginPath(); g2.arc(q[0], q[1], 13, 0, TAU); g2.fillStyle = C.esc[0]; g2.fill(); g2.lineWidth = 2.5; g2.strokeStyle = PAL.ink; g2.stroke(); }
      g2.restore(); });
  }
  if (name === 'props') { pinAt(0, -6, 1.3, 'PROPS', '4', 23.4, -1, 300);
    TIPS.forEach(([x, y], i) => { const [sx, sy] = scr(P, x, y, 1.3); const a = seg(t, T.land['prop' + i] + .3, T.land['prop' + i] + .6) * (1 - ss(seg(t, 28.6, 29)));
      if (a > 0) { g2.save(); g2.globalAlpha = a; const cw = t >= T.wrong[0] && t < T.wrong[1] ? 1 : PROPDIR[i]; spinArrow(sx, sy, 3.2 * iso.cam.k * C30, cw, cw > 0 ? C.cw[1] : C.ccw[1], t); g2.restore(); } });
    const w = hold(t, T.wrong[0] + .2, T.wrong[1], .3); if (w > 0) { const [cx, cy] = scr(P, 0, 0, -1.5); g2.save(); g2.globalAlpha = w; spinArrow(cx, cy, 9.5 * iso.cam.k * C30, -1, '#B3352B', t * 2);
      haloText(g2, 'ULTA GHOOMTA HAI', W / 2, cy + 6.8 * iso.cam.k, { font: `600 34px ${FONT}`, align: 'center', track: 4, color: '#B3352B' }); g2.restore();
      texts.push({ id: 'wrong', text: 'ULTA GHOOMTA HAI', x0: 200, y0: cy + 6.8 * iso.cam.k - 40, x1: W - 200, y1: cy + 6.8 * iso.cam.k + 10, pass: true }); }
    const ok = seg(t, T.wrong[1] + .2, T.wrong[1] + .6) * (1 - ss(seg(t, 28.7, 29))); if (ok > 0) { const [cx, cy] = scr(P, 0, 0, 4); g2.save(); g2.globalAlpha = ok; g2.strokeStyle = C.brain[1]; g2.lineWidth = 10; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(cx - 40, cy); g2.lineTo(cx - 10, cy + 30); g2.lineTo(cx + 50, cy - 40); g2.stroke(); g2.restore(); }
  }
  if (name === 'brain') { pinAt(0, 0, .5, 'BRAIN', '5', 30.0, 1, 330, 60);
    const f = hold(t, T.forward[0], T.forward[1], .5); if (f > 0) {   // back motors push harder
      TIPS.forEach(([x, y], i) => { const yawR = Math.PI / 4, wx = x * Math.cos(yawR) - y * Math.sin(yawR); const back_ = wx < -.5; const L = (back_ ? 3.4 : 1.3) * f;
        const [sx, sy] = scr(P, x, y, -.2), [ex, ey] = scr(P, x, y, -.2 - L * 2); g2.save(); g2.globalAlpha = f; arrow(sx, sy, ex, ey, back_ ? C.cw[1] : C.air, back_ ? 7 : 4, back_ ? 22 : 14); g2.restore(); });
      const [cx, cy] = scr(P, 0, 0, 3.5); g2.save(); g2.globalAlpha = f; arrow(cx + 20, cy - 20, cx + 150, cy + 60, PAL.ink, 4, 18); haloText(g2, 'AAGE', cx + 165, cy + 80, { font: `600 34px ${FONT}`, track: 4 }); g2.restore();
      texts.push({ id: 'aage', text: 'AAGE', x0: cx + 160, y0: cy + 40, x1: cx + 300, y1: cy + 90, pass: true });
    }
  }
  if (name === 'gyro') {
    wind(t, hold(t, T.gust[0] - .2, T.fix + .2, .4));
    const [ax, ay] = scr(P, 0, 0, .6);
    inset(iso, ax, ay, W / 2, 470, 210, hold(t, ...T.inset7, .4) > 0 ? seg(t, T.inset7[0], T.inset7[0] + 1) * (1 - ss(seg(t, T.inset7[1] - .3, T.inset7[1]))) : 0, (gg, cx, cy, R) => {
      gg.fillStyle = '#E8DCC6'; gg.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      const wob = Math.sin(t * 40) * 6 * (t < T.fix + .6 ? 1 : .3);
      gg.fillStyle = C.brain[2]; gg.fillRect(cx - 150, cy - 110, 300, 220);   // chip die
      gg.fillStyle = C.chip[1]; for (let k = 0; k < 7; k++) { gg.fillRect(cx - 130 + k * 40, cy - 90, 14, 60); gg.fillRect(cx - 110 + k * 40, cy + 30, 14, 60); }   // fixed combs
      gg.fillStyle = C.gps[1]; gg.fillRect(cx - 140 + wob, cy - 26, 280, 52);   // vibrating proof mass
      for (let k = 0; k < 7; k++) { gg.fillRect(cx - 112 + k * 40 + wob, cy - 70, 12, 46); gg.fillRect(cx - 132 + k * 40 + wob, cy + 24, 12, 46); }
      const n = Math.floor(seg(t, T.inset7[0] + .5, T.inset7[0] + 2.5) * 1000) * 4 + (t > T.inset7[0] + 2.5 ? 0 : 0);
      haloText(gg, (n >= 4000 ? '1000s' : n.toLocaleString('en-US')) + ' / SEC', cx, cy + R - 40, { font: `600 38px ${FONT}`, align: 'center', track: 3 });
    });
    if (t > T.inset7[0] + .4 && t < T.inset7[1]) texts.push({ id: 'gyro-inset', text: '1000s / SEC', x0: W / 2 - 200, y0: 470 + 120, x1: W / 2 + 200, y1: 470 + 200, pass: true });
    pinAt(0, 0, .5, 'GYRO', '6', 40.0, -1, 300, 60);
    const fx = pulse(t, T.fix, .25); if (fx > 0) { const [cx, cy] = scr(P, 0, 0, 0); ring(g2, cx, cy, 9 * iso.cam.k * C30, fx, t); }
  }
  if (name === 'gps') {
    const SAT = [[-8, -14, 24], [-9, 3, 25], [2, -11, 26]], [gx, gy] = scr(P, 0, 0, 2.6);
    SAT.forEach(([x, y, z], i) => { const a = seg(t, T.sats[i] + .3, T.sats[i] + .9); if (a <= 0) return; const [sx, sy] = iso.P(x, y, z + .6);
      g2.save(); g2.strokeStyle = PAL.ink; g2.lineWidth = 2.5; g2.setLineDash([10, 8]); g2.lineDashOffset = -t * 40; g2.beginPath(); g2.moveTo(sx, sy); g2.lineTo(lerp(sx, gx, a), lerp(sy, gy, a)); g2.stroke(); g2.restore(); });
    const [cx, cy] = iso.P(P.x, P.y, 0); ring(g2, cx, cy, 8 * iso.cam.k * C30, seg(t, 45.8, 46.6), t, 'YAHAN', { ts: 30, ang: -.5 });
    texts.push({ id: 'yahan', text: 'YAHAN', x0: cx, y0: cy - 200, x1: cx + 400, y1: cy, pass: true });
    pinAt(0, 0, 2.6, 'GPS', '7', 43.9, 1, 240, 60);
  }
  if (name === 'end') {   // the legend
    haloText(g2, '7 HISSE · 1 KAAM', W / 2, 250, { font: `600 64px ${FONT}`, align: 'center', track: 8 });
    texts.push({ id: 'end-title', text: '7 HISSE · 1 KAAM', x0: 120, y0: 190, x1: W - 120, y1: 270 });
    ROLE.forEach(([nm, col], i) => { const a = back(seg(t, T.legend[i], T.legend[i] + .35)); if (a <= 0) return;
      const x = 170 + (i % 2) * 420, y = 360 + Math.floor(i / 2) * 92, s = 22 * a;
      const f = (pts, c) => { g2.beginPath(); pts.forEach((p, k) => k ? g2.lineTo(x + p[0] * s, y + p[1] * s) : g2.moveTo(x + p[0] * s, y + p[1] * s)); g2.closePath(); g2.fillStyle = c; g2.fill(); };
      f([[0, -1], [C30, -.5], [0, 0], [-C30, -.5]], col[0]); f([[-C30, -.5], [0, 0], [0, 1], [-C30, .5]], col[1]); f([[0, 0], [C30, -.5], [C30, .5], [0, 1]], col[2]);
      haloText(g2, `${i + 1}  ${nm}`, x + 40, y + 14, { font: `600 38px ${FONT}`, track: 4 });
      texts.push({ id: 'leg' + i, text: `${i + 1} ${nm}`, x0: x - 30, y0: y - 30, x1: x + 380, y1: y + 30 }); });
    haloText(g2, 'NOT TO SCALE', W / 2, 715, { font: `500 22px ${FONT}`, align: 'center', track: 6, color: 'rgba(46,37,34,.6)' });
    texts.push({ id: 'nts', text: 'NOT TO SCALE', x0: 300, y0: 695, x1: 780, y1: 725, pass: true });
    airDown(P, t, .8, 3);
  }
  caption(t);
}

window.render = render;
window.TEXTS = t => { render(t); return texts; };
window.DUR = DUR;
window.EV = [];
function land2(t, at) { return back(seg(t, at, at + .5), 1.6); }
Promise.all([fetch('captions.json').then(r => r.json()), document.fonts.load(`600 40px ${FONT}`), document.fonts.load(`500 40px ${FONT}`), import('./story.js')]).then(([c, , , S]) => {
  CAP = c.ur; window.EV = [...S.SFX, ...S.VO.map(v => ({ t: v.t, type: 'vo', id: v.id }))]; render(0); window.READY = true;
});
