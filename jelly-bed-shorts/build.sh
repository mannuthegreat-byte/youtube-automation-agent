#!/bin/sh
# One command: picture (once) → mix per language → captions per language → master.
# Needs the lemo-opuscar library (LIB), ffmpeg 7+ on PATH, and an internet connection for the voices (edge-tts).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HERE/../../lemomo-ai/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the lemo-opuscar folder"; exit 1; }
PY="$LIB/.venv/bin/python"
SIZE=1080x1920
mkdir -p "$HERE/out"
cd "$LIB"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines_hi.json" "$HERE/voice/hi" --voice hi-IN-MadhurNeural --rate +8%
"$PY" core/tts/tts_zh.py "$HERE/voice/lines_ur.json" "$HERE/voice/ur" --voice ur-PK-AsadNeural --rate +8%
node core/render/events.mjs "$HERE" --size $SIZE
[ -f "$HERE/out/video.mp4" ] || node core/render/video.mjs "$HERE" --fps 24 --size $SIZE --workers 3 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py" hi ur
for L in hi ur; do
  "$PY" "$HERE/captions.py" $L "$HERE/out/video.mp4" "$HERE/out/video_$L.mp4"
  sh core/render/mux.sh "$HERE/out/video_$L.mp4" "$HERE/out/mix_$L.wav" "$HERE/jelly-beds-$L.mp4" 24 0
done
