"""Score + foley + narrator → out/mix_en.wav (Ep. 4). Cue times from events.json, narration starts from story.js.
98 bpm plucked score; each story has its own chord loop; the music waits for the hook and drops out on each moment of danger. All synthesized here."""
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
BEAT = 60 / 98; BAR = 4 * BEAT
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


LOOPS = {'A': [[45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50]],      # Am F C G
         'B': [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]],      # C G Am F
         'C': [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],      # Dm Bb C A
         'E': [[48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]]}
SEGS = [(k, float(v)) for k, v in re.findall(r"(\w): ([\d.]+)", re.search(r"SEG = \{([^}]*)\}", open(os.path.join(HERE, 'story.js')).read()).group(1))]
segof = lambda t: [s for s, a in SEGS if t >= a][-1]
HOOK = [e for e in EV if e['type'] == 'hum'][0]['t']
QUIET = [(e['t'], e['t'] + e['d']) for e in ev('musicStop')]
sting = T('sting')
TUNE = [76, None, 72, None, 74, 76, None, 72, 69, None, 71, None, 72, None, None, None]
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
def bp_noise(d, lo, hi, v): x = t_(d); return bp(noise(d), lo, hi)*np.minimum(1, x/.2)*np.minimum(1, (d - x)/.2)*v
def crackle(d, v=1.0):
    x = t_(d); n = noise(d); pops = (rng.random(len(x)) < .0015).astype(float); s = hp(n*.15 + uniform_filter1d(pops, 30)*8*n, 1500)
    return s*np.minimum(1, x/.3)*np.minimum(1, (d - x)/.3)*v*.25
def fwoomp(v=1.0): d = 1.4; x = t_(d); return (lp(noise(d), 900)*np.exp(-x/.35) + .6*np.sin(2*np.pi*(70 + 60*np.exp(-x*4))*x)*np.exp(-x/.3))*np.minimum(1, x/.015)*v*.9
def beep(f=2900, v=1.0, d=.18): x = t_(d); return np.sign(np.sin(2*np.pi*f*x))*np.minimum(1, x/.005)*np.minimum(1, (d - x)/.01)*v*.06
def clank(f=900, v=1.0): x = t_(.6); return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*2.7*x) + .4*np.sin(2*np.pi*f*4.1*x))*np.exp(-x/.12)*v*.2
def buzz(d, v=1.0): x = t_(d); s = np.sign(np.sin(2*np.pi*120*x))*.3 + hp(noise(d), 3000)*(rng.random(len(x)) < .3); return lp(s, 6000)*np.minimum(1, x/.05)*np.minimum(1, (d - x)/.2)*v*.12
def drone(d, v=1.0): x = t_(d); s = sum(np.sin(2*np.pi*f*x + f)*a for f, a in ((55, 1), (82.4, .5), (110.5, .3))); return s*np.minimum(1, x/.6)*np.minimum(1, (d - x)/.3)*v*.15
def snap(v=1.0): x = t_(.05); return hp(noise(.05), 2500)*np.exp(-x/.006)*v*.8
def cricket(v=1.0): d = .25; x = t_(d); return np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*30*x) > 0)*np.sin(np.pi*x/d)*v*.03
def snore(v=1.0): d = .9; x = t_(d); return lp(noise(d), 400)*(1 + .8*np.sin(2*np.pi*28*x))*np.sin(np.pi*x/d)**2*v*.25
def fallwind(d, v=1.0): x = t_(d); return bp(noise(d), 300, 2500)*np.minimum(1, x/d)**1.5*np.minimum(1, (d - x)/.05)*v*.4
def hum(d, v=1.0): x = t_(d); return (np.sin(2*np.pi*60*x) + .4*np.sin(2*np.pi*120*x) + .2*lp(noise(d), 300))*np.minimum(1, x/.4)*np.minimum(1, (d - x)/.4)*v*.05
def chime(v=1.0): return (glock(84, 1.0) + np.concatenate([np.zeros(int(.25*SR)), glock(79, 1.0)])[:len(glock(84, 1.0))])*v*2
def bell(v=1.0): x = t_(.6); return (np.sin(2*np.pi*1400*x) + .5*np.sin(2*np.pi*2800*x))*(np.sin(2*np.pi*22*x) > 0)*np.exp(-x/.25)*v*.15
def whirr(d, v=1.0): x = t_(d); f = 200 + 900*(x/d)**2; return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.minimum(1, (d - x)/.1)*v*.05
def screech(d, v=1.0): x = t_(d); return (bp(noise(d), 2500, 7000)*.6 + .4*np.sin(2*np.pi*(3200 + 300*np.sin(2*np.pi*7*x))*x))*np.minimum(1, x/.03)*np.minimum(1, (d - x)/.3)*v*.25
for e in EV:
    k, t = e['type'], e['t']; d = e.get('d', 0)
    if k == 'step': add(fol, step(.4), t, .6)
    elif k == 'snap': add(fol, clank(400, 1.2), t, 1); add(fol, snap(1.0), t, 1)
    elif k == 'fall': add(fol, fallwind(d), t, 1)
    elif k == 'rattle':
        for j in np.arange(0, d - .3, .13): add(fol, clank(float(rng.uniform(900, 2400)), .12), t + j, 1, float(rng.uniform(-.5, .5)))
    elif k == 'whoosh': add(fol, whoosh(.7), t, 1)
    elif k == 'freeze': add(fol, bp_noise(.4, 3000, 9000, .2), t, 1)
    elif k == 'hum': add(fol, hum(d), t, 1)
    elif k == 'ding': add(fol, chime(.6), t, 1, .2)
    elif k == 'thud': add(fol, thump(1.0, 60), t, 1); add(fol, crash(.6), t, .8)
    elif k == 'float': add(fol, drone(d, .7), t, 1)
    elif k == 'creak': add(fol, creak(.5), t, .8)
    elif k == 'whirr': add(fol, whirr(d), t, 1, .3)
    elif k == 'clack': add(fol, clank(1200, .9), t, 1, .3)
    elif k == 'screech': add(fol, screech(d), t, 1); add(fol, crackle(d, 1.0), t, 1)
    elif k == 'jolt': add(fol, thump(1.0, 80), t, 1); add(fol, clank(600, .6), t, 1)
    elif k == 'flicker': add(fol, buzz(d, .6), t, 1)
    elif k == 'strain':
        for j in np.arange(0, d, .45): add(fol, bp_noise(.3, 200, 1500, .25), t + j, 1, -.3)
    elif k == 'bell': add(fol, bell(1.0), t, 1, .3)
    elif k == 'sitdown': add(fol, thump(.5, 120), t, 1)
    elif k == 'doors': add(fol, bp_noise(.8, 400, 2500, .15), t, 1, -.4)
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
