#!/bin/bash
# game/ klasörünü sürüm damgasıyla milliontea.github.io deposunun main dalına (site), kaynağı da kaynak dalına yollar. Damga sayesinde kimse eski ve yeni dosyaları karışık almaz.   OUT=klasör ./deploy.sh yalnız yerelde kurar.
set -e; cd "$(dirname "$0")"; test -z "$(git status --porcelain)" || { echo "önce commit"; exit 1; }
V=$(git rev-parse --short=8 HEAD); D=$(mktemp -d); git archive HEAD:game | tar x -C "$D"; echo $V > "$D/version.txt"; git archive HEAD:tanitim | tar x -C "$D"; rm -rf "$D/video"
for f in "$D"/*.js; do case "$f" in *.min.js) ;; *) sed -i -E "s#(from |import\\()'\./([a-z_.-]+\.js)'#\\1'./\\2?v=$V'#g" "$f";; esac; done
sed -i -E "s#<html lang=\"tr\"#<html lang=\"tr\" data-v=\"$V\"#; s#(src|href)=\"(main\.js|style\.css)\"#\\1=\"\\2?v=$V\"#" "$D/index.html"
if [ -n "$OUT" ]; then rm -rf "$OUT"; cp -r "$D" "$OUT"; echo "$V -> $OUT"; exit; fi
R=origin; B=main; git push -q $R HEAD:refs/heads/kaynak; export GIT_INDEX_FILE=$(mktemp -u); git --work-tree="$D" add -A -f .; T=$(git write-tree); rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
P=; if git ls-remote --exit-code -q $R refs/heads/$B > /dev/null; then git fetch -q $R $B; P="-p FETCH_HEAD"; fi
C=$(git commit-tree $T $P -m "Site: $V"); git push $R $C:refs/heads/$B; echo "yayında: $V"
