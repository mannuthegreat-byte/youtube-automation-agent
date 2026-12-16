#!/bin/sh
# One command: voice → events → picture (captions are drawn by the page) → mix → master.
# Needs the lemo-opuscar library (LIB), ffmpeg 7+ on PATH, and an internet connection for the voice (edge-tts).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HERE/../../lemomo-ai/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar folder"; exit 1; }
PY="$LIB/.venv/bin/python"
SIZE=1080x1920
mkdir -p "$HERE/out"
cd "$LIB"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines_ur.json" "$HERE/voice/ur" --voice ur-PK-AsadNeural --rate +8%
node core/render/events.mjs "$HERE" --size $SIZE
node core/render/video.mjs "$HERE" --fps 24 --size $SIZE --workers 3 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix_ur.wav" "$HERE/drone-ur.mp4" 24 0
