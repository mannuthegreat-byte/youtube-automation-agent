#!/bin/sh
# One command: voice → events → picture (labels and subtitles drawn by the page) → mix → master.
# Needs the lemo-opuscar library (LIB) with three.js installed, ffmpeg 7+ on PATH, and an internet connection for the voice.
# No GPU? Set LEMO_ANGLE=swiftshader (about 0.3 s a frame with 3 workers).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HERE/../../lemomo-ai/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar folder"; exit 1; }
PY="$LIB/.venv/bin/python"
SIZE=1080x1920
mkdir -p "$HERE/out"
cd "$LIB"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines_en.json" "$HERE/voice/en" --voice en-US-AndrewNeural --rate +0%
node core/render/events.mjs "$HERE" --size $SIZE
node core/render/video.mjs "$HERE" --fps 24 --size $SIZE --workers 3 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix_en.wav" "$HERE/drone-en.mp4" 24 0
node core/render/still.mjs "$HERE" 25.2 --q nosubs --prefix poster_ --size $SIZE --out "$HERE/out" && cp "$HERE/out/poster_25.2.jpg" "$HERE/poster.jpg"
