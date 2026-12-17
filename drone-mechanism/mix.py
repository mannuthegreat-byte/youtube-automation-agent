"""Score + foley + English voice → out/mix_en.wav. All timing from events.json (exported from the page, timeline.js).
90 bpm, G major, chords G | Em | C | D, two bars each. Plucked and struck instruments only, synthesized here (no samples)."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, noise, norm, add, compress, limit, bp, hp, lp  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']; N = int((DUR + 2) * SR)
BEAT = 60 / 90; BAR = 4 * BEAT
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(7)
buf = lambda: np.zeros((N, 2))
ev = lambda k: [e for e in EV if e['type'] == k]
T = lambda k: ev(k)[0]['t']

# ── instruments
def marimba(m, v=1.0, d=1.0):
    f = mtof(m); x = t_(d)
    s = np.sin(2*np.pi*f*x)*np.exp(-x/.32) + .35*np.sin(2*np.pi*f*4*x)*np.exp(-x/.04) + .15*np.sin(2*np.pi*f*9.9*x)*np.exp(-x/.012)
    return s*np.minimum(1, x/.001)*v*.28
def glock(m, v=1.0):
    f = mtof(m); x = t_(2.0)
    return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.25) + .12*np.sin(2*np.pi*f*5.4*x)*np.exp(-x/.08))*np.exp(-x/.75)*np.minimum(1, x/.0008)*v*.18
def pluck(m, v=1.0, d=1.6):           # harp-like: bright attack, harmonics decaying faster as they go up
    f = mtof(m); x = t_(d); s = np.zeros_like(x)
    for h in range(1, 9): s += np.sin(2*np.pi*f*h*x + h)*np.exp(-x*(1.4 + .9*h))/h**1.1
    return s*np.minimum(1, x/.002)*v*.22
def pizz(m, v=1.0):
    f = mtof(m); x = t_(.9); s = np.zeros_like(x)
    for h in range(1, 6): s += np.sin(2*np.pi*f*h*x)*np.exp(-x*(4 + 3*h))/h
    return s*np.minimum(1, x/.004)*v*.42
def trem(m, d, v=1.0):                # tremolo strings, only for tension
    f = mtof(m); x = t_(d); ph = 2*np.pi*f*x + .004*f*np.sin(2*np.pi*5.2*x)
    s = sum(np.sin(h*ph)/h for h in range(1, 7))
    am = .55 + .45*np.abs(np.sin(2*np.pi*7.5*x))
    return lp(s, 2600)*am*np.sin(np.pi*np.minimum(1, x/d))**.8*v*.09

CH = [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]   # G Em C D
chord = lambda t: CH[int(t // (2*BAR)) % 4]
mus = buf()
hush0, gust, level, wrong, fixt = T('hush'), T('gust'), T('level'), T('wrong'), T('fix')
deep0, deep1 = 22.6, 27.4
def quiet(t): return hush0 - .05 <= t < gust + 1.2
nb = int(DUR / (BEAT/2))
for k in range(nb):
    t = k*BEAT/2
    if quiet(t) or t > 54.5: continue
    c = chord(t); bpos = k % 8          # eighth index in the bar
    deep = deep0 <= t < deep1
    # marimba: quarter notes from the start, an eighth-note figure once thrust joins (16.4)
    if t < 16.4:
        if bpos % 2 == 0: add(mus, marimba(c[(bpos//2) % 3] + 12, .7), t, 1, -.25)
    elif not deep:
        fig = [0, 2, 1, 2, 0, 2, 1, 2]
        add(mus, marimba(c[fig[bpos]] + 12 + (12 if bpos in (2, 6) else 0), .8 if bpos % 2 == 0 else .55), t, 1, -.25)
    elif bpos == 0: add(mus, marimba(c[0] + 12, .6), t, 1, -.25)
    # pizzicato bass from the cut (6.5)
    if t >= 6.5 and bpos in (0, 4) and not (wrong <= t < fixt): add(mus, pizz(c[0] - 12, .9), t, 1)
    # energy: harp-like arpeggio from 11.8
    if t >= 11.8 and not deep and bpos % 2 == 1: add(mus, pluck(c[(bpos//2) % 3] + 24, .55), t, 1, .3)
    # control: glockenspiel from 35.9, one note per half bar
    if t >= 35.9 and bpos in (0, 4): add(mus, glock(c[(k//4) % 3] + 24, .7), t, 1, .35)
# tension under "if all four spun clockwise", resolved on the fix
add(mus, trem(51, fixt - wrong + .3, 1.0), wrong, 1, -.2); add(mus, trem(58, fixt - wrong + .3, .8), wrong, 1, .2)
add(mus, pizz(43, 1.0), wrong, 1)
for n, dt in [(62, 0), (67, .12), (71, .24)]: add(mus, glock(n + 12, .8), fixt + dt, 1, .2)
# the gust: a low tremolo under it, then the levelling on a held chord
add(mus, trem(43, level - gust, .8), gust + .3, 1)
for n in (55, 59, 62, 69): add(mus, pluck(n + 12, .7, 3.0), level, 1, -.1); add(mus, marimba(n, .5, 1.6), level, 1, .1)
add(mus, glock(79, .9), level, 1, .3)
# ending: G add9, then a last low chord ringing out
for n, dt in [(43, 0), (55, .05), (62, .1), (69, .15), (71, .2), (74, .25)]: add(mus, pluck(n + 12, .8, 4.0), 54.0 + dt, 1, -.2 + .08*dt*10)
add(mus, glock(86, .7), 54.6, 1, .3); add(mus, pizz(31, 1.0), 54.0, 1)

# ── foley
fol = buf()
def swish(d=.9, f0=6000, f1=1800):
    x = t_(d); n = noise(d); s = np.zeros_like(x)
    for j, (a, b) in enumerate(zip(np.linspace(f0, f1, 8), np.linspace(f0, f1, 8)[1:])):
        sl = slice(int(j*len(x)/7), int((j+1)*len(x)/7)); s[sl] = bp(n, min(a, b), max(a, b))[sl]
    ring = np.sin(2*np.pi*2400*x)*np.exp(-x/.25)*.05
    return (s*np.sin(np.pi*x/d)**1.4*.55 + ring)
def click(v=1.0): x = t_(.05); return (hp(noise(.05), 3000)*np.exp(-x/.004) + .5*np.sin(2*np.pi*2100*x)*np.exp(-x/.01))*v*.25
def ctick(v=1.0): x = t_(.06); return (np.sin(2*np.pi*3100*x)*np.exp(-x/.007) + .4*bp(noise(.06), 1500, 6000)*np.exp(-x/.004) + .5*np.sin(2*np.pi*140*x)*np.exp(-x/.02))*v*.3
def air(d, lo=200, hi=1600, v=1.0): x = t_(d); return bp(noise(d), lo, hi)*np.sin(np.pi*x/d)**1.6*v*.5
DYEN = {'battery': ('pluck', 50), 'pdb': ('pluck', 57), 'arm0': ('mar', 67), 'arm1': ('mar', 71), 'arm2': ('mar', 74), 'arm3': ('mar', 79), 'ctrl': ('glock', 83)}
for e in EV:
    k, t = e['type'], e['t']
    if k == 'cut': add(fol, swish(1.2 if e['which'] == 'shell' else .7), t, .9 if e['which'] == 'shell' else .6, .1)
    elif k == 'dye':
        ins, n = DYEN[e['g']]; s = pluck(n, 1.0, 2.0) if ins == 'pluck' else marimba(n, 1.0, 1.2) if ins == 'mar' else glock(n, 1.0)
        add(fol, s, t, .8, {'battery': -.2, 'pdb': -.1}.get(e['g'], .25))
    elif k == 'label': add(fol, click(), t, .7, .3)
    elif k == 'coil': add(fol, ctick(), t, .9, -.15 + .15*e['k'])
    elif k in ('overcut', 'stackcut', 'sidecut'): add(fol, air(.5, 600, 4000, .5), t - .2, 1)
    elif k == 'gust': add(fol, air(3.2, 150, 1400, 1.6), t, 1, .6); add(fol, air(2.4, 800, 5000, .5), t + .2, 1, .4)
    elif k == 'credit':
        for j in range(3): add(fol, click(.7), t + j*.25, 1, -.3)
# motor hum: pitch follows the shown rate (log), quiet, out during the hush
cv = next(e for e in EV if e['type'] == 'curve' and e['name'] == 'hum')
r = np.array(cv['v']); tt = np.arange(len(r))*cv['dt']; ts = np.arange(N)/SR
rate = np.interp(ts, tt, r, right=r[-1])
f = 110*(rate/150.0)**.5; ph = 2*np.pi*np.cumsum(f)/SR
hum = (np.sin(ph) + .4*np.sin(2*ph) + .2*np.sin(3*ph))*(.4 + .6*np.clip(rate/150, 0, 1)**.5)
gate = np.ones(N); gate[int(hush0*SR):int((gust + .6)*SR)] = 0; gate = uniform_filter1d(gate, int(.25*SR))
hum = lp(hum, 900)*gate*.035
fol[:, 0] += hum; fol[:, 1] += hum
# silence for the hush: music and foley out, the gust is the first sound after it
g = np.ones(N); g[int(hush0*SR):int(gust*SR)] = 0; g = uniform_filter1d(g, int(.12*SR))
mus *= g[:, None]; fol *= g[:, None]       # (the gust's own foley starts at the gust, after the gate opens)

# ── voice + mix
vo = np.zeros(N)
for e in ev('vo'):
    x, sr = sf.read(os.path.join(HERE, 'voice', 'en', e['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); s = int(e['t']*SR); vo[s:s + len(x)] += x[:N - s]
vo = norm(compress(norm(vo, .9), thr=.2, ratio=3.5), .9)
act = uniform_filter1d((np.abs(vo) > .02).astype(float), int(.3*SR))
duck = 1 - .5*np.clip(act*4, 0, 1)                       # ~ −6 dB on top of the level below
rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 1e-4]**2))
mus = mus*(rms(vo)/rms(mus.mean(1))/3.16)                # music ~10 dB under the voice by RMS
mid = np.stack([bp(mus[:, c], 300, 4000) for c in (0, 1)], 1)
mus = mus - mid*(1 - duck)[:, None]*.6                   # give way in 300 Hz–4 kHz under speech
out = mus*duck[:, None] + fol*(.55 + .45*duck)[:, None] + vo[:, None]
out = np.stack([limit(out[:, 0], .9), limit(out[:, 1], .9)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix_en.wav'), out[:int(DUR*SR)], SR, subtype='PCM_24')
print('wrote out/mix_en.wav')
