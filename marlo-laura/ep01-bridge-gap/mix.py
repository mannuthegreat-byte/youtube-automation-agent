"""Score + foley + narrator → out/mix_en.wav. Cue times from events.json (exported from the page), narration starts from story.js.
100 bpm, C major, C | Am | F | G one bar each: pizzicato bass, plucked off-beat chords, woodblock, a little glockenspiel tune.
The music stops dead when the bridge starts to rumble and comes back for the explanation. Everything synthesized here."""
import json, os, re, sys
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, noise, norm, add, compress, limit, bp, hp, lp, step, creak, rumble, crash, thump, ding, pop, whoosh  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']; N = int((DUR + 2) * SR)
VO = [(m[0], float(m[1])) for m in re.findall(r"id: '(s\d+)', t: ([\d.]+)", open(os.path.join(HERE, 'story.js')).read())]
BEAT = 60 / 100; BAR = 4 * BEAT
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(3)
buf = lambda: np.zeros((N, 2))
ev = lambda k: [e for e in EV if e['type'] == k]
T = lambda k: ev(k)[0]['t']

def pizz(m, v=1.0):
    f = mtof(m); x = t_(.8); s = sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(5 + 3*h))/h for h in range(1, 6))
    return s*np.minimum(1, x/.004)*v*.45
def pluck(m, v=1.0, d=.9):
    f = mtof(m); x = t_(d); s = sum(np.sin(2*np.pi*f*h*x + h)*np.exp(-x*(3 + 1.6*h))/h**1.2 for h in range(1, 8))
    return s*np.minimum(1, x/.002)*v*.2
def glock(m, v=1.0):
    f = mtof(m); x = t_(1.6)
    return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.25))*np.exp(-x/.6)*np.minimum(1, x/.0008)*v*.17
def wood(v=1.0, f=1100):
    x = t_(.08); return (np.sin(2*np.pi*f*x)*np.exp(-x/.018) + .3*bp(noise(.08), 800, 3000)*np.exp(-x/.005))*v*.3

