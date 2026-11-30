#!/usr/bin/env bash
# Anúncio da Multiestações: normaliza o mix (−16 LUFS, pico ≤ −1,5 dBTP, duas passadas) e junta com os vídeos.
# Uso: bash tools/finalizar_multi.sh   (depois de tools/som_multi.py e dos renders silenciosos)
set -euo pipefail
cd "$(dirname "$0")/.."
FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
MIX=out/som/multi/mix.wav
M=$("$FF" -hide_banner -nostats -i "$MIX" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
"$FF" -v error -y -i "$MIX" -af "$AF" -ar 48000 out/som/multi/mix-final.wav
for id in anuncio-multi-vertical anuncio-multi-horizontal; do
  [ -f "out/$id.silencioso.mp4" ] || { echo "falta out/$id.silencioso.mp4"; continue; }
  "$FF" -v error -y -i "out/$id.silencioso.mp4" -i out/som/multi/mix-final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "out/$id.mp4"
  echo "ok out/$id.mp4"
done
"$FF" -hide_banner -nostats -i out/som/multi/mix-final.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:|LRA:)" | tr -s ' '
