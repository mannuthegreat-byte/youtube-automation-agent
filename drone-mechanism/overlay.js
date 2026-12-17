// Text layer, 1080×1920. Three levels only (STYLE.md §4): one primary (a headline or the part being explained), secondary (what was
// already explained, grey), tertiary (the figure line, mono readings). Labels grow out of the part: leader → colour dot → text,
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

export function makeOverlay({ PAL, scrL, scrW, CUE, SUBS, MOTOR, ARM_A, DIR, HERO, GYRO, W, H }) {
  const ov = document.getElementById('ov'), svg = document.getElementById('lines');
  const div = (cls, html = '') => { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = html; ov.appendChild(d); return d; };
  const NOSUBS = new URLSearchParams(location.search).has('nosubs');
  const X0 = 72, SUB_TOP = 1560;           // left margin; nothing important below SUB_TOP (subtitles + platform UI)

  // figure line (tertiary)
  const FIG = [
    [0, CUE.cut + 1.2, 'Fig. 1 · A 250 mm quadcopter · shown 40× slower'],
    [CUE.cut + 1.2, CUE.bellCut, 'Fig. 2 · Section through the body · 40× slower'],
    [CUE.bellCut, CUE.over, 'Fig. 3 · One motor, cut open · 2,000× slower'],
    [CUE.over, 35.5, 'Fig. 4 · Seen from above · 40× slower'],
    [35.5, CUE.rise, 'Fig. 5 · Control · 40× slower'],
    [CUE.rise, 99, 'Fig. 6 · The whole drone'],
  ].map(([a, b, h]) => { const d = div('kick', h); d.style.left = X0 + 'px'; d.style.top = '112px'; return { a, b, d }; });

  // headlines
  const sw = c => `<i class="sw" style="background:${c}"></i>`;
  const HEAD = [
    { on: CUE.three, back: CUE.energy - .2, out: CUE.energy + .1, cls: 't1',
      html: `Three systems.<div class="key"><div>${sw(PAL.energy)}Energy</div><div>${sw(PAL.thrust)}Thrust</div><div>${sw(PAL.control)}Control</div></div>` },
    { on: CUE.energy + .1, back: CUE.pdb + 1.6, out: CUE.thrust - .7, cls: 't1', html: `${sw(PAL.energy)}Energy.` },
    { on: CUE.thrust, back: CUE.esc + .1, out: CUE.bellCut - .2, cls: 't1', html: `${sw(PAL.thrust)}Thrust.` },
    { on: CUE.allCW + .1, back: 99, out: CUE.back + .6, cls: 't2', html: 'If all four spun<br>clockwise…' },
    { on: CUE.control, back: CUE.gyro - .1, out: CUE.hush, cls: 't1', html: `${sw(PAL.control)}Control.` },
    { on: CUE.credit - 3.0, back: 99, out: 99, cls: 't1', html: 'Energy, thrust,<br>control.' },
  ].map(h => { const d = div('head ' + h.cls, h.html); d.style.left = X0 + 'px'; d.style.top = '160px'; return { ...h, d }; });

  // part labels: at() = anchor on the part (screen px); pin = where the text sits; side = which way the text runs from the pin
  const M = MOTOR, A = ARM_A;
  const onArm = (i, r, y) => scrL(r * Math.cos(A[i]), y, r * Math.sin(A[i]));
  const LABELS = [
    { id: 'battery', name: 'Battery', sub: '14.8 V · the only source', col: PAL.energy, on: CUE.energy + .5, back: CUE.thrust - .6, out: CUE.thrust,
      at: () => scrL(-1.6, 2.0, -1.0), pin: [600, 1430], side: 'right' },
    { id: 'esc', name: 'Speed controller', sub: 'switches the current', col: PAL.thrust, on: CUE.esc + .1, back: CUE.motor + .5, out: CUE.bellCut - .2,
      at: () => onArm(0, 6.0, 1.4), pin: [110, 1180], side: 'right' },
    { id: 'motor', name: 'Motor', sub: 'brushless · 6,000 rpm at hover', col: PAL.thrust, on: CUE.motor + .5, back: CUE.coils - .8, out: CUE.coils - .3,
      at: () => onArm(0, 12.5 + 1.6, 2.4), pin: [500, 1340], side: 'right' },
    { id: 'coils', name: 'Coils', sub: 'fixed · switched in turn', col: PAL.accent, accent: true, on: CUE.coils + .2, back: 99, out: CUE.bellClose - .1,
      at: () => scrL(M[0][0] + .95 * Math.cos(CAMA()), 2.45, M[0][1] + .95 * Math.sin(CAMA())), pin: [90, 1220], side: 'right' },
    { id: 'magnets', name: 'Magnets', sub: 'turn with the bell', col: PAL.thrust, on: CUE.coils + 1.6, back: 99, out: CUE.bellClose - .1,
      at: () => scrL(M[0][0] + 1.4 * Math.cos(CAMA() + Math.PI + .5), 2.5, M[0][1] + 1.4 * Math.sin(CAMA() + Math.PI + .5)), pin: [560, 1340], side: 'right' },
    { id: 'fc', name: 'Flight controller', sub: 'the decisions', col: PAL.control, on: CUE.control + .5, back: CUE.gyro, out: CUE.hush,
      at: () => scrL(1.9, 3.0, 1.2), pin: [600, 520], side: 'right' },
    { id: 'gyro', name: 'Gyroscope', sub: '8,000 readings a second', col: PAL.control, on: CUE.gyro, back: 99, out: CUE.hush,
      at: () => scrL(GYRO[0], GYRO[1] + .3, GYRO[2]), pin: [70, 1420], side: 'right' },
    { id: 'gps', name: 'GPS', sub: 'where it is', col: PAL.control, on: CUE.gyro + 1.2, back: 99, out: CUE.hush,
      at: () => scrL(-2.6, 7.05, 0), pin: [620, 360], side: 'right' },
    { id: 'low', name: 'Low-side motor', sub: t => `${fmt(STATE_RPM(t))} rpm`, col: PAL.accent, accent: true, on: CUE.react - .1, back: 99, out: CUE.rise - .3,
      at: () => onArm(0, 12.5, 3.3), pin: [110, 1330], side: 'right' },
  ].map(l => {
    const dot = div('dot'); dot.style.background = l.col;
    const box = div('co', `<div class="nm">${l.name}</div><div class="d">${typeof l.sub === 'string' ? l.sub : ''}</div>`);
    return { ...l, dot, box, nm: box.children[0], d: box.children[1] };
  });
  let frame = {};
  const CAMA = () => frame.camA ?? 0;          // world-xz angle from the hero motor toward the camera
  const STATE_RPM = () => frame.rpm ? frame.rpm(HERO) : 6000;

  // readouts (tertiary, mono): the gust in real time
  const RO = div('ro', '');
  RO.style.left = X0 + 'px'; RO.style.top = '170px';
  const ACW = div('stag', ''), TW = div('stag', '');
  // the colour key that stays small in the corner once all three are dyed? (no: one thing at a time)

  // title block
  const TB_ROWS = [
    ['Title', '<span class="v1">How a drone holds still</span>'],
    ['Systems', `<span class="v2">${sw(PAL.energy)}Energy ${sw(PAL.thrust)}Thrust ${sw(PAL.control)}Control</span>`],
    ['Drawing', '<span class="v2">Fictional 250 mm quadcopter · motion slowed 40×</span>'],
  ];
  const tb = div('tb', TB_ROWS.map(([k, v]) => `<div class="row"><i class="rule"></i><span class="k">${k}</span><span class="v">${v}</span></div>`).join('') + '<i class="rule end"></i>');
  tb.style.left = X0 + 'px'; tb.style.top = '1180px';
  const tbRows = [...tb.querySelectorAll('.row')], tbEnd = tb.querySelector('.rule.end');

  const sub = div('subs', ''); sub.style.left = X0 + 'px'; sub.style.top = SUB_TOP + 'px';

  const cues = LABELS.map(l => ({ t: l.on, id: l.id }));
  const lab = (t, l) => ({ lead: eo(seg(t, l.on, l.on + .3)), pop: seg(t, l.on + .15, l.on + .42), txt: ss(seg(t, l.on + .22, l.on + .58)),
    back: ss(seg(t, l.back, l.back + .5)), out: ss(seg(t, l.out, l.out + .3)) });
  const P = (d, attrs) => { const e = document.createElementNS(NSV, d); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); svg.appendChild(e); return e; };
  // an arc round a vertical axis in drone space, projected, with an arrowhead
  function arc3(cx, cz, y, r, a0, a1, stroke, op, wid = 2.2) {
    const pts = []; const N = 36;
    for (let k = 0; k <= N; k++) { const a = a0 + (a1 - a0) * k / N; pts.push(scrL(cx + r * Math.cos(a), y, cz + r * Math.sin(a))); }
    P('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L'), fill: 'none', stroke, 'stroke-width': wid, 'stroke-linecap': 'round', opacity: op });
    const p1 = pts[N], p0 = pts[N - 3], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = 13;
    P('path', { d: `M${p1[0] + ux * 4},${p1[1] + uy * 4} L${p1[0] - ux * s - uy * s * .6},${p1[1] - uy * s + ux * s * .6} L${p1[0] - ux * s + uy * s * .6},${p1[1] - uy * s - ux * s * .6} Z`, fill: stroke, opacity: op });
  }

  function update(t, F) {
    frame = F;
    svg.innerHTML = '';
    for (const k of FIG) k.d.style.opacity = ss(seg(t, k.a, k.a + .4)) * (1 - ss(seg(t, k.b - .3, k.b)));
    for (const h of HEAD) {
      const on = ss(seg(t, h.on, h.on + .55)), bk = ss(seg(t, h.back, h.back + .5)), out = ss(seg(t, h.out, h.out + .4));
      h.d.style.display = t >= h.on && out < 1 ? 'block' : 'none';
      h.d.style.opacity = on * (1 - out);
      h.d.style.transform = `translateY(${(1 - on) * 14}px) scale(${1 - .3 * bk})`;
      h.d.style.color = mixHex(INK, GREY, bk);
    }
    // labels
    for (const L of LABELS) {
      const st = lab(t, L), vis = t >= L.on && st.out < 1;
      L.dot.style.display = L.box.style.display = vis ? 'block' : 'none';
      if (!vis) continue;
      const a = L.at();
      const inFrame = ss(clamp(1 - (Math.max(-a[0], a[0] - W, -a[1], a[1] - SUB_TOP, 0) - 120) / 120));
      if (inFrame <= 0) { L.dot.style.display = L.box.style.display = 'none'; continue; }
      const tc = [clamp(L.pin[0], 60, 1000), clamp(L.pin[1], 200, SUB_TOP - 60)];
      const v = [tc[0] - a[0], tc[1] - a[1]], len = Math.hypot(v[0], v[1]) || 1, u = [v[0] / len, v[1] / len];
      const end = [tc[0] - u[0] * 13, tc[1] - u[1] * 13];
      const p = [a[0] + (end[0] - a[0]) * st.lead, a[1] + (end[1] - a[1]) * st.lead];
      const op = (1 - .5 * st.back) * (1 - st.out) * inFrame;
      const lc = L.accent ? PAL.accent : INK;
      P('path', { d: `M${a[0].toFixed(1)},${a[1].toFixed(1)} L${p[0].toFixed(1)},${p[1].toFixed(1)}`, fill: 'none', stroke: lc, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: op });
      P('circle', { cx: a[0].toFixed(1), cy: a[1].toFixed(1), r: 5.5, fill: lc, stroke: PAL.paper, 'stroke-width': 2.4, opacity: op });
      const sc = st.pop > 0 ? back(st.pop) * (1 - .25 * st.back) : 0;
      L.dot.style.left = tc[0] + 'px'; L.dot.style.top = tc[1] + 'px';
      L.dot.style.transform = `scale(${sc})`; L.dot.style.opacity = (1 - st.out) * inFrame;
      const fs = 50 - 14 * st.back, slide = (1 - st.txt) * 16;
      L.box.style.opacity = st.txt * (1 - st.out) * inFrame;
      L.nm.style.fontSize = fs.toFixed(1) + 'px';
      L.nm.style.color = L.accent ? mixHex(PAL.accent, MID, st.back) : mixHex(INK, MID, st.back);
      if (typeof L.sub === 'function') L.d.innerHTML = L.sub(t);
      L.d.style.opacity = 1 - ss(seg(t, L.back + 1.0, L.back + 1.4));
      const bw = L.box.offsetWidth, flip = tc[0] + 30 + bw > 1040;
      L.box.style.textAlign = flip ? 'right' : 'left';
      L.box.style.left = (flip ? tc[0] - 30 - bw : tc[0] + 30) + 'px'; L.box.style.top = (tc[1] - fs * .55) + 'px';
      L.box.style.transform = `translateX(${flip ? -slide : slide}px)`;
    }
    // spin arrows from above (and in the stack shot, faint): each prop's direction, from the same rotation the picture uses
    const so = ss(seg(t, CUE.over + .5, CUE.over + 1.0)) * (1 - ss(seg(t, 35.2, 35.5)));
    if (so > 0) {
      for (let i = 0; i < 4; i++) {
        const d = F.dir(i), [mx, mz] = MOTOR[i], r = 6.6, base = Math.atan2(mz, mx) + Math.PI / 2;
        const w = d < 0 ? -1 : 1, k = Math.abs(d);
        if (k < .05) continue;
        arc3(mx, mz, 3.4, r, base - w * 1.1, base + w * 1.1, INK, so * k, 3);
      }
      // twist on the body: two small arcs that cancel, or one that wins
      const tw = 1 - F.allCW;
      arc3(0, 0, 3.8, 7.2, -.6, .6, GREY, so * tw * .9, 2.4);
      arc3(0, 0, 3.8, 7.2, Math.PI + .6, Math.PI - .6, GREY, so * tw * .9, 2.4);
      if (F.allCW > .02) arc3(0, 0, 3.8, 7.6, -1.4, 1.4, PAL.accent, so * F.allCW, 4);
      const p = scrW(0, 0, 0);
      TW.style.display = 'block'; TW.style.opacity = so;
      TW.innerHTML = F.allCW > .5 ? '<b style="color:' + PAL.accent + '">TWIST: UNBALANCED</b>' : 'TWIST: CANCELS';
      TW.style.left = (p[0] - 150) + 'px'; TW.style.top = (p[1] + 470) + 'px';
    } else TW.style.display = 'none';
    // gust: air lines, and the real-time readout
    const ga = ss(seg(t, CUE.gust - .2, CUE.gust + .2)) * (1 - ss(seg(t, CUE.react + 2.2, CUE.react + 3.2)));
    if (ga > 0) {
      for (let k = 0; k < 7; k++) {
        const y = 760 + k * 62, ph = ((t - CUE.gust) * 900 + k * 170) % 1300, x1 = 1180 - ph, x0 = x1 + 160 + 40 * (k % 3);
        P('path', { d: `M${x0},${y} C${x0 - 60},${y - 18} ${x1 + 60},${y + 18} ${x1},${y}`, fill: 'none', stroke: GREY, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: ga * .8 });
      }
    }
    const ro = ss(seg(t, CUE.gust - .3, CUE.gust)) * (1 - ss(seg(t, CUE.rise - .3, CUE.rise)));
    RO.style.display = ro > 0 ? 'block' : 'none';
    if (ro > 0) {
      const real = Math.max(0, (t - CUE.gust) / 40), reads = Math.floor(real * 8000);
      RO.style.opacity = ro;
      RO.innerHTML = `<div class="r"><span class="k">Real time</span><span class="v">${real.toFixed(3)} s</span></div>` +
        `<div class="r"><span class="k">Gyro readings</span><span class="v">${fmt(reads)}</span></div>` +
        `<div class="r"><span class="k">Tilt</span><span class="v">${(Math.abs(F.roll) * 180 / Math.PI).toFixed(1)}°</span></div>`;
    }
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
  function texts(t) {
    return [...ov.querySelectorAll('.o')].filter(d => d.style.display !== 'none' && +(d.style.opacity || 1) > .05).map(d => {
      const r = d.getBoundingClientRect(); return { text: d.textContent, x: r.x, y: r.y, w: r.width, h: r.height };
    });
  }
  return { update, texts, cues };
}