CH = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]        # C Am F G
TUNE = [76, None, 79, 76, 74, None, 72, None, 69, None, 72, 74, 72, None, None, None]   # glock, eighths over two bars
stop, back, sting = T('musicStop'), T('musicBack'), T('sting')
mus = buf()
for k in range(int(DUR / (BEAT/2))):
    t = k*BEAT/2
    if stop - .02 <= t < back or t >= sting - .05: continue
    c = CH[int(t // BAR) % 4]; e8 = k % 8
    soft = back <= t < 38.6                                 # explanation: lighter
    if e8 in (0, 4): add(mus, pizz(c[0] - 12 if e8 == 0 else c[2] - 12, .9), t, 1)
    if e8 % 2 == 1 and not soft:
        for j, n in enumerate(c): add(mus, pluck(n + 12, .45), t + j*.006, 1, -.3 + .3*j)
    if e8 in (2, 6) and not soft: add(mus, wood(.7), t, 1, .35)
    if (t >= 10.8 and t < stop) or t >= 38.6 or soft:
        n = TUNE[k % 16]
        if n: add(mus, glock(n, .55 if not soft else .45), t, 1, .25)
# tension for the build-up: a low pizz pulse speeding up under the rumble is left to the foley; the sting at the end
for j, n in enumerate([48, 55, 60, 64, 67, 72]): add(mus, pluck(n, .9, 2.5), sting + j*.03, 1, -.3 + .12*j)
add(mus, glock(84, .9), sting + .05, 1, .3); add(mus, pizz(36, 1.0), sting, 1)

# ── foley
fol = buf()
def scrape(v=1.0): d = .3; x = t_(d); return bp(noise(d), 1500, 5000)*np.sin(np.pi*x/d)**2*v*.25
def glop(v=1.0):
    d = .5; x = t_(d); f = 260*np.exp(-x*3) + 90; s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.15)
    return (s + .3*lp(noise(d), 600)*np.exp(-x/.1))*v*.5
def pourloop(d): x = t_(d); return lp(noise(d), 700)*(.6 + .4*np.sin(2*np.pi*7*x))*np.minimum(1, x/.1)*np.minimum(1, (d - x)/.15)*.18
def chirp(v=1.0):
    d = .12; x = t_(d); f = 3200 + 1600*np.sin(np.pi*x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**2*v*.05
def cicadas(d):
    x = t_(d); n = bp(noise(d), 4500, 8000); am = (.5 + .5*np.sin(2*np.pi*42*x))*(.6 + .4*np.sin(2*np.pi*.4*x))
    return n*am*np.minimum(1, x/1.0)*np.minimum(1, (d - x)/.3)*.06
def wind(d):
    x = t_(d); n = bp(noise(d), 300, 1400); return n*(.5 + .5*np.sin(2*np.pi*.35*x + 1))*np.minimum(1, x/.5)*np.minimum(1, (d - x)/.3)*.35
def boing(v=1.0):
    d = .7; x = t_(d); f = 180 + 120*np.exp(-x*4)*np.sin(2*np.pi*9*x); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.3)*v*.3
def jack(d):
    x = t_(d); hits = (np.sin(2*np.pi*22*x) > .3).astype(float); hits = uniform_filter1d(hits, 40)
    return (bp(noise(d), 700, 4500)*.8 + .5*np.sin(2*np.pi*90*x))*hits*np.minimum(1, (d - x)/.05)*.32
for e in EV:
    k, t = e['type'], e['t']
    if k == 'step': add(fol, step(.55 if e['who'] == 'm' else .5), t, .7, -.1 if e['who'] == 'm' else .15)
    elif k == 'pop': add(fol, pop(.6), t, .7)
    elif k == 'hand': add(fol, scrape(.6), t, .8)
    elif k == 'ding': add(fol, ding(.6), t, .6, .2)
    elif k == 'glop': add(fol, glop(), t, 1); add(fol, pourloop(T('pourEnd') - t), t, 1)
    elif k == 'pourEnd': add(fol, glop(.7), t, .8)
    elif k == 'scrape': add(fol, scrape(.8), t, .7, -.1)
    elif k == 'point': add(fol, pluck(79, .6), t, .7, .2)
    elif k == 'summer': add(fol, cicadas(stop - t), t, 1)
    elif k == 'arrow': add(fol, whoosh(.4, .7), t, .8)
    elif k == 'label': add(fol, pop(.5), t, .6)
    elif k == 'rumble': add(fol, rumble(e['d'], 1.2), t, 1)
    elif k == 'creak': add(fol, creak(1.0), t, .9, float(rng.uniform(-.3, .3)))
    elif k == 'crack': add(fol, crash(1.0), t, 1); add(fol, thump(1.0, 55), t, 1)
    elif k == 'bulge': add(fol, rumble(e['d'] + .4, 1.4), t, 1)
    elif k == 'launch': add(fol, thump(.9, 80), t, 1)
    elif k == 'whoosh': add(fol, whoosh(.45, .9), t, 1)
    elif k == 'thud': add(fol, thump(1.2, 60), t, 1)
    elif k == 'boing': add(fol, boing(), t, 1)
    elif k == 'summerDia': add(fol, glock(84, .6), t, .7)
    elif k == 'winterDia': add(fol, wind(38.6 - t), t, 1)
    elif k == 'jack': add(fol, jack(e['d']), t, 1)
    elif k == 'hop': add(fol, whoosh(.3, .4), t, .6)
    elif k == 'land': add(fol, step(.8), t, .9)
for t in np.arange(.3, 16.4, .9):
    if rng.random() < .55:
        for j in range(int(rng.integers(2, 4))): add(fol, chirp(), t + j*.13, 1, float(rng.uniform(-.6, .6)))
for t in np.arange(38.8, DUR - .5, 1.1):
    if rng.random() < .5: add(fol, chirp(.8), t, 1, float(rng.uniform(-.6, .6)))

# ── narrator + mix
vo = np.zeros(N)
for i, t in VO:
    x, sr = sf.read(os.path.join(HERE, 'voice', 'en', i + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); s = int(t*SR); vo[s:s + len(x)] += x[:N - s]
vo = norm(compress(norm(vo, .9), thr=.2, ratio=3.5), .9)
act = uniform_filter1d((np.abs(vo) > .02).astype(float), int(.3*SR))
duck = 1 - .45*np.clip(act*4, 0, 1)
rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 1e-4]**2))
mus = mus*(rms(vo)/rms(mus.mean(1))/3.16)
# effects: tame the peaks, then sit them ~12 dB under the voice by RMS, and duck them harder while the narrator speaks
fol = np.stack([compress(fol[:, c], thr=.08, ratio=4) for c in (0, 1)], 1)
fol = fol*(rms(vo)/rms(fol.mean(1))/4.0)
fol = np.stack([limit(fol[:, c], .3) for c in (0, 1)], 1)          # no effect peaks above about −10 dBFS
fduck = 1 - .55*np.clip(act*4, 0, 1)
out = mus*duck[:, None] + fol*fduck[:, None] + vo[:, None]
out = np.stack([limit(out[:, 0], .9), limit(out[:, 1], .9)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix_en.wav'), out[:int(DUR*SR)], SR, subtype='PCM_24')
print('wrote out/mix_en.wav')
