#!/bin/sh
# Rebuilds the whole film: voice → check → score → events → mix → picture → master.
# Needs ffmpeg 7+ on PATH and a network connection for the voice (Microsoft edge-tts) and the Whisper model.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
PY="$LIB/.venv/bin/python"
"$PY" core/audio/sampler.py --need vibraphone flute jazz_bass hihat sus_cymbal conga glockenspiel trumpet_mute bassoon_stac
node "$HERE/tools_lines.mjs"
"$PY" "$HERE/tts_proxy.py" "$HERE/lines.json" "$HERE/voices"
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang de --model small
node "$HERE/tools_cues.mjs"
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_de.srt"
"$PY" "$HERE/music/score.py"
node core/render/events.mjs "$HERE"
"$PY" "$HERE/mix.py"
node core/render/readcheck.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/luftmatratze.mp4" 24 3
