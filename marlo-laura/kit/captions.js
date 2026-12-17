// Narrator captions for the series: short chunks (up to 3 words), the word being spoken in yellow, a small pop as a chunk
// arrives. White Lilita One with a thick dark outline, centred in the lower-middle of the frame (clear of the platform UI).
// words.json comes from kit/voice.py; punctuation is put back from the script text.
export function makeCaptions(ov, VO, words, lines, { y = 1290, size = 96 } = {}) {
  const box = document.createElement('div'); box.className = 'cap'; ov.appendChild(box);
  const st = document.createElement('style');
  st.textContent = `.cap{position:absolute;left:0;right:0;top:${y}px;text-align:center;font:400 ${size}px/1.05 "Lilita";color:#fff;
    -webkit-text-stroke:${Math.round(size * .17)}px #221B18;paint-order:stroke fill;letter-spacing:.01em;padding:0 60px;transform-origin:50% 50%}
    .cap b{font-weight:400;color:#FFD23F}`;
  document.head.appendChild(st);
  const text = Object.fromEntries(lines.map(l => [l.id, l.text]));
  // chunks: [{t0, t1, words:[{t0, w}]}]
  const chunks = [];
  for (const v of VO) {
    const ws = words[v.id] || [], toks = text[v.id].split(/\s+/);
    const W = ws.map(([s, e], i) => ({ t0: v.t + s, t1: v.t + e, w: toks[i] ?? ws[i][2] }));
    let cur = [];
    const flush = () => { if (cur.length) chunks.push({ words: cur }); cur = []; };
    for (const w of W) {
      cur.push(w);
      const len = cur.map(x => x.w).join(' ').length;
      if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w.w)) flush();
    }
    flush();
  }
  chunks.forEach(c => c.t0 = c.words[0].t0);
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.t1 = Math.min(nx ? nx.t0 : 1e9, c.words[c.words.length - 1].t1 + .45); });
  const html = c => c.words.map(w => w.w.toUpperCase()).join(' ');
  return {
    chunks,
    update(t) {
      const c = chunks.find(c => t >= c.t0 && t < c.t1);
      if (!c) { box.style.display = 'none'; return; }
      box.style.display = 'block';
      const k = Math.min(1, (t - c.t0) / .12);
      box.style.transform = `scale(${.82 + .18 * (1 - Math.pow(1 - k, 3)) + .04 * Math.sin(Math.min(1, (t - c.t0) / .25) * Math.PI)})`;
      box.innerHTML = c.words.map(w => t >= w.t0 && t < Math.max(w.t1, w.t0 + .12) + .02 ? `<b>${w.w.toUpperCase()}</b>` : w.w.toUpperCase()).join(' ');
      void html;
    },
  };
}
