"""Score + foley + narrator → out/mix_en.wav (Ep. 15). Cue times from events.json, narration starts from story.js.
96 bpm plucked score; each story has its own chord loop; the music waits for the hook and drops out on each moment of danger. All synthesized here."""
import json, os, re, sys
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, noise, norm, add, compress, limit, bp, hp, lp, step, creak, rumble, crash, thump, ding, pop, whoosh  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']; N = int((DUR + 2) * SR)
VO = [(m[0], float(m[1])) for m in re.findall(r"id: '(\w+)', t: ([\d.]+)", open(os.path.join(HERE, 'story.js')).read())]
BEAT = 60 / 96; BAR = 4 * BEAT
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


LOOPS = {'A': [[41, 45, 48], [45, 48, 52], [43, 47, 50], [48, 52, 55]],      # F Am G C
         'B': [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]],      # C Am F G
         'C': [[45, 48, 52], [43, 47, 50], [41, 45, 48], [40, 44, 47]],      # Am G F E
         'E': [[48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]]}
SEGS = [(k, float(v)) for k, v in re.findall(r"(\w): ([\d.]+)", re.search(r"SEG = \{([^}]*)\}", open(os.path.join(HERE, 'story.js')).read()).group(1))]
segof = lambda t: ([s for s, a in SEGS if t >= a] or ['A'])[-1]
HOOK = ev('musicStop')[0]['t'] + ev('musicStop')[0]['d']
QUIET = [(e['t'], e['t'] + e['d']) for e in ev('musicStop')]
sting = T('sting')
TUNE = [72, None, 76, None, 79, None, 76, 74, 72, None, 74, None, 76, None, None, None]
mus = buf()
for k in range(int(DUR / (BEAT/2))):
    t = k*BEAT/2
    if t < HOOK or any(a <= t < b for a, b in QUIET) or t >= sting - .05: continue
    sg = segof(t); c = LOOPS[sg][int(t // BAR) % 4]; e8 = k % 8
    if e8 in (0, 4): add(mus, pizz(c[0] - 12 if e8 == 0 else c[2] - 12, .9), t, 1)
    if e8 % 2 == 1: [add(mus, pluck(n + 12, .4), t + j*.006, 1, -.3 + .3*j) for j, n in enumerate(c)]
    if e8 in (2, 6): add(mus, wood(.6, 1100 if sg not in ('B', 'D') else 850), t, 1, .35)
    if sg in ('A', 'E'):
        n = TUNE[k % 16]
        if n: add(mus, glock(n, .5), t, 1, .25)
for j, n in enumerate([48, 55, 60, 64, 67, 72]): add(mus, pluck(n, .9, 2.5), sting + j*.03, 1, -.3 + .12*j)
add(mus, glock(84, .9), sting + .05, 1, .3); add(mus, pizz(36, 1.0), sting, 1)

fol = buf()
def ramp(x, a=.3): d = len(x)/SR; tt = np.arange(len(x))/SR; return x*np.minimum(1, tt/a)*np.minimum(1, (d - tt)/a)
def ambience(d, v=1.0): return ramp(lp(noise(d), 700)*.25 + bp(noise(d), 2000, 6000)*.04)*v*.25
def chirp(v=1.0):
    d = .18; x = t_(d); f = 3200 + 1600*np.sin(np.pi*x/d)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**2*v*.05
def yard(d, v=1.0):
    out = ambience(d, .8)
    for k in range(int(d/2.3)): s = chirp(.8); i = int((k*2.3 + rng.random())*SR); out[i:i + len(s)] += s[:len(out) - i]
    return out*v
def tape(v=1.0): d = .35; x = t_(d); return bp(noise(d), 1500, 6000)*(rng.random(len(x)) > .5)*np.sin(np.pi*x/d)*v*.3
def fan(d, v=1.0): x = t_(d); return ramp(np.sin(2*np.pi*50*x)*.3 + bp(noise(d), 300, 900)*(1 + .5*np.sin(2*np.pi*12*x))*.3, .3)*v*.25
def poof(v=1.0): d = .4; x = t_(d); return lp(noise(d), 1500)*np.exp(-x/.09)*v*.7
def clank(f=900, v=1.0): x = t_(.6); return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*2.7*x) + .4*np.sin(2*np.pi*f*4.1*x))*np.exp(-x/.12)*v*.2
def boing(v=1.0): d = .7; x = t_(d); f = 220 + 80*np.sin(2*np.pi*9*x)*np.exp(-x*4); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.25)*np.minimum(1, x/.005)*v*.25
def ding(v=1.0):
    out = np.zeros(int(1.4*SR))
    for j, m in enumerate([88, 84]):
        f = mtof(m); x = t_(.8); s = np.sin(2*np.pi*f*x)*np.exp(-x/.2)*np.minimum(1, x/.002)*.07
        i = int(j*.25*SR); out[i:i + len(s)] += s
    return out*v
