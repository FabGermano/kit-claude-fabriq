#!/usr/bin/env bash
# Põe a capa no começo do vídeo (miniatura do WhatsApp/Instagram = 1º quadro): 0,5 s de capa + 0,3 s de transição.
# Áudio atrasado 0,5 s para continuar sincronizado. Em duas etapas (imagem, depois áudio): numa etapa só o ffmpeg
# falhou com "No space left on device" no horizontal.
# Uso: bash tools/capa_no_video.sh <capa.png> <video.mp4> <saida.mp4>
set -euo pipefail
CAPA=$1; VID=$2; OUT=$3; TMP="${OUT%.mp4}.so-imagem.mp4"
read W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$VID" | tr ',' ' ')
ffmpeg -v error -y -loop 1 -t 0.8 -framerate 30 -i "$CAPA" -i "$VID" -filter_complex \
 "[0:v]scale=${W}:${H}:flags=lanczos,format=yuv420p,setsar=1,fps=30[c];[1:v]format=yuv420p,setsar=1,fps=30[v];[c][v]xfade=transition=fade:duration=0.3:offset=0.5[vo]" \
 -map "[vo]" -an -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p "$TMP"
ffmpeg -v error -y -i "$TMP" -i "$VID" -filter_complex "[1:a]adelay=500|500[ao]" -map 0:v -map "[ao]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$OUT"
rm -f "$TMP"
echo "ok $OUT"
