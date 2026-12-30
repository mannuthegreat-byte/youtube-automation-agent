// Text layer, 1080×1920. Three levels only: one primary (a headline or the part being explained), secondary (what was already
// explained, grey), tertiary (the figure line, mono readings). Labels grow out of the part: leader → colour dot → text,
// re-projected every frame, kept out of the subtitle band. Subtitles bottom left, no plate, sized for a phone.
const NSV = 'http://www.w3.org/2000/svg';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const back = u => { const s = 1.9; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
const mixHex = (a, b, k) => {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')';
};
const INK = '#25282D', MID = '#6F6A62', GREY = '#8C867D';
const fmt = n => Math.round(n).toLocaleString('en-US');
const win = (t, a, b, fi = .35, fo = .35) => ss(seg(t, a, a + fi)) * (1 - ss(seg(t, b - fo, b)));

export function makeOverlay({ PAL, CUE, SUBS, W, H, R_TIP, TR, MAST, ENG, scrH, scrW, scrO, scrOn }) {
  const ov = document.getElementById('ov'), svg = document.getElementById('lines');
  const div = (cls, html = '') => { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = html; ov.appendChild(d); return d; };
  const NOSUBS = new URLSearchParams(location.search).has('nosubs');
  const X0 = 72, SUB_TOP = 1560;
  const sw = c => `<i class="sw" style="background:${c}"></i>`;

  // figure line (tertiary)
  const FIG = [
    [0, 8.0, 'Fig. 1 · A cabin and a giant fan · rotors shown 15× slower'],
    [8.0, 17.0, 'Fig. 2 · From above · rotors 15× slower'],
    [17.0, 29.6, 'Fig. 3 · Climbing · rotors 15× slower'],
    [29.6, 40.6, 'Fig. 4 · Going forward · rotors 15× slower'],
    [40.6, 51.8, 'Fig. 5 · Forward flight · rotors 15× slower'],
    [51.8, 61.2, 'Fig. 6 · Engine failure · rotors 15× slower'],
    [61.2, 99, 'Fig. 7 · The whole helicopter'],
  ].map(([a, b, h]) => { const d = div('kick', h); d.style.left = X0 + 'px'; d.style.top = '112px'; return { a, b, d }; });

  // headlines: each problem (accent dot), then its fix (the colour of the system that fixes it)
  const P = (n, s) => `<div class="kick" style="color:${PAL.accent}">Problem ${n}</div>${sw(PAL.accent)}${s}`;
  const X = (c, s) => `<div class="kick">The fix</div>${sw(c)}${s}`;
  const HEAD = [
    { on: CUE.spin, back: CUE.fix1 - .3, out: CUE.fix1, html: P(1, 'It spins.') },
    { on: CUE.fix1 + .1, back: 99, out: 16.8, html: X(PAL.thrust, 'A tail rotor.') },
    { on: CUE.climbQ + .1, back: CUE.steady - .3, out: CUE.steady, html: P(2, 'Climbing.') },
    { on: CUE.steady + .1, back: 99, out: 29.4, html: X(PAL.thrust, 'Steeper blades.') },
    { on: CUE.forward, back: CUE.swash - .6, out: CUE.swash - .3, html: P(3, 'Going forward.') },
    { on: CUE.swash - .2, back: 99, out: 40.4, html: X(PAL.control, 'A tilting disc.') },
    { on: CUE.roll, back: CUE.hinge - .4, out: CUE.hinge - .1, html: P(4, 'It rolls over.') },
    { on: CUE.hinge, back: 99, out: CUE.hush, html: X(PAL.thrust, 'Flapping blades.') },
    { on: CUE.dies, back: CUE.fall - .3, out: CUE.fall, html: P(5, 'The engine dies.') },
    { on: CUE.fall + .1, back: 99, out: 61.0, html: X(PAL.thrust, 'Autorotation.') },
  ].map(h => { const d = div('head t1', h.html); d.style.left = X0 + 'px'; d.style.top = '168px'; return { ...h, d }; });

  // part labels
  let F = {};
  const near = (r, y, dz = 0) => {             // a point on a ring round the mast on the side facing the camera (heli space)
    const c = F.camH, a = c ? Math.atan2(c.z, c.x - MAST[0]) : 0;
    return scrH(MAST[0] + r * Math.cos(a + dz), y, r * Math.sin(a + dz));
  };
  const LABELS = [
    { id: 'rotor', name: 'Main rotor', sub: 'the giant fan', col: PAL.thrust, on: CUE.land + .1, back: CUE.takeoff, out: CUE.spin - .2,
      at: () => near(6.5, MAST[1] + .3, .9), pin: [640, 520] },
    { id: 'engine', name: 'Engine', sub: 'turns the rotor', col: PAL.energy, on: CUE.engine + .3, back: CUE.takeoff, out: CUE.spin - .2,
      at: () => scrH(ENG[0] - .3, ENG[1] + .5, .3), pin: [130, 1080] },
    { id: 'tailrotor', name: 'Tail rotor', sub: 'pushes the tail sideways', col: PAL.thrust, on: CUE.tail + .3, back: 99, out: 16.8,
      at: () => scrH(TR[0], TR[1], TR[2]), pin: [560, 1400] },
    { id: 'swash', name: 'Swashplate', sub: 'tilts · pushes each blade', col: PAL.control, on: CUE.swash + .3, back: 99, out: 40.4,
      at: () => near(1.0, 6.9, 0), pin: [620, 390] },
    { id: 'adv', name: 'Into the wind', sub: 'faster air · more lift', col: PAL.accent, accent: true, on: CUE.adv, back: CUE.hinge - .2, out: CUE.hinge + .2,
      at: () => scrH(MAST[0], MAST[1] + .5, 6.5), pin: [690, 1290] },
    { id: 'ret', name: 'With the wind', sub: 'slower air · less lift', col: PAL.thrust, on: CUE.more - .2, back: CUE.hinge - .2, out: CUE.hinge + .2,
      at: () => scrH(MAST[0], MAST[1] + .5, -6.5), pin: [80, 1290] },
    { id: 'hinge', name: 'Flapping hinge', sub: 'each blade rises and falls', col: PAL.accent, accent: true, on: CUE.hinge + .3, back: CUE.even + .6, out: CUE.hush,
      at: () => near(.95, MAST[1], 0), pin: [560, 1370] },
    { id: 'eng2', name: 'Engine', sub: 'stopped', col: PAL.neutral, on: CUE.drain + .2, back: 99, out: CUE.fall - .2,
      at: () => scrH(ENG[0] - .3, ENG[1] + .55, -.3), pin: [560, 1280] },
  ].map(l => {
    const dot = div('dot'); dot.style.background = l.col;
    const box = div('co', `<div class="nm">${l.name}</div><div class="d">${l.sub}</div>`);
    return { ...l, dot, box, nm: box.children[0], d: box.children[1] };
  });

  // readouts (mono)
  const RO = div('ro', ''); RO.style.left = X0 + 'px'; RO.style.top = '420px';
  const TAGS = {};
  const tag = (k, html) => { if (!TAGS[k]) TAGS[k] = div('stag', ''); const d = TAGS[k]; d.innerHTML = html; return d; };

  // the blade section inset (collective): an airfoil at its true pitch against the line it travels along
  const FOIL = (() => { const N = 40, up = [], lo = [];
    for (let k = 0; k <= N; k++) { const x = k / N, yt = .6 * .12 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1015 * x ** 4) * 5; up.push([x, yt]); lo.push([x, -yt]); }
    return up.concat(lo.reverse()); })();

  // title block
  const TB_ROWS = [
    ['Title', '<span class="v1">How a helicopter is built</span>'],
    ['Systems', `<span class="v2">${sw(PAL.energy)}Engine ${sw(PAL.thrust)}Rotors ${sw(PAL.control)}Control</span>`],
    ['Drawing', '<span class="v2">Fictional light helicopter · rotors slowed 15×</span>'],
  ];
  const tb = div('tb', TB_ROWS.map(([k, v]) => `<div class="row"><i class="rule"></i><span class="k">${k}</span><span class="v">${v}</span></div>`).join('') + '<i class="rule end"></i>');
  tb.style.left = X0 + 'px'; tb.style.top = '1180px';
  const tbRows = [...tb.querySelectorAll('.row')], tbEnd = tb.querySelector('.rule.end');
  const sub = div('subs', ''); sub.style.left = X0 + 'px'; sub.style.top = SUB_TOP + 'px';

  const cues = LABELS.map(l => ({ t: l.on, id: l.id }));
  const lab = (t, l) => ({ lead: eo(seg(t, l.on, l.on + .3)), pop: seg(t, l.on + .15, l.on + .42), txt: ss(seg(t, l.on + .22, l.on + .58)),
    back: ss(seg(t, l.back, l.back + .5)), out: ss(seg(t, l.out, l.out + .3)) });
  const E = (d, attrs) => { const e = document.createElementNS(NSV, d); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); svg.appendChild(e); return e; };
  const head = (p1, p0, col, op, s = 15) => {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    E('path', { d: `M${p1[0] + ux * 4},${p1[1] + uy * 4} L${p1[0] - ux * s - uy * s * .6},${p1[1] - uy * s + ux * s * .6} L${p1[0] - ux * s + uy * s * .6},${p1[1] - uy * s - ux * s * .6} Z`, fill: col, opacity: op });
  };
  const line = (pts, col, op, w) => E('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L'), fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op });
  // an arc round a vertical axis (world or heli space through `pr`), with an arrowhead
  function arc(pr, cx, cz, y, r, a0, a1, col, op, w = 4) {
    if (op <= 0) return; const pts = []; const N = 40;
    for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * k / N; pts.push(pr(cx + r * Math.cos(a), y, cz - r * Math.sin(a))); }
    line(pts, col, op, w); head(pts[N], pts[N - 3], col, op, 16);
  }
  const arrow = (a, b, col, op, w = 4) => { if (op <= 0) return; line([a, b], col, op, w); head(b, a, col, op, 15); };

  function label(t, L) {
    const st = lab(t, L), vis = t >= L.on && st.out < 1;
    L.dot.style.display = L.box.style.display = vis ? 'block' : 'none';
    if (!vis) return;
    const a = L.at();
    const inFrame = ss(clamp(1 - (Math.max(-a[0], a[0] - W, -a[1], a[1] - SUB_TOP, 0) - 120) / 120));
    if (inFrame <= 0) { L.dot.style.display = L.box.style.display = 'none'; return; }
    const tc = [clamp(L.pin[0], 60, 1000), clamp(L.pin[1], 300, SUB_TOP - 70)];
    const v = [tc[0] - a[0], tc[1] - a[1]], len = Math.hypot(v[0], v[1]) || 1, u = [v[0] / len, v[1] / len];
    const end = [tc[0] - u[0] * 13, tc[1] - u[1] * 13];
    const p = [a[0] + (end[0] - a[0]) * st.lead, a[1] + (end[1] - a[1]) * st.lead];
    const op = (1 - .5 * st.back) * (1 - st.out) * inFrame;
    const lc = L.accent ? PAL.accent : INK;
    line([a, p], lc, op, 2);
    E('circle', { cx: a[0].toFixed(1), cy: a[1].toFixed(1), r: 5.5, fill: lc, stroke: PAL.paper, 'stroke-width': 2.4, opacity: op });
    const sc = st.pop > 0 ? back(st.pop) * (1 - .25 * st.back) : 0;
    L.dot.style.left = tc[0] + 'px'; L.dot.style.top = tc[1] + 'px';
    L.dot.style.transform = `scale(${sc})`; L.dot.style.opacity = (1 - st.out) * inFrame;
    const fs = 50 - 14 * st.back, slide = (1 - st.txt) * 16;
    L.box.style.opacity = st.txt * (1 - st.out) * inFrame;
    L.nm.style.fontSize = fs.toFixed(1) + 'px';
    L.nm.style.color = L.accent ? mixHex(PAL.accent, MID, st.back) : mixHex(INK, MID, st.back);
    L.d.style.opacity = 1 - ss(seg(t, L.back + 1.0, L.back + 1.4));
    const bw = L.box.offsetWidth, flip = tc[0] + 30 + bw > 1040;
    L.box.style.textAlign = flip ? 'right' : 'left';
    L.box.style.left = (flip ? tc[0] - 30 - bw : tc[0] + 30) + 'px'; L.box.style.top = (tc[1] - fs * .55) + 'px';
    L.box.style.transform = `translateX(${flip ? -slide : slide}px)`;
  }

  function update(t, F0) {
    F = F0; svg.innerHTML = '';
    for (const k of FIG) k.d.style.opacity = ss(seg(t, k.a, k.a + .4)) * (1 - ss(seg(t, k.b - .3, k.b)));
    for (const h of HEAD) {
      const on = ss(seg(t, h.on, h.on + .55)), bk = ss(seg(t, h.back, h.back + .5)), out = ss(seg(t, h.out, h.out + .4));
      h.d.style.display = t >= h.on && out < 1 ? 'block' : 'none';
      h.d.style.opacity = on * (1 - out);
      h.d.style.transform = `translateY(${(1 - on) * 14}px) scale(${1 - .3 * bk})`;
      h.d.style.color = mixHex(INK, GREY, bk);
    }
    for (const L of LABELS) label(t, L);
    for (const k in TAGS) TAGS[k].style.display = 'none';
    const showTag = (k, html, x, y, op, align = 'left') => {
      const d = tag(k, html); d.style.display = op > .01 ? 'block' : 'none'; d.style.opacity = op;
      const x1 = align === 'center' ? x - d.offsetWidth / 2 : align === 'right' ? x - d.offsetWidth : x;
      d.style.left = clamp(x1, 40, 1040 - d.offsetWidth) + 'px'; d.style.top = clamp(y, 300, SUB_TOP - 60) + 'px';
    };
    const hc = scrH(MAST[0], 3.5, 0);
    // Problem 1: the cabin spins (accent arc round it, in the world), then from above: rotor one way, body the other
    const sp = win(t, CUE.spin, 17.0, .4, .6) * clamp(Math.abs(F.yawRate) / 1.2);
    if (t < CUE.over) arc(scrW, 0, 0, F.alt + 2.6, 5.2, .6, -2.2, PAL.accent, sp, 5);
    if (t >= CUE.over && t < 17.0) {
      const ro = win(t, CUE.bladesWay, 16.8, .4, .4), bo = win(t, CUE.bodyWay, 16.8, .4, .4) * clamp(Math.abs(F.yawRate) / 1.0);
      arc(scrW, MAST[0], 0, F.alt + 8.5, 9.6, deg(200), deg(330), PAL.thrust, ro, 6);
      showTag('blades', '<b>BLADES</b> · ONE WAY', 560, 330, ro);
      arc(scrW, MAST[0], 0, F.alt + 6, 4.4, deg(30), deg(-200), PAL.accent, bo, 6);
      showTag('body', `<b style="color:${PAL.accent}">BODY</b> · THE OTHER WAY`, 560, 1250, bo);
      // the tail rotor's push: air out to the left, the tail pushed right
      const pu = win(t, CUE.push, 16.8, .4, .4);
      if (pu > 0) {
        for (let k = 0; k < 4; k++) {
          const ph = ((t - CUE.push) * 1.6 + k / 4) % 1, z0 = TR[2] - 1 - ph * 7;
          const a = scrH(TR[0] + (k - 1.5) * .7, TR[1], z0), b = scrH(TR[0] + (k - 1.5) * .7, TR[1], z0 - 1.8);
          line([a, b], GREY, pu * Math.sin(Math.PI * ph) * .9, 4);
        }
        arrow(scrH(TR[0] + 1.6, 4.2, .2), scrH(TR[0] + 1.6, 4.2, 4.4), PAL.thrust, pu, 7);
        const p = scrH(TR[0] + 1.6, 4.2, 4.6);
        showTag('push', '<b>PUSH</b>', p[0] + 18, p[1] - 16, pu);
        const r = Math.abs(F.yawRate) * 180 / Math.PI;
        showTag('twist', r < 2 ? '<b>TWIST: CANCELLED</b>' : `TWIST ${fmt(r)}°/s`, X0, 1440, pu);
      }
    }
    // Problem 2 and its fix: rotor speed, blade pitch, lift
    const r2 = win(t, CUE.climbQ + .3, 29.4);
    RO.style.display = r2 > 0 || win(t, CUE.dies, 61.0) > 0 ? 'block' : 'none';
    if (r2 > 0) {
      RO.style.opacity = r2; RO.style.top = '1200px';
      const rows = [`<div class="r"><span class="k">Rotor speed</span><span class="v">${fmt(F.rpm)} rpm</span></div>`];
      rows.push(`<div class="r"><span class="k">Blade pitch</span><span class="v">${F.coll.toFixed(1)}°</span></div>`);
      rows.push(`<div class="r"><span class="k">Lift ÷ weight</span><span class="v">${(1 + .1 * (F.coll - 4) / 6 * (1 - ss(seg(t, 29.0, 30.2)))).toFixed(2)}</span></div>`);
      RO.innerHTML = rows.join('');
      if (t < 23.0) showTag('slow', `<b style="color:${PAL.accent}">TOO SLOW: HEAVY BLADES TAKE SECONDS TO SPEED UP</b>`, X0, 1110, win(t, CUE.tooSlow, 22.8));
    }
    // the blade section, at its true pitch, in a small inset
    const fo = win(t, CUE.steeper - .4, 29.0);
    if (fo > 0) {
      const cx = 200, cy = 440, Lc = 640, a = -F.coll * Math.PI / 180;
      line([[cx - 60, cy], [cx + Lc + 60, cy]], GREY, fo * .8, 2);
      const pts = FOIL.map(([x, y]) => { const X = (x - .25) * Lc, Y = -y * Lc; return [cx + .25 * Lc + X * Math.cos(a) - Y * Math.sin(a), cy + X * Math.sin(a) + Y * Math.cos(a)]; });
      E('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + 'Z', fill: PAL.thrust, stroke: mixHex(PAL.thrust, INK, .55), 'stroke-width': 2.5, opacity: fo });
      showTag('foil', `BLADE SECTION · PITCH <b>${F.coll.toFixed(1)}°</b> · AIR →`, cx - 60, cy + 110, fo);
    }
    // lift arrows on the blades: collective (all bigger), then uneven in forward flight, then even again
    const la = Math.max(win(t, CUE.bite - .2, 29.4), win(t, CUE.adv - .2, CUE.hush));
    if (la > 0 && F.bl) for (const x of F.bl) {
      const m = x.midH; if (!m) continue;
      const base = .55 + .45 * (F.coll - 4) / 6;
      const L = 3.2 * base * (1 + .75 * x.adv * F.diss);
      const a = scrH(m.x, m.y + .2, m.z), b = scrH(m.x, m.y + .2 + L, m.z);
      const col = x.adv * F.diss > .3 ? PAL.accent : mixHex(PAL.thrust, INK, .35);
      arrow(a, b, col, la, 6);
    }
    // Problem 3: back steeper, front flatter (drawn simply: where the blade is, not where it answers)
    const bf = win(t, CUE.cyclic, 37.1);
    if (bf > 0) {
      const pb = scrH(MAST[0] - 8.5, MAST[1] + 1.2, 0), pf = scrH(MAST[0] + 8.5, MAST[1] - .2, 0);
      showTag('back', `<b>BACK</b> · STEEPER +${F.cyc.toFixed(0)}°`, pb[0], pb[1] - 90, bf, 'center');
      showTag('front', `<b>FRONT</b> · FLATTER −${F.cyc.toFixed(0)}°`, pf[0], pf[1] + 60, bf, 'center');
      arc(scrH, MAST[0], 0, MAST[1] + 1.4, R_TIP + .6, deg(-60), deg(40), INK, win(t, CUE.every - .2, 37.1) * .9, 4);
      showTag('every', '<b>EVERY TURN</b>', pf[0] - 80, pf[1] - 250, win(t, CUE.every, 37.1));
    }
    // forward flight: the air comes from ahead (heli space −x streaks), the roll arc, the even-out
    const af = win(t, CUE.fly, CUE.hush, .5, .5);
    if (af > 0) for (let k = 0; k < 12; k++) {
      const ph = ((t * .9 + k * .37) % 1), y = 2 + (k % 4) * 2.4, z = -8 + (k * 5.3) % 16, x0 = 16 - ph * 34;
      line([scrH(x0, y, z), scrH(x0 - 4, y, z)], GREY, af * Math.sin(Math.PI * ph) * .7, 3);
    }
    const rl = win(t, CUE.roll, CUE.even + 1.0) * (t < 44.0 ? 1 : .0);
    if (rl > 0) {
      const c = scrH(MAST[0], 4, 0), R = 300, a0 = -.2, a1 = -1.2;
      const pts = []; for (let k = 0; k <= 30; k++) { const a = a0 + (a1 - a0) * k / 30; pts.push([c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]); }
      line(pts, PAL.accent, rl, 6); head(pts[30], pts[27], PAL.accent, rl, 18);
      showTag('roll', `<b style="color:${PAL.accent}">ROLLING</b>`, c[0] + 120, c[1] - 380, rl);
    }
    const ev = win(t, CUE.even, CUE.hush);
    showTag('even', '<b>LIFT EVENS OUT · LEVEL</b>', X0, 470, ev);
    // the engine dies; autorotation
    if (t >= CUE.dies && t < 61.0) {
      const o = win(t, CUE.dies, 61.0);
      RO.style.opacity = o; RO.style.top = '470px';
      RO.innerHTML = `<div class="r"><span class="k">Engine</span><span class="v" style="color:${PAL.accent}">OFF</span></div>` +
        `<div class="r"><span class="k">Rotor speed</span><span class="v">${fmt(F.rpm)} rpm</span></div>` +
''; 
    }
    const ud = win(t, CUE.updraft - .3, CUE.flare + .8);
    if (ud > 0) for (let k = 0; k < 10; k++) {
      const ph = ((t * 1.1 + k * .29) % 1), a = k * 2.4, r = 2.5 + (k * 3.1) % 7.5;
      const x = MAST[0] + r * Math.cos(a), z = r * Math.sin(a), y0 = MAST[1] - 7 + ph * 12;
      line([scrH(x, y0, z), scrH(x, y0 + 2.6, z)], PAL.thrust, ud * Math.sin(Math.PI * ph), 6);
    }
    showTag('upd', '<b>AIR RUSHES UP · THE BLADES KEEP TURNING</b>', X0, 1290, win(t, CUE.updraft, CUE.flare));
    showTag('flare', '<b>FLARE · SPIN SPENT ON A SOFT LANDING</b>', X0, 1290, win(t, CUE.flare + .1, 61.0));
    // title block
    const tbo = seg(t, CUE.credit, CUE.credit + .1);
    tb.style.display = tbo > 0 ? 'block' : 'none';
    tbRows.forEach((r, i) => {
      const k = ss(seg(t, CUE.credit + i * .25, CUE.credit + i * .25 + .5));
      r.querySelector('.rule').style.transform = `scaleX(${k})`;
      r.querySelector('.k').style.opacity = r.querySelector('.v').style.opacity = ss(seg(t, CUE.credit + i * .25 + .2, CUE.credit + i * .25 + .6));
    });
    tbEnd.style.transform = `scaleX(${ss(seg(t, CUE.credit + .75, CUE.credit + 1.25))})`;
    // subtitles
    const s = SUBS.find(s => t >= s.t0 && t < s.t1);
    sub.style.display = s && !NOSUBS ? 'block' : 'none';
    if (s) { sub.textContent = s.en; sub.style.opacity = ss(seg(t, s.t0, s.t0 + .15)) * (1 - ss(seg(t, s.t1 - .15, s.t1))); }
  }
  const deg = d => d * Math.PI / 180;
  function texts(t) {
    return [...ov.querySelectorAll('.o')].filter(d => d.style.display !== 'none' && +(d.style.opacity || 1) > .05).map(d => {
      const r = d.getBoundingClientRect(); return { text: d.textContent, x: r.x, y: r.y, w: r.width, h: r.height };
    });
  }
  return { update, texts, cues };
}
