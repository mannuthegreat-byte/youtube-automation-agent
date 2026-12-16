"""Score + foley + voice → out/mix_<lang>.wav. Usage: python mix.py [hi|ur ...]
All timing comes from events.json (exported from story.js by core/render/events.mjs)."""
import json, os, sys
import numpy as np, soundfile as sf, soxr

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, compress, limit, whoosh, thump, click  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']
N = int((DUR + 1.5) * SR)
BEAT = .5
SIL = (26.0, 26.8)
rng = np.random.default_rng(7)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)

def buf(): return np.zeros((N, 2))
def adsr(d, a=.005, r=.2):
    x = t_(d); e = np.minimum(1, x / max(a, 1e-4)); return e * np.exp(-x / r)

# —— instruments ——
def glass_pluck(m, d=.7, v=1.0):   # FM glass pluck: inharmonic partials ×2.76, ×5.4
    f = mtof(m); x = t_(d)
    mod = np.sin(2 * np.pi * f * 3.5 * x) * 2.2 * np.exp(-x / .08)
    s = np.sin(2 * np.pi * f * x + mod) * np.exp(-x / .35)
    s += .25 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x / .12) + .1 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x / .06)
    return s * np.minimum(1, x / .002) * v * .35
def kick(v=1.0):
    x = t_(.45); f = 48 + 90 * np.exp(-x / .03)
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .16)) * v * .8
def clap(v=1.0):
    n = noise(.25); e = sum(np.exp(-np.maximum(0, t_(.25) - k * .009) / .006) * (t_(.25) >= k * .009) for k in range(3)) + .5 * env_exp(.25, .07)
    return bp(n, 900, 5000) * e * v * .25
def tick(v=1.0): return hp(noise(.03), 6000) * env_exp(.03, .004) * v * .18
def bass808(m, d=.8, v=1.0):
    x = t_(d); f = mtof(m) * (1 + .5 * np.exp(-x / .02)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + .25 * np.sin(2 * ph) + .12 * np.sin(3 * ph)
    return np.tanh(1.4 * s) * adsr(d, .003, .35) * v * .5
def pad(ms, d, v=1.0, a=.8):
    x = t_(d); s = np.zeros_like(x)
    for m in ms:
        for det in (-.07, .0, .07):
            f = mtof(m + det); s += np.sin(2 * np.pi * f * x + 3 * np.sin(2 * np.pi * .3 * x))
            s += .3 * np.sin(2 * np.pi * f * 2.76 * x)
    s = lp(s, 3200) / (len(ms) * 3)
    e = np.minimum(1, x / a) * np.minimum(1, (d - x) / .6)
    return s * np.maximum(e, 0) * v * .22
def drone(d, v=1.0):
    x = t_(d); s = np.sin(2 * np.pi * 55 * x) + .35 * np.sin(2 * np.pi * 110 * x) + .12 * np.sin(2 * np.pi * 165 * x)
    return s * np.minimum(1, x / .8) * np.minimum(1, np.maximum(0, d - x) / .4) * v * .25
def riser(d, v=1.0):
    x = t_(d); n = noise(d); s = np.zeros_like(n)
    for i, k in enumerate(range(0, len(n), 2400)):   # band-pass sweeping up in blocks
        lo = 300 + 6000 * (k / len(n)) ** 2; s[k:k + 2400] = bp(n[k:k + 2400], lo, lo * 2.2)
    return s * (x / d) ** 2 * v * .5
def ding(f=1760, v=1.0):
    x = t_(2.2); return (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x / .3)) * np.exp(-x / .8) * v * .25

