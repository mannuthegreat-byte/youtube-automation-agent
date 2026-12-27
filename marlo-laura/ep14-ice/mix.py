"""Score + foley + narrator → out/mix_en.wav (Ep. 14). Cue times from events.json, narration starts from story.js.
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
def clank(f=900, v=1.0): x = t_(.6); return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*2.7*x) + .4*np.sin(2*np.pi*f*4.1*x))*np.exp(-x/.12)*v*.2
def snap(v=1.0): x = t_(.05); return hp(noise(.05), 2500)*np.exp(-x/.006)*v*.8
def ramp(x, a=.3): d = len(x)/SR; tt = np.arange(len(x))/SR; return x*np.minimum(1, tt/a)*np.minimum(1, (d - tt)/a)
def ambience(d, v=1.0): return ramp(lp(noise(d), 700)*.25 + bp(noise(d), 2000, 6000)*.04)*v*.25
def chirp(v=1.0):
    d = .18; x = t_(d); f = 3200 + 1600*np.sin(np.pi*x/d)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**2*v*.05
def ping(v=1.0, f=2100):
    x = t_(.7); return (np.sin(2*np.pi*f*x) + .3*np.sin(2*np.pi*f*1.5*x))*np.exp(-x/.18)*np.minimum(1, x/.003)*v*.12
def gasp(v=1.0): d = .45; x = t_(d); return bp(noise(d), 700, 3500)*np.sin(np.pi*x/d)**1.5*np.minimum(1, x/.05)*v*.35
def chime(ns, v=1.0, gap=.09):
    out = np.zeros(int((len(ns)*gap + 1)*SR))
    for j, m in enumerate(ns):
        f = mtof(m); x = t_(.8); s = np.sin(2*np.pi*f*x)*np.exp(-x/.2)*np.minimum(1, x/.002)*v*.1
        i = int(j*gap*SR); out[i:i + len(s)] += s
    return out
def hum(d, v=1.0): return ramp(lp(noise(d), 180)*.6 + bp(noise(d), 300, 800)*.05)*v*.15
def bike(d, v=1.0):
    x = t_(d); tick = (np.sin(2*np.pi*14*x) > .9).astype(float)
    return ramp(hp(noise(d), 4000)*tick*.3 + lp(noise(d), 300)*.2)*v*.3
def bark(v=1.0):
    out = np.zeros(int(.7*SR))
    for j in (0, .3):
        d = .16; x = t_(d); f = 520*np.exp(-x*3)
        s = (np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4 + bp(noise(d), 500, 2000))*np.sin(np.pi*x/d)*.4
        i = int(j*SR); out[i:i + len(s)] += lp(s, 2500)
    return out*v
def bell(v=1.0):
    x = t_(1.0); f = 2600; return (np.sin(2*np.pi*f*x) + .5*np.sin(2*np.pi*f*2.4*x))*np.exp(-x/.25)*v*.1
def lock(v=1.0):
    out = np.zeros(int(.7*SR)); a = clank(1800, .6); out[:len(a)] += a; b = snap(.7); i = int(.12*SR); out[i:i + len(b)] += b; return out*v
def keyj(v=1.0):
    out = np.zeros(int(1.0*SR))
    for j in (0, .07, .16, .22): s = clank(3200 + 800*j, .25); i = int(j*SR); out[i:i + len(s)] += s
    return out*v
def mwhum(d, v=1.0): x = t_(d); return ramp(np.sin(2*np.pi*120*x)*.35 + np.sin(2*np.pi*240*x)*.15 + lp(noise(d), 500)*.25, .15)*v*.3
def crunchy(v=1.0):
    d = .25; x = t_(d); return bp(noise(d), 800, 5000)*(rng.random(len(x)) < .25)*np.exp(-x/.08)*v*.9
def sizzle(d, v=1.0): x = t_(d); return ramp(hp(noise(d), 3500)*(rng.random(len(x)) < .4), .1)*np.exp(-x/(d*.6))*v*.3
def brr(v=1.0): d = .8; x = t_(d); return lp(np.sign(np.sin(2*np.pi*90*x)), 1200)*(1 + np.sin(2*np.pi*14*x))*np.sin(np.pi*x/d)*v*.08
def zap(v=1.0): d = .6; x = t_(d); f = 1400*np.exp(-x*3) + 300; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.25)*v*.12
def boing(v=1.0): d = .7; x = t_(d); f = 220 + 80*np.sin(2*np.pi*9*x)*np.exp(-x*4); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.25)*np.minimum(1, x/.005)*v*.25
def mbeep(v=1.0): d = .16; x = t_(d); return np.sin(2*np.pi*2000*x)*np.minimum(1, x/.005)*np.minimum(1, (d - x)/.01)*v*.1
def cabin(d, v=1.0): return ramp(lp(noise(d), 220)*.55 + lp(noise(d), 900)*.08, .4)*v*.5
def earpop(v=1.0, soft=0): d = .12; x = t_(d); return (np.sin(2*np.pi*(260 - 900*x)*x)*np.exp(-x/.025))*v*(.35 if soft else .8)
def gulp(v=1.0): d = .25; x = t_(d); f = 160 + 220*np.sin(np.pi*x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**2*v*.35
def hiss(d, v=1.0): return ramp(hp(noise(d), 2500)*.3, .15)*v*.5
def wrapper(v=1.0): d = .45; x = t_(d); return hp(noise(d), 3000)*(np.random.default_rng(3).random(len(x)) > .85)*v*.35
def ding(v=1.0): return chime([88, 84], .7, .25)*v*.6
def blip(v=1.0): x = t_(.12); return np.sin(2*np.pi*1800*x)*np.exp(-x/.04)*v*.12
def zipper(v=1.0): d = .4; x = t_(d); return hp(noise(d), 2500)*(np.sin(2*np.pi*90*x) > 0)*np.sin(np.pi*x/d)*v*.25
def road(d, v=1.0): return ramp(lp(noise(d), 300)*.5 + bp(noise(d), 400, 1200)*.06, .4)*v*.45
def squeal(v=1.0): d = .55; x = t_(d); f = 2300 + 120*np.sin(2*np.pi*7*x); return (np.sin(2*np.pi*np.cumsum(f)/SR)*.6 + bp(noise(d), 1800, 3500)*.5)*np.sin(np.pi*x/d)**.7*v*.12
def horn(v=1.0): d = .4; x = t_(d); return lp(np.sign(np.sin(2*np.pi*420*x)) + np.sign(np.sin(2*np.pi*520*x)), 2500)*np.minimum(1, x/.01)*np.minimum(1, (d - x)/.04)*v*.06
def thud(v=1.0): d = .3; x = t_(d); return (lp(noise(d), 250)*.8 + np.sin(2*np.pi*90*x)*.5)*np.exp(-x/.05)*v*.8
def whoosh(v=1.0): d = .45; x = t_(d); return bp(noise(d), 600, 3000)*np.sin(np.pi*x/d)**2*v*.4
def creak(v=1.0): d = .5; x = t_(d); f = 140 + 60*np.sin(2*np.pi*3*x); return lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)), 900)*np.sin(np.pi*x/d)*v*.05
def crunch(v=1.0): d = .18; x = t_(d); return bp(noise(d), 1500, 6000)*(np.random.default_rng(5).random(len(x)) > .7)*np.exp(-x/.06)*v*.35
for e in EV:
    k, t = e['type'], e['t']; d = e.get('d', 0)
    if k == 'cabin': add(fol, cabin(d), t, 1)
    elif k == 'studio': add(fol, hum(d, .6), t, 1)
    elif k == 'earpop': add(fol, earpop(1, e.get('soft', 0)), t, 1, -.2)
    elif k == 'ding': add(fol, ding(), t, 1, .3)
    elif k == 'muffle': pass
    elif k == 'road': add(fol, road(d), t, 1)
    elif k == 'wind': add(fol, ambience(d, 1.2), t, 1)
    elif k == 'thud': add(fol, thud(), t, 1)
    elif k == 'whoosh': add(fol, whoosh(), t, 1, .2)
    elif k == 'creak': add(fol, creak(), t, 1, -.2)
    elif k == 'crunch': add(fol, crunch(.6), t, .8, -.1)
    elif k == 'squeal': add(fol, squeal(), t, 1, .2)
    elif k == 'horn': add(fol, horn(), t, 1, -.3)
    elif k == 'gulp': add(fol, gulp(), t, 1)
    elif k == 'hiss': add(fol, hiss(d), t, 1)
    elif k == 'wrapper': add(fol, wrapper(), t, 1, .3)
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
