# voice_chatterbox.py <lines_en.json> <ref-dir> <out-dir> : narrate each line with Chatterbox (Resemble AI, MIT), fitted
# to the length of the same line in <ref-dir> (an edge-tts timing guide made by voice.py), so story timings hold. Word
# timings for the captions come from faster-whisper; a line whose word count does not match keeps the guide's timings.
# Needs: pip install chatterbox-tts faster-whisper "setuptools<81" (Python 3.11), and ffmpeg on PATH.
import sys, os, json, re, subprocess, tempfile, difflib
import numpy as np
import librosa, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

LINES, REF, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
torch.manual_seed(7)
tts = ChatterboxTTS.from_pretrained(device='cpu'); SR = tts.sr
asr = WhisperModel('base.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r"[^a-z0-9 ]", '', s.lower().replace('-', ' '))
def trim(x, thr=.012, pad=.04):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(pad * SR)); b = min(len(x), idx[-1] + int(pad * SR)); return x[a:b]

lines = json.load(open(LINES))
dur = json.load(open(os.path.join(REF, 'dur.json'))); words = json.load(open(os.path.join(REF, 'words.json')))
out_words = {}
for L in lines:
    i, text, d0 = L['id'], L['text'], dur[L['id']]
    best = None
    for tries in range(3):
        x = trim(tts.generate(text, exaggeration=.55, cfg_weight=.5, temperature=.7).squeeze(0).numpy())
        r = len(x) / SR / d0
        with tempfile.TemporaryDirectory() as td:
            a, b = os.path.join(td, 'a.wav'), os.path.join(td, 'b.wav'); sf.write(a, x, SR)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a, '-af', f'atempo={r:.5f},apad=whole_dur={d0}', '-t', f'{d0}', '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', b], check=True)
            y, _ = sf.read(b)
        # faster-whisper reads a bare array as 16 kHz audio: resample first, or every word time comes out 1.5x too late
        segs, _ = asr.transcribe(librosa.resample(y.astype(np.float32), orig_sr=24000, target_sr=16000), language='en', word_timestamps=True)
        ws = [w for s in segs for w in s.words]
        sim = difflib.SequenceMatcher(None, norm(text).split(), norm(' '.join(w.word for w in ws)).split()).ratio()
        if best is None or (sim, -abs(r - 1)) > (best[0], -abs(best[1] - 1)): best = (sim, r, y, ws)
        if sim >= .85 and .8 <= r <= 1.25: break
    sim, r, y, ws = best
    sf.write(os.path.join(OUT, i + '.wav'), y, 24000, subtype='PCM_16')
    old = words[i]
    out_words[i] = [[round(w.start, 3), round(w.end, 3), o[2]] for w, o in zip(ws, old)] if len(ws) == len(old) else old
    print(f'{i} tempo {r:.2f} match {sim:.2f}', flush=True)
json.dump(out_words, open(os.path.join(OUT, 'words.json'), 'w')); json.dump(dur, open(os.path.join(OUT, 'dur.json'), 'w'))