# —— score ——
music = buf()
A = 57   # A3
MOTIF = [A + 12, A + 15, A + 19, A + 22, A + 19, A + 15, A + 24, A + 19]   # Am9-ish arpeggio in 8ths
# hook: drone + shimmer riser into the cut
add(music, drone(3.2), 0, .9)
add(music, riser(.6), 2.4, .5)
def section(t0, t1, layers):
    t = t0; i = 0
    while t < t1 - 1e-6:
        b = int(round((t - t0) / BEAT))
        if 'kick' in layers and b % 2 == 0: add(music, kick(), t, .9)
        if 'clap' in layers and b % 2 == 1: add(music, clap(), t, .8, .1)
        for h in (0, .25):
            if 'tick' in layers and t + h < t1: add(music, tick(.8 if h == 0 else .5), t + h, 1, .3)
        if 'pluck' in layers:
            for h in (0, .25):
                if t + h < t1:
                    m = MOTIF[(i) % 8] + (12 if 'high' in layers else 0); add(music, glass_pluck(m, v=.8 if h else 1), t + h, .9, -.25 + .5 * ((i % 4) / 3)); i += 1
        if 'bass' in layers and b % 4 == 0: add(music, bass808(A - 24 + (0 if (b // 4) % 2 == 0 else 3), .9), t, .9)
        t += BEAT
section(3.0, 9.0, {'kick', 'pluck'})
section(9.0, 14.5, {'kick', 'pluck', 'tick', 'bass'})
add(music, pad([A, A + 7, A + 10, A + 14], 6.0), 14.5, 1.0, -.2)
section(14.5, 20.5, {'kick', 'pluck', 'tick', 'bass', 'high'})
add(music, pad([A + 3, A + 7, A + 10, A + 15], 5.4, a=.3), 20.5, .9, .2)
section(20.5, 24.0, {'kick', 'pluck', 'tick', 'bass', 'clap'})
add(music, riser(.5), 24.0, .7)
section(24.5, 26.0, {'kick', 'pluck', 'tick', 'bass', 'clap'})
add(music, bass808(A - 24, 1.4, 1.2), 24.5, 1.0)
add(music, pad([A - 12, A, A + 3, A + 7], 4.7, .8, a=.5), 26.8, 1.0)   # bare pad after the silence
section(31.5, 34.0, {'kick', 'pluck', 'bass'})
add(music, ding(1760, 1.0), 34.0, 1.0); add(music, pad([A, A + 7, A + 12, A + 16], 2.6, .7, a=.05), 34.0, .9)
music[int(SIL[0] * SR):int(SIL[1] * SR)] = 0   # a real silence: tails cut too

# —— foley ——
fol = buf()
def squish(v=1.0, big=False):
    d = .7 if big else .4; x = t_(d); n = noise(d)
    wet = lp(n, 900) * np.exp(-x / (.12 if big else .07)) * 1.6
    f = (220 if big else 330) * (1 + .6 * np.exp(-x / .04)) * (1 + .08 * np.sin(2 * np.pi * 18 * x) * np.exp(-x / .15))
    boing = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / (.25 if big else .14)) * .6
    return (wet + boing) * np.minimum(1, x / .003) * v * .6
def wobble(d, v=1.0):
    x = t_(d); f = 150 * (1 + .25 * np.sin(2 * np.pi * 7 * x)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / (d * .35)) * v * .2
def slosh(v=1.0):
    x = t_(.6); n = noise(.6); s = bp(n, 200, 1800) * np.sin(np.pi * np.minimum(1, x / .6)) ** 2 * v * .5
    q = squish(.5); s[:len(q)] += q; return s
def frost(d, v=1.0):
    n = noise(d); x = t_(d); cr = (rng.random(len(n)) > .9985) * rng.standard_normal(len(n)) * 3
    return (hp(n, 4000) * .15 + hp(cr, 2000)) * np.sin(np.pi * x / d) * v * .35
def puff(v=1.0): return bp(noise(.25), 400, 3000) * np.sin(np.pi * t_(.25) / .25) ** 2 * v * .3
def snap(v=1.0):
    s = np.zeros(int(.9 * SR))
    for k in range(4): c = click(1.2 + k * .1, .9); s[int(k * .003 * SR):int(k * .003 * SR) + len(c)] += c[:len(s) - int(k * .003 * SR)]
    s[:int(.9 * SR)] += glass_pluck(81, .9, 1.4)[:len(s)] + glass_pluck(88, .9, .8)[:len(s)]
    th = thump(1.0, 60); s[:len(th)] += th[:len(s)] * .8
    return s * v
def stretch(d, v=1.0):
    x = t_(d); f = 500 - 300 * x / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * .12 * np.sin(np.pi * x / d) * v + lp(noise(d), 600) * .2 * v
def splat(v=1.0):
    s = squish(1.2, True); s[:int(.3 * SR)] += lp(noise(.3), 1500) * env_exp(.3, .05) * 1.2 * v; return s
def fall(d, v=1.0): return whoosh(d, v * .6)
def impact(v=1.0): return thump(v, 55) * 1.3
def sweep(d, v=1.0):
    x = t_(d); n = noise(d); s = bp(n, 2500, 9000) * .3
    for p in (1.0, 2.76, 5.4): s += .06 * np.sin(2 * np.pi * 1100 * p * x)
    return s * np.sin(np.pi * x / d) ** 2 * v

for e in EV:
    k, t = e['type'], e['t']
    if k == 'sweep': add(fol, sweep(e['d']), t, .8, 0)
    elif k == 'riser': pass   # in the score
    elif k == 'fall': add(fol, fall(e['d']), t, 1.0)
    elif k == 'squish': add(fol, squish(1.0, True), t, 1.2)
    elif k == 'impact': add(fol, impact(), t, 1.0)
    elif k == 'wobble': add(fol, wobble(e['d']), t, 1.0)
    elif k == 'slosh': add(fol, slosh(), t, 1.0, e.get('pan', 0))
    elif k == 'frost': add(fol, frost(e['d']), t, 1.0)
    elif k == 'ding': add(fol, ding(e['f'], .9), t, .9)
    elif k == 'puff': add(fol, puff(), t, 1.0, e.get('pan', 0))
    elif k == 'snap': add(fol, snap(), t, 1.0)
    elif k == 'stretch': add(fol, stretch(e['d']), t, 1.0)
    elif k == 'splat': add(fol, splat(), t, 1.2)
# room tone everywhere but the silence
room = lp(noise(N / SR), 300) * .006
fol[:, 0] += room; fol[:, 1] += np.roll(room, 997)
fol[int(SIL[0] * SR):int(SIL[1] * SR)] = 0

# —— voice + mix ——
def mixdown(lang):
    vo = np.zeros(N); dur = json.load(open(os.path.join(HERE, 'voice', lang, 'dur.json')))
    for e in EV:
        if e['type'] != 'vo': continue
        x, sr = sf.read(os.path.join(HERE, 'voice', lang, e['id'] + '.wav'))
        if x.ndim > 1: x = x.mean(1)
        x = soxr.resample(x, sr, SR); s = int(e['t'] * SR); vo[s:s + len(x)] += x[:N - s]
    vo = compress(norm(vo, .9), thr=.2, ratio=4)
    vo = norm(vo, .9)
    from scipy.ndimage import uniform_filter1d
    act = uniform_filter1d((np.abs(vo) > .02).astype(float), int(.25 * SR))
    duck = 1 - .75 * np.clip(act * 4, 0, 1)            # ~ −12 dB under the voice
    duckf = 1 - .5 * np.clip(act * 4, 0, 1)            # ~ −6 dB
    rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 1e-4] ** 2)) if np.any(np.abs(a) > 1e-4) else 1
    mus = music * (rms(vo) / rms(music.mean(1)) / 3.16)   # music ~10 dB under the voice
    out = mus * duck[:, None] + fol * .9 * duckf[:, None] + vo[:, None] * 1.0
    out = np.stack([limit(out[:, 0], .9), limit(out[:, 1], .9)], 1)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    sf.write(os.path.join(HERE, 'out', f'mix_{lang}.wav'), out[:int(DUR * SR)], SR, subtype='PCM_24')
    print('wrote', f'out/mix_{lang}.wav', 'lines:', len(dur))

for lang in (sys.argv[1:] or ['hi', 'ur']): mixdown(lang)
