#!/bin/bash
# Tanıtım videosu: ./birlestir.sh <çekim klasörü>  (önce: node cek.js <klasör> <sahneler>) -> tanitim.mp4, kart.mp4
set -e; cd "$(dirname "$0")"; D=$1; SIRA="acilis:4 doldur:3 servis:6 dok:3 olay:6 dukkan:4 cirak:4 birlikte:5 yilbasi:4 son:4"
python3 ses.py "$D" "$D/ses.wav" $SIRA; for s in $SIRA; do echo "file '${s%:*}.mp4'"; done > "$D/liste.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$D/liste.txt" -i "$D/ses.wav" -vf "fade=t=out:st=42.5:d=0.5:color=0x3a0c0e" -af "loudnorm=I=-16:TP=-3:LRA=11,aresample=48000,alimiter=limit=0.63:level=disabled" -c:v libx264 -preset slow -crf 21 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -profile:v high -c:a aac -b:a 160k -movflags +faststart -t 43 "$D/tanitim.mp4"
[ -f "$D/kart.mp4" ] && ffmpeg -y -loglevel error -i "$D/kart.mp4" -an -vf scale=1280:-2 -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart "$D/kart_son.mp4"
ls -la "$D"/tanitim.mp4 "$D"/kart_son.mp4
