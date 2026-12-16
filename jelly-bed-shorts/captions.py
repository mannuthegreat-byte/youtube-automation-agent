"""Burn the frosted-glass caption bar + Roman-letter captions over the picture, per language.
python captions.py <lang> <in.mp4> <out.mp4>   (also writes subtitles_<lang>.srt)
The bar is the live frame blurred (STYLE.md §4), cut to a rounded slab; the text and the accent line are PNG overlays."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
lang, src, dst = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1080, 1920
BX, BY, BW, BH = 60, 1300, 960, 230          # the slab: lower third, clear of the Shorts UI at the very bottom
CAP = json.load(open(os.path.join(HERE, 'captions.json')))[lang]
EV = json.load(open(os.path.join(HERE, 'events.json')))
SHOT_STARTS = [0.0, 3.0, 9.0, 14.5, 20.5, 26.0, 31.5]
ACCENT = ['#ff3b5c', '#ff3b5c', '#ffa424', '#5fe3ff', '#b48cff', '#ff4f9a', '#ffffff']
DUR = EV['dur']
vo = [e for e in EV['ev'] if e['type'] == 'vo']
FONT = os.path.join(HERE, 'fonts', 'InterTight.ttf')
tmp = os.path.join(HERE, 'out', 'cap_' + lang); os.makedirs(tmp, exist_ok=True)

def font(size, wght):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f

def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if f.getlength(t) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

# the rounded mask for the blurred slab (shared)
mask = Image.new('L', (BW, BH), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, BW - 1, BH - 1], 36, fill=255)
mask.save(os.path.join(tmp, 'mask.png'))

cues = []
for i, e in enumerate(vo):
    t0 = max(SHOT_STARTS[i], e['t'] - .1); t1 = SHOT_STARTS[i + 1] if i + 1 < len(SHOT_STARTS) else DUR
    text = CAP[e['id']]
    for size in (60, 56, 52, 50):
        f = font(size, 560); lines = wrap(text, f, BW - 70)
        if len(lines) * size * 1.25 <= BH - 34: break
    im = Image.new('RGBA', (BW, BH), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, BW - 1, BH - 1], 36, fill=(235, 242, 255, 26), outline=(255, 255, 255, 80), width=2)   # cool-white frost + highlight stroke
    acc = ACCENT[i]; d.rounded_rectangle([BW // 2 - 90, 0, BW // 2 + 90, 4], 2, fill=acc)                            # accent line on top
    lh = size * 1.25; y = (BH - lh * len(lines)) / 2 + 4
    for ln in lines:
        w = f.getlength(ln)
        d.text(((BW - w) / 2 + 2, y + 2), ln, font=f, fill=(0, 0, 0, 110))
        d.text(((BW - w) / 2, y), ln, font=f, fill=(250, 252, 255, 255)); y += lh
    p = os.path.join(tmp, f'{e["id"]}.png'); im.save(p)
    cues.append({'t0': round(t0, 3), 't1': round(t1, 3), 'text': text, 'png': p})

# filter graph: blur the slab region of the live frame, cut it round, lay it on; then each caption in its slot
inputs = ['-i', src, '-loop', '1', '-i', os.path.join(tmp, 'mask.png')]
for c in cues: inputs += ['-loop', '1', '-i', c['png']]
fg = [f'[0:v]split[base][cp]', f'[cp]crop={BW}:{BH}:{BX}:{BY},gblur=sigma=26,eq=brightness=-0.06:saturation=1.15,format=rgba[bl]',
      f'[1:v]format=gray,scale={BW}:{BH}[m]', '[bl][m]alphamerge[fr]', f'[base][fr]overlay={BX}:{BY}:shortest=1[v0]']
last = 'v0'
for k, c in enumerate(cues):
    fg.append(f"[{last}][{k + 2}:v]overlay={BX}:{BY}:enable='between(t,{c['t0']},{c['t1'] - 0.001})':shortest=1[v{k + 1}]"); last = f'v{k + 1}'
fg.append(f'[{last}]format=yuv420p[out]')
cmd = ['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(fg), '-map', '[out]', '-t', str(DUR), '-r', '24',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', dst]
subprocess.run(cmd, check=True)

def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}'
with open(os.path.join(HERE, f'subtitles_{lang}.srt'), 'w') as fo:
    for k, c in enumerate(cues, 1): fo.write(f"{k}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n")
print('wrote', dst, 'and', f'subtitles_{lang}.srt')
