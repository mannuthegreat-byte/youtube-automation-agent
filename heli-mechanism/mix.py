"""Score + foley + English voice → out/mix_en.wav. All timing from events.json (exported from the page, timeline.js).
96 bpm, D major, chords D | Bm | G | A, two bars each. Plucked and struck instruments only, synthesized here (no samples).
Foley follows the machine: blade-pass thumps at the real rotor rate (3 blades × rpm), the turbine whine until the engine dies,
the tail rotor's buzz geared to the main rotor."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.join(HERE, '..', '..', 'lemomo-ai', 'lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, noise, norm, add, compress, limit, bp, hp, lp  # noqa: E402

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']; N = int((DUR + 2) * SR)
BEAT = 60 / 96; BAR = 4 * BEAT
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
buf = lambda: np.zeros((N, 2))
ev = lambda k: [e for e in EV if e['type'] == k]
T = lambda k: ev(k)[0]['t']
curve = lambda name: next(e for e in EV if e['type'] == 'curve' and e['name'] == name)

def marimba(m, v=1.0, d=1.0):
    f = mtof(m); x = t_(d)
    s = np.sin(2*np.pi*f*x)*np.exp(-x/.32) + .35*np.sin(2*np.pi*f*4*x)*np.exp(-x/.04) + .15*np.sin(2*np.pi*f*9.9*x)*np.exp(-x/.012)
    return s*np.minimum(1, x/.001)*v*.28
def glock(m, v=1.0):
    f = mtof(m); x = t_(2.0)
    return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.25) + .12*np.sin(2*np.pi*f*5.4*x)*np.exp(-x/.08))*np.exp(-x/.75)*np.minimum(1, x/.0008)*v*.18
def pluck(m, v=1.0, d=1.6):
    f = mtof(m); x = t_(d); s = np.zeros_like(x)
    for h in range(1, 9): s += np.sin(2*np.pi*f*h*x + h)*np.exp(-x*(1.4 + .9*h))/h**1.1
    return s*np.minimum(1, x/.002)*v*.22
def pizz(m, v=1.0):
    f = mtof(m); x = t_(.9); s = np.zeros_like(x)
    for h in range(1, 6): s += np.sin(2*np.pi*f*h*x)*np.exp(-x*(4 + 3*h))/h
    return s*np.minimum(1, x/.004)*v*.42
def trem(m, d, v=1.0):
    f = mtof(m); x = t_(d); ph = 2*np.pi*f*x + .004*f*np.sin(2*np.pi*5.2*x)
    s = sum(np.sin(h*ph)/h for h in range(1, 7))
    am = .55 + .45*np.abs(np.sin(2*np.pi*7.5*x))
    return lp(s, 2600)*am*np.sin(np.pi*np.minimum(1, x/d))**.8*v*.09

CH = [[50, 54, 57], [47, 50, 54], [43, 47, 50], [45, 49, 52]]   # D Bm G A
chord = lambda t: CH[int(t // (2*BAR)) % 4]
hush, dies, fall, touch, spin, push = T('hush'), T('dies'), T('fall'), T('touch'), T('spin'), T('push')
mus = buf()
for k in range(int(DUR / (BEAT/2))):
    t = k*BEAT/2
    if hush - .05 <= t < fall or t > 66.2: continue
    c = chord(t); b = k % 8
    tense = spin <= t < push + 1.0 or fall <= t < touch
    if b % 2 == 0: add(mus, marimba(c[(b//2) % 3] + 12, .7 if t > 2.5 else .5), t, 1, -.25)
    if t >= 2.5 and b in (0, 4): add(mus, pizz(c[0] - 12, .9), t, 1)
    if t >= 12.4 and not tense and b % 2 == 1: add(mus, pluck(c[(b//2) % 3] + 24, .5), t, 1, .3)
    if t >= 37.9 and t < hush and b in (0, 4): add(mus, glock(c[(k//4) % 3] + 24, .6), t, 1, .35)
add(mus, trem(50, push + 1.2 - spin, .9), spin, 1, -.2); add(mus, trem(57, push + 1.2 - spin, .7), spin, 1, .2)
for n, dt in [(62, 0), (66, .12), (69, .24)]: add(mus, glock(n + 12, .8), push + 1.3 + dt, 1, .2)
add(mus, trem(45, touch - fall, .9), fall, 1, -.1); add(mus, trem(52, touch - fall, .7), fall, 1, .2)
for n in (50, 54, 57, 64): add(mus, pluck(n + 12, .7, 3.0), touch, 1, -.1); add(mus, marimba(n, .5, 1.6), touch, 1, .1)
add(mus, glock(81, .9), touch, 1, .3)
for n, dt in [(38, 0), (50, .05), (57, .1), (62, .15), (64, .2), (69, .25)]: add(mus, pluck(n + 12, .8, 4.0), 65.4 + dt, 1, -.2 + .8*dt)
add(mus, glock(86, .7), 66.0, 1, .3); add(mus, pizz(26, 1.0), 65.4, 1)

# ── foley
fol = buf()
ts = np.arange(N)/SR
def along(name, scale=1.0):
    cv = curve(name); r = np.array(cv['v']); tt = np.arange(len(r))*cv['dt']
    return np.interp(ts, tt, r, right=r[-1])*scale
def swish(d=.9, f0=6000, f1=1800):
    x = t_(d); n = noise(d); s = np.zeros_like(x)
    for j, (a, b) in enumerate(zip(np.linspace(f0, f1, 8), np.linspace(f0, f1, 8)[1:])):
        sl = slice(int(j*len(x)/7), int((j+1)*len(x)/7)); s[sl] = bp(n, min(a, b), max(a, b))[sl]
    return s*np.sin(np.pi*x/d)**1.4*.55
def click(v=1.0): x = t_(.05); return (hp(noise(.05), 3000)*np.exp(-x/.004) + .5*np.sin(2*np.pi*2100*x)*np.exp(-x/.01))*v*.25
def clack(v=1.0, f=180): x = t_(.4); return (np.sin(2*np.pi*f*x)*np.exp(-x/.05) + .6*bp(noise(.4), 400, 3000)*np.exp(-x/.02))*v*.5
def air(d, lo=200, hi=1600, v=1.0): x = t_(d); return bp(noise(d), lo, hi)*np.sin(np.pi*x/d)**1.6*v*.5
# blade-pass thumps (3 blades), and the tail rotor's buzz (2 blades), at the real rates
rot = along('rotor'); ph = np.cumsum(rot*3/60)/SR; fr = ph % 1
thump = lp(noise(N/SR), 260)*np.exp(-fr*7) + .5*np.sin(2*np.pi*55*ts)*np.exp(-fr*9)
rotor = thump*np.clip(rot/400, 0, 1)**1.5*.22
tl = along('tail'); pt = np.cumsum(tl*2/60)/SR
tailb = bp(noise(N/SR), 300, 2200)*(.5 + .5*np.cos(2*np.pi*pt))**3*np.clip(tl/2400, 0, 1)*.06
# turbine: from the engine's dye until it dies, spooling down over 1.6 s
e0 = T('dye') if False else next(e['t'] for e in EV if e['type'] == 'dye' and e['g'] == 'engine')
eng = np.clip((ts - e0)/1.2, 0, 1)*np.where(ts < dies, 1, np.clip(1 - (ts - dies)/1.6, 0, 1)**2)
fq = 2300*(.55 + .45*np.clip((ts - e0)/1.5, 0, 1))*np.where(ts < dies, 1, np.clip(1 - (ts - dies)/1.6, .15, 1))
phe = 2*np.pi*np.cumsum(fq)/SR
turb = (np.sin(phe)*.4 + .2*np.sin(2*phe) + bp(noise(N/SR), 2500, 7000)*.6)*eng*.025
for s in (rotor, tailb, turb): fol[:, 0] += s; fol[:, 1] += s
DYEN = {'engine': ('pluck', 50), 'lift': ('mar', 69), 'tail': ('mar', 74), 'ctrl': ('glock', 81)}
for e in EV:
    k, t = e['type'], e['t']
    if k == 'dye':
        ins, n = DYEN[e['g']]; s = pluck(n, 1.0, 2.0) if ins == 'pluck' else marimba(n, 1.0, 1.2) if ins == 'mar' else glock(n, 1.0)
        add(fol, s, t, .8, .2)
    elif k == 'label': add(fol, click(), t, .7, .3)
    elif k == 'rotorIn': add(fol, air(1.0, 400, 3000, .6), t, 1, 0)
    elif k == 'land': add(fol, clack(1.0, 140), t, 1, 0)
    elif k == 'tailIn': add(fol, swish(.9), t, .9, -.4); add(fol, clack(.9, 200), t + .9, 1, -.3)
    elif k == 'shot': add(fol, air(.45, 600, 4000, .35), t - .2, 1)
    elif k == 'takeoff': add(fol, air(2.0, 100, 900, 1.0), t, 1)
    elif k == 'roll': add(fol, air(1.4, 300, 2500, .9), t, 1, .5)
    elif k == 'dies':
        x = t_(.35); add(fol, (np.sin(2*np.pi*90*x)*np.exp(-x/.08) + .5*bp(noise(.35), 200, 1500)*np.exp(-x/.05))*.6, t, 1)
    elif k == 'touch': add(fol, clack(1.3, 90), t, 1); add(fol, clack(.6, 160), t + .07, 1)
    elif k == 'credit':
        for j in range(3): add(fol, click(.7), t + j*.25, 1, -.3)
# air in forward flight and the updraft
fly0 = next(e['t'] for e in EV if e['type'] == 'vo' and e['id'] == 's9')
add(fol, air(hush - fly0, 150, 1800, 1.0), fly0, 1)
add(fol, air(touch - T('updraft') + .6, 120, 1300, 1.3), T('updraft'), 1)
# the hush: everything out, the engine's stop is the first sound after it
g = np.ones(N); g[int(hush*SR):int((dies - .02)*SR)] = .25; g = uniform_filter1d(g, int(.12*SR))
mus *= g[:, None]; fol *= g[:, None]

# ── voice + mix
vo = np.zeros(N)
for e in ev('vo'):
    x, sr = sf.read(os.path.join(HERE, 'voice', 'en', e['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); s = int(e['t']*SR); vo[s:s + len(x)] += x[:N - s]
vo = norm(compress(norm(vo, .9), thr=.2, ratio=3.5), .9)
act = uniform_filter1d((np.abs(vo) > .02).astype(float), int(.3*SR))
duck = 1 - .5*np.clip(act*4, 0, 1)
rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > 1e-4]**2))
mus = mus*(rms(vo)/rms(mus.mean(1))/3.16)
fol = fol*(rms(vo)/rms(fol.mean(1))/2.8)
mid = np.stack([bp(mus[:, c], 300, 4000) for c in (0, 1)], 1)
mus = mus - mid*(1 - duck)[:, None]*.6
out = mus*duck[:, None] + fol*(.55 + .45*duck)[:, None] + vo[:, None]
out = np.stack([limit(out[:, 0], .9), limit(out[:, 1], .9)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix_en.wav'), out[:int(DUR*SR)], SR, subtype='PCM_24')
print('wrote out/mix_en.wav')
