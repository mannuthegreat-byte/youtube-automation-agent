"""Narrator voice with word timings (edge-tts, Microsoft neural voices; needs the internet).
    python kit/voice.py lines.json out_dir [--voice en-US-BrianNeural] [--rate +6%]
lines.json = [{"id": "s1", "text": "..."}, ...]  →  out_dir/<id>.wav (24 kHz mono, leading/trailing silence trimmed),
out_dir/dur.json {id: seconds}, out_dir/words.json {id: [[start, end, word], ...]} (seconds, in the trimmed wav).
Cached: a line whose text, voice and rate are unchanged is not fetched again."""
import sys, os, io, json, asyncio, argparse, hashlib, subprocess
import numpy as np, soundfile as sf
SR = 24000
ap = argparse.ArgumentParser(); ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--voice', default='en-US-BrianNeural'); ap.add_argument('--rate', default='+6%')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); os.makedirs(os.path.join(a.out, '.cache'), exist_ok=True)
L = json.load(open(a.lines))

async def fetch(text, mp3, wj):
    import edge_tts
    c = edge_tts.Communicate(text, a.voice, rate=a.rate, boundary='WordBoundary')
    words, audio = [], bytearray()
    async for ch in c.stream():
        if ch['type'] == 'audio': audio += ch['data']
        elif ch['type'] == 'WordBoundary': words.append([ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7, ch['text']])
    if not audio: raise RuntimeError('no audio for: ' + text)
    open(mp3, 'wb').write(audio); json.dump(words, open(wj, 'w'))

dur, allw = {}, {}
for l in L:
    key = hashlib.sha1(f"{l['text']}|{a.voice}|{a.rate}".encode()).hexdigest()[:16]
    mp3 = os.path.join(a.out, '.cache', key + '.mp3'); wj = mp3[:-4] + '.json'
    if not (os.path.exists(mp3) and os.path.exists(wj)): asyncio.run(fetch(l['text'], mp3, wj))
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ar', str(SR), '-ac', '1', '-f', 'wav', '-'], capture_output=True, check=True).stdout
    x, _ = sf.read(io.BytesIO(pcm), dtype='float32')
    on = np.where(np.abs(x) > 0.01)[0]; i0 = max(0, on[0] - int(.02 * SR)); i1 = min(len(x), on[-1] + int(.08 * SR))
    sf.write(os.path.join(a.out, l['id'] + '.wav'), x[i0:i1], SR)
    off = i0 / SR; dur[l['id']] = round((i1 - i0) / SR, 3)
    allw[l['id']] = [[round(max(0, s - off), 3), round(e - off, 3), w] for s, e, w in json.load(open(wj))]
    print(l['id'], dur[l['id']], ' '.join(w for *_, w in allw[l['id']]))
json.dump(dur, open(os.path.join(a.out, 'dur.json'), 'w'), indent=1)
json.dump(allw, open(os.path.join(a.out, 'words.json'), 'w'))