def thud(v=1.0): d = .3; x = t_(d); return (lp(noise(d), 250)*.8 + np.sin(2*np.pi*90*x)*.5)*np.exp(-x/.05)*v*.8
def whoosh(v=1.0): d = .45; x = t_(d); return bp(noise(d), 600, 3000)*np.sin(np.pi*x/d)**2*v*.4
def gasp(v=1.0): d = .45; x = t_(d); return bp(noise(d), 700, 3500)*np.sin(np.pi*x/d)**1.5*np.minimum(1, x/.05)*v*.35
ss_ = lambda u: u*u*(3 - 2*u)
segv = lambda tt, a, b: np.clip((tt - a)/(b - a), 0, 1)
CUE = dict(re.findall(r"(\w+): ([\d.]+)", re.search(r"CUE = \{([^}]*)\}", open(os.path.join(HERE, 'story.js')).read()).group(1)))
CUE = {k: float(v) for k, v in CUE.items()}
def rate(tt):   # rotor speed 0..1, as main.js turns it
    return ss_(segv(tt, CUE['spinUp'], CUE['spinUp'] + 1.2))*(1 - .6*ss_(segv(tt, CUE['touch'] + 1, DUR)))
def rotor(t0, d, v=1.0):
    n = int(d*SR); tt = t0 + np.arange(n)/SR; r = rate(tt)
    ph = np.cumsum(3*7.2/(2*np.pi)*r)/SR; pulse = np.exp(-((ph % 1)*6))
    body = lp(noise(d)[:n], 220)*pulse*1.4 + bp(noise(d)[:n], 500, 1600)*pulse*.15
    return ramp(body*r, .3)*v*.5
def engine(t0, d, v=1.0):
    n = int(d*SR); tt = t0 + np.arange(n)/SR; r = rate(tt); x = np.arange(n)/SR
    f = 95 + 25*r; s = lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)), 800)*.12 + bp(noise(d)[:n], 2500, 6000)*.05
    return ramp(s*r, .2)*v*.5
def tailr(t0, d, v=1.0):
    n = int(d*SR); tt = t0 + np.arange(n)/SR; r = rate(tt); x = np.arange(n)/SR
    return ramp(bp(noise(d)[:n], 900, 2600)*(1 + .6*np.sin(2*np.pi*18*x))*r*.12, .4)*v
def wobble(d, v=1.0): x = t_(d); f = 300 + 120*np.sin(2*np.pi*1.5*x); return ramp(np.sin(2*np.pi*np.cumsum(f)/SR)*.06, .3)*v
def crank(d, v=1.0):
    out = np.zeros(int(d*SR))
    for k in range(int(d/.13)): s = clank(1500 + 200*(k % 2), .25); i = int(k*.13*SR); out[i:i + len(s)] += s[:len(out) - i]
    return out*v
def sputter(v=1.0):
    out = np.zeros(int(1.0*SR))
    for j in (0, .22, .5, .66):
        s = lp(noise(.12), 900)*np.exp(-t_(.12)/.03)*.9; i = int(j*SR); out[i:i + len(s)] += s
    return out*v
def bang(v=1.0): d = .7; x = t_(d); return (lp(noise(d), 600)*np.exp(-x/.12) + np.sin(2*np.pi*60*x)*np.exp(-x/.2)*.6)*v*.9
def updraft(d, v=1.0): x = t_(d); return ramp(bp(noise(d), 300, 1800)*(1 + .3*np.sin(2*np.pi*.7*x))*.3, .6)*v*.6
for e in EV:
    k, t = e['type'], e['t']; d = e.get('d', 0)
    if k == 'yard': add(fol, yard(d), t, 1)
    elif k == 'wind': add(fol, ambience(d, 1.4), t, 1)
    elif k == 'tape': add(fol, tape(), t, 1, .2)
    elif k == 'fan': add(fol, fan(d), t, 1)
    elif k == 'poof': add(fol, poof(), t, 1)
    elif k == 'clank': add(fol, clank(900, .8), t, 1, -.1)
    elif k == 'boing': add(fol, boing(), t, 1)
    elif k == 'rotor': add(fol, rotor(t, d), t, 1)
    elif k == 'engine': add(fol, engine(t, d), t, 1, -.2)
    elif k == 'tailr': add(fol, tailr(t, d), t, 1, -.3)
    elif k == 'whoosh': add(fol, whoosh(), t, 1, .2)
    elif k == 'wobble': add(fol, wobble(d), t, 1)
    elif k == 'crank': add(fol, crank(d), t, 1, .2)
    elif k == 'sputter': add(fol, sputter(), t, 1, -.3)
    elif k == 'bang': add(fol, bang(), t, 1)
    elif k == 'updraft': add(fol, updraft(d), t, 1)
    elif k == 'thud': add(fol, thud(), t, 1)
    elif k == 'chomp':
        d0 = .25; x = t_(d0); add(fol, bp(noise(d0), 1200, 6000)*(rng.random(len(x)) > .6)*np.exp(-x/.07)*.9, t, 1)
    elif k == 'twinkle':
        for j, n in enumerate([96, 100, 103, 100, 96, 100]):
            x = t_(.4); add(fol, np.sin(2*np.pi*mtof(n)*x)*np.exp(-x/.12)*.05, t + j*.35, 1, .3*(-1)**j)
    elif k == 'gasp': add(fol, gasp(), t, 1)
    elif k == 'ding': add(fol, ding(), t, 1, .3)
    elif k in ('tick', 'pop', 'banner'): add(fol, pop(.5), t, .6)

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
