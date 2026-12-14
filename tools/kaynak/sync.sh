#!/usr/bin/env bash
# Kaynak Rehberi verisini "kaynak-veri" dalına gönderir (site oradan okur; main'e ve yayına dokunmaz).
# Kullanım: bash tools/kaynak/sync.sh DOKUM_KLASORU
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
OUT=$(mktemp -d)
python3 "$ROOT/tools/kaynak/export.py" "$1" "$OUT/data.json"
URL=$(git -C "$ROOT" remote get-url origin)
git clone -q --depth 1 -b kaynak-veri "$URL" "$OUT/v"
cp "$OUT/data.json" "$OUT/v/data.json"
cd "$OUT/v"
git add data.json
if git diff --cached --quiet; then echo "SONUC: veri zaten güncel"; exit 0; fi
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Kaynak Rehberi verisi: $(date +%F)"
git -c push.negotiate=true push -q origin kaynak-veri || { git pull -q --rebase origin kaynak-veri && git -c push.negotiate=true push -q origin kaynak-veri; }
echo "SONUC: gönderildi $(git log -1 --format=%h)"
