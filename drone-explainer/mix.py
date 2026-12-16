"""Score + foley + Urdu voice → out/mix_ur.wav. Timing from events.json (exported from story.js)."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, compress, limit, whoosh, thump  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']; N = int((DUR + 1.5) * SR)
BEAT = .6
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(3)
def buf(): return np.zeros((N, 2))

# —— instruments (synthesized: acoustic-ish, light) ——
def kalimba(m, v=1.0):
    f = mtof(m); x = t_(1.6)
    s = np.sin(2 * np.pi * f * x) * np.exp(-x / .55) + .35 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x / .05) + .15 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x / .3)
    return s * np.minimum(1, x / .002) * v * .3
def marimba(m, v=1.0):
    f = mtof(m); x = t_(.9)
    s = np.sin(2 * np.pi * f * x) * np.exp(-x / .28) + .4 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x / .04) + .2 * np.sin(2 * np.pi * f * 10 * x) * np.exp(-x / .01)
    return s * np.minimum(1, x / .001) * v * .3
def shaker(v=1.0): return hp(noise(.09), 5000) * np.sin(np.pi * t_(.09) / .09) ** 2 * v * .07
def woodblock(v=1.0, f=900): x = t_(.12); return (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.3 * x)) * np.exp(-x / .025) * v * .3
def bongo(v=1.0, f=320): x = t_(.3); return np.sin(2 * np.pi * np.cumsum(f * (1 + .4 * np.exp(-x / .01))) / SR) * np.exp(-x / .09) * v * .35
def kick(v=1.0):
    x = t_(.35); f = 55 + 70 * np.exp(-x / .025); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .12) * v * .55
def bass(m, d=.55, v=1.0):
    x = t_(d); f = mtof(m); ph = 2 * np.pi * f * x
    s = np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph); return s * np.minimum(1, x / .005) * np.exp(-x / .3) * v * .32
def glock(m, v=1.0): f = mtof(m); x = t_(1.5); return (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x / .2)) * np.exp(-x / .6) * v * .22

# —— score: D major pentatonic, 100 BPM ——
D = 62
MOT = [D, D + 4, D + 7, D + 9, D + 12, D + 9, D + 7, D + 4]
music = buf()
SECT = [(0, 5.5, {'kal', 'shk'}), (5.5, 10.5, {'kal', 'shk', 'kick'}), (10.5, 17, {'kal', 'shk', 'kick', 'mar'}),
        (17, 22.5, {'kal', 'shk', 'kick', 'mar', 'bass'}), (22.5, 29, {'kal', 'shk', 'kick', 'mar', 'bass'}),
        (29, 37, {'kal', 'shk', 'kick', 'mar', 'bass', 'bongo'}), (37, 43, {'shk', 'bass'}),
        (43, 48, {'kal', 'shk', 'kick', 'bass'}), (48, 54.6, {'kal', 'shk', 'kick', 'mar', 'bass', 'bongo'})]
CH = [0, 0, 5, 7]   # I I IV V roots per bar
for t0, t1, L in SECT:
    n = int(round((t1 - t0) / (BEAT / 2)))
    for k in range(n):
        t = t0 + k * BEAT / 2
        if 38.2 <= t < 39.6: continue   # near-silence before the gyro's correction
        bar = int(t / (BEAT * 4)); root = D - 12 + CH[bar % 4]
        if 'shk' in L: add(music, shaker(1 if k % 2 else .6), t, 1, .35)
        if 'kick' in L and k % 4 == 0: add(music, kick(), t, 1)
        if 'kal' in L and k % 2 == 0: add(music, kalimba(MOT[(k // 2) % 8] + (12 if t >= 48 else 0) + CH[bar % 4] * 0), t, .9, -.3)
        if 'mar' in L and k % 4 == 2: add(music, marimba(root + 24 + 7), t, .8, .3)
        if 'bass' in L and k % 4 == 0: add(music, bass(root - 12), t, 1)
        if 'bongo' in L and k % 4 in (1, 3): add(music, bongo(.7, 320 if k % 8 < 4 else 260), t, 1, .4)
add(music, glock(D + 24, 1.0), 54.6, 1)

# —— foley ——
fol = buf()
def click(v=1.0): x = t_(.06); return (hp(noise(.06), 2500) * np.exp(-x / .006) + .6 * np.sin(2 * np.pi * 1700 * x) * np.exp(-x / .015)) * v * .5
def whine(v=1.0): x = t_(.9); f = 300 + 900 * (1 - np.exp(-x / .3)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / .9) * v * .06
def tick(v=1.0): x = t_(.04); return np.sin(2 * np.pi * 3200 * x) * np.exp(-x / .006) * v * .2
def gust(d): x = t_(d); n = noise(d); return bp(n, 200, 1400) * np.sin(np.pi * x / d) ** 1.5 * .45
def spin(d): x = t_(d); f = 120 + 260 * x / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) * .12 + bp(noise(d), 300, 2000) * .08 * np.sin(np.pi * x / d)
def fix(): return marimba(D + 19, 1.2) + np.pad(marimba(D + 26, 1.0), (int(.09 * SR), 0))[:int(.9 * SR)]
def ping(): return glock(D + 28, 1.1)
def note(n): return kalimba(MOT[n % 8] + 12, 1.1)
def burst(): s = whoosh(.5, 1.0); s[:int(.12 * SR)] += hp(noise(.12), 1500) * env_exp(.12, .02) * .6; return s
def hum(d, lvl=.03):   # prop hum bed
    x = t_(d); return (np.sin(2 * np.pi * 140 * x) * .5 + bp(noise(d), 120, 500)) * lvl * np.minimum(1, x / .5) * np.minimum(1, (d - x) / .5)
for e in EV:
    k, t = e['type'], e['t']
    if k == 'burst': add(fol, burst(), t, 1)
    elif k == 'click': add(fol, click(), t, 1, [-.3, .3][e['n'] % 2]); add(fol, thump(.3, 90), t, .5)
    elif k == 'whine': add(fol, whine(), t, 1)
    elif k == 'tick': add(fol, tick(), t, 1)
    elif k == 'whoosh': add(fol, hum(e['d'], .05), t, 1)
    elif k == 'spin': add(fol, spin(e['d']), t, 1)
    elif k == 'fix': add(fol, fix(), t, .8)
    elif k == 'rev': add(fol, hum(e['d'], .07), t, 1)
    elif k == 'gust': add(fol, gust(e['d']), t, 1, -.4)
    elif k == 'ping': add(fol, ping(), t, .8, .3)
    elif k == 'note': add(fol, note(e['n']), t, .8)
add(fol, hum(5.0, .035), 0, 1); add(fol, hum(DUR - 43, .03), 43, 1)
air = lp(noise(N / SR), 900) * .008   # light outdoor air
birds = np.zeros(N)
for bt in [1.2, 7.4, 15.8, 24.1, 31.0, 44.5, 50.2]:
    x = t_(.18); ch = np.sin(2 * np.pi * np.cumsum(3200 + 900 * np.sin(2 * np.pi * 22 * x)) / SR) * np.sin(np.pi * x / .18) * .012
    s = int(bt * SR); birds[s:s + len(ch)] += ch
fol[:, 0] += air + birds; fol[:, 1] += np.roll(air, 1201) + birds * .6

# —— voice + mix ——
vo = np.zeros(N)
for e in EV:
    if e['type'] != 'vo': continue
    x, sr = sf.read(os.path.join(HERE, 'voice', 'ur', e['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); s = int(e['t'] * SR); vo[s:s + len(x)] += x[:N - s]
vo = norm(compress(norm(vo, .9), thr=.2, ratio=4), .9)
act = uniform_filter1d((np.abs(vo) > .02).astype(float), int(.25 * SR))
duck = 1 - .6 * np.clip(act * 4, 0, 1)      # ~ −8 dB under the voice
rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 1e-4] ** 2))
mus = music * (rms(vo) / rms(music.mean(1)) / 3.16)
out = mus * duck[:, None] + fol * duck[:, None] ** .7 + vo[:, None]
out = np.stack([limit(out[:, 0], .9), limit(out[:, 1], .9)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix_ur.wav'), out[:int(DUR * SR)], SR, subtype='PCM_24')
print('wrote out/mix_ur.wav')
