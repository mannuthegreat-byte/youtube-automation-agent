"""Score + foley + narrator → out/mix_en.wav (Ep. 17). Cue times from events.json, narration starts from story.js.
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
         'E': [[45, 48, 52], [41, 45, 48], [40, 44, 47], [45, 48, 52]],
         'D': [[48, 52, 55], [43, 47, 50], [41, 45, 48], [43, 47, 50]],
         'F': [[48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]]}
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
    if sg in ('A', 'F'):
        n = TUNE[k % 16]
        if n: add(mus, glock(n, .5), t, 1, .25)
for j, n in enumerate([48, 55, 60, 64, 67, 72]): add(mus, pluck(n, .9, 2.5), sting + j*.03, 1, -.3 + .12*j)
add(mus, glock(84, .9), sting + .05, 1, .3); add(mus, pizz(36, 1.0), sting, 1)

fol = buf()
def ramp(x, a=.3): d = len(x)/SR; tt = np.arange(len(x))/SR; return x*np.minimum(1, tt/a)*np.minimum(1, (d - tt)/a)
def hum(d, v=1.0): x = t_(d); return ramp(np.sin(2*np.pi*60*x)*.06 + np.sin(2*np.pi*120*x)*.04 + lp(noise(d), 250)*.06, .4)*v
def door(v=1.0): d = .5; x = t_(d); return (lp(noise(d), 900)*np.exp(-x/.08)*.5 + bp(noise(d), 2000, 5000)*np.exp(-((x - .05)/.03)**2)*.2)*v
def shut(v=1.0): x = t_(.5); return (lp(noise(.5), 400)*np.exp(-x/.04) + np.sin(2*np.pi*90*x)*np.exp(-x/.08)*.5)*v
def poofS(v=1.0, d=.4): x = t_(d); return lp(noise(d), 1500)*np.exp(-x/(d/4))*v*.7
def clunk(v=1.0): x = t_(.6); return (np.sin(2*np.pi*70*x)*np.exp(-x/.12) + lp(noise(.6), 600)*np.exp(-x/.05))*v*.8
def clink(v=1.0):
    out = np.zeros(int(.8*SR))
    for j, f in enumerate([2600, 3300, 2900]): x = t_(.4); s = np.sin(2*np.pi*f*x)*np.exp(-x/.08)*.15; i = int(j*.09*SR); out[i:i + len(s)] += s
    return out*v
def tick(d, v=1.0):
    out = np.zeros(int(d*SR))
    for k in range(int(d/.06)): x = t_(.02); s = bp(noise(.02), 2000, 6000)*np.exp(-x/.004)*.5; i = int(k*.06*SR); out[i:i + len(s)] += s[:len(out) - i]
    return out*v
def slurp(v=1.0): d = .6; x = t_(d); return bp(noise(d), 500, 2500)*(np.sin(2*np.pi*14*x) > 0)*np.sin(np.pi*x/d)*v*.3
def yuck(v=1.0): d = .5; x = t_(d); f = 220 - 80*x; return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/d)*v*.05
def drip(v=1.0): x = t_(.3); f = 900 + 1400*x/.3; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.06)*v*.25
def squeak(v=1.0): d = .22; x = t_(d); f = 1400 + 500*np.sin(np.pi*x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)*v*.15
def splash(v=1.0): d = .7; x = t_(d); return (lp(noise(d), 2500)*np.exp(-x/.12) + bp(noise(d), 1500, 6000)*np.exp(-x/.25)*.4)*v*.6
def bubbles(d, v=1.0):
    out = np.zeros(int(d*SR))
    for k in range(int(d*10)):
        dd = .06; x = t_(dd); f = 600 + 900*rng.random() + 2000*x; s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/dd)*.12; i = int(rng.random()*(d - .1)*SR); out[i:i + len(s)] += s
    return out*v
def whooshS(v=1.0): d = .8; x = t_(d); return bp(noise(d), 400, 2500)*np.sin(np.pi*x/d)**2*v*.35
def fizzle(v=1.0): d = 1.0; x = t_(d); return hp(noise(d), 2500)*np.exp(-x/.35)*v*.25
def clank(v=1.0): x = t_(.8); f = 300; return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*2.7*x))*np.exp(-x/.2)*v*.2
def sizzle(d, v=1.0): return ramp(hp(noise(d), 3000)*(rng.random(int(d*SR)) > .5)*.3, .2)*v
def hiss(d, v=1.0): return ramp(hp(noise(d), 2000)*.35, .05)*v
def sparkle(v=1.0):
    out = np.zeros(int(1.2*SR))
    for j, m in enumerate([84, 88, 91, 96]): x = t_(.5); s = np.sin(2*np.pi*mtof(m)*x)*np.exp(-x/.15)*.06; i = int(j*.08*SR); out[i:i + len(s)] += s
    return out*v
def crackle(d, v=1.0):
    out = np.zeros(int(d*SR))
    for k in range(int(d*25)): x = t_(.01); s = hp(noise(.01), 3000)*np.exp(-x/.002)*.4; i = int(rng.random()*(d - .02)*SR); out[i:i + len(s)] += s
    return out*v
def squawk(v=1.0):
    out = np.zeros(int(.7*SR))
    for j in (0, .25):
        d = .18; x = t_(d); f = 700 + 300*np.sin(np.pi*x/d); s = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/d)*.06; i = int(j*SR); out[i:i + len(s)] += s
    return out*v
def click(v=1.0): x = t_(.05); return bp(noise(.05), 1500, 5000)*np.exp(-x/.005)*v*.6
def drips(d, v=1.0):
    out = np.zeros(int(d*SR))
    for k in range(int(d*5)): s = drip(.7); i = int((k*.2 + .05*rng.random())*SR); out[i:i + len(s)] += s[:len(out) - i]
    return out*v
def boing(v=1.0): d = .6; x = t_(d); f = 180 + 120*np.sin(2*np.pi*8*x)*np.exp(-x/.2); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.25)*v*.3
def dingS(v=1.0):
    out = np.zeros(int(1.4*SR))
    for j, m in enumerate([88, 84]):
        x = t_(.8); s = np.sin(2*np.pi*mtof(m)*x)*np.exp(-x/.2)*np.minimum(1, x/.002)*.07; i = int(j*.25*SR); out[i:i + len(s)] += s
    return out*v
for e in EV:
    k, t = e['type'], e['t']; d = e.get('d', 0)
    if k == 'hum': add(fol, hum(d), t, 1)
    elif k == 'humLoud': add(fol, hum(d, 2.5), t, 1)
    elif k == 'door': add(fol, door(), t, 1)
    elif k == 'doorShut': add(fol, shut(), t, 1)
    elif k == 'poofBig': add(fol, poofS(1.2, .8), t, 1)
    elif k == 'poof': add(fol, poofS(), t, 1)
    elif k == 'clunk': add(fol, clunk(), t, 1)
    elif k == 'clink': add(fol, clink(), t, 1)
    elif k == 'tick': add(fol, tick(d), t, 1, .3)
    elif k == 'slurp': add(fol, slurp(), t, 1)
    elif k == 'yuck': add(fol, yuck(), t, 1)
    elif k == 'drip': add(fol, drip(), t, 1)
    elif k == 'squeak': add(fol, squeak(), t, 1, -.2)
    elif k == 'splash': add(fol, splash(), t, 1)
    elif k == 'bubbles': add(fol, bubbles(d), t, 1)
    elif k == 'whoosh': add(fol, whooshS(), t, 1)
    elif k == 'fizzle': add(fol, fizzle(), t, 1)
    elif k == 'clank': add(fol, clank(), t, 1, -.2)
    elif k == 'sizzle': add(fol, sizzle(d), t, 1)
    elif k == 'hiss': add(fol, hiss(d), t, 1)
    elif k == 'sparkle': add(fol, sparkle(), t, 1, .3)
    elif k == 'crackle': add(fol, crackle(d), t, 1)
    elif k == 'squawk': add(fol, squawk(), t, 1, -.2)
    elif k == 'click': add(fol, click(), t, 1)
    elif k == 'drips': add(fol, drips(d), t, 1)
    elif k == 'boing': add(fol, boing(), t, 1)
    elif k == 'ding': add(fol, dingS(), t, 1, .3)
    elif k in ('pop', 'banner'): add(fol, pop(.5), t, .6)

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
