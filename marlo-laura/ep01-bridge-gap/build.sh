#!/bin/sh
# One command: voice → events → picture → mix → master. Needs the lemo-opuscar library (LIB) with three.js installed,
# ffmpeg 7+ on PATH and an internet connection for the voice. No GPU? Set LEMO_ANGLE=swiftshader.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HERE/../../../lemomo-ai/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar folder"; exit 1; }
PY="$LIB/.venv/bin/python"
SIZE=1080x1920
mkdir -p "$HERE/out"
"$PY" "$HERE/kit/voice.py" "$HERE/voice/lines_en.json" "$HERE/voice/ref" --voice en-US-BrianNeural --rate +6%   # timing guide
"${CB_PY:-python3}" "$HERE/kit/voice_chatterbox.py" "$HERE/voice/lines_en.json" "$HERE/voice/ref" "$HERE/voice/en"   # Chatterbox narrator
cd "$LIB"
node core/render/events.mjs "$HERE" --size $SIZE
node core/render/video.mjs "$HERE" --fps 24 --size $SIZE --workers 3 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix_en.wav" "$HERE/ep01-bridge-gap.mp4" 24 0
node core/render/still.mjs "$HERE" 29.75 --q q=nosubs --prefix poster_ --size $SIZE --out "$HERE/out" && cp "$HERE/out/poster_29.75.jpg" "$HERE/poster.jpg"
