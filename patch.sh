#!/bin/bash
# patch.gg sürümünü kurar: ./patch.sh <klasör>. Patch dış sunucuya izin vermez: Firebase dosyaları çıkar, kayıt ve oda Patch'e bağlanır.
set -e; cd "$(dirname "$0")"; D=${1:?klasör}; rm -rf "$D"; mkdir -p "$D"; cp game/* "$D"; cp ucuncu-taraf.txt "$D/THIRD-PARTY-NOTICES.txt"; rm "$D"/firebase.min.js "$D"/oda.min.js
echo "export const FIREBASE = null, ODA = null, PATCH = true;" > "$D/cloud-config.js"
sed -i '/og:image\|claude:search/d' "$D/index.html"; sed -i 's#"start_url": "./", "scope": "./"#"id": "/", "start_url": "/index.html", "scope": "/"#' "$D/manifest.webmanifest"
! grep -rn "github.io\|firebaseapp\|firebasedatabase" "$D"/*.html "$D"/*.js --include='*' | grep -v three.min; du -sh "$D"
