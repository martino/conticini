#!/bin/sh
# Dopo un push: aspetta la CI e controlla che il sito serva i file del commit attuale.
# Uso: scripts/online.sh   (esce con 1 se la CI fallisce o il sito non si aggiorna)
set -e
cd "$(dirname "$0")/.."
SITO=https://martino.github.io/conticini
SHA=$(git rev-parse HEAD)

for i in $(seq 1 30); do
  RUN=$(gh run list --commit "$SHA" --workflow pubblica.yml --json databaseId -q '.[0].databaseId')
  [ -n "$RUN" ] && break
  sleep 2
done
[ -n "$RUN" ] || { echo "Nessuna CI per $SHA: il push è arrivato?"; exit 1; }
gh run watch "$RUN" --exit-status --interval 10 >/dev/null || { echo "CI fallita: gh run view $RUN --log-failed"; exit 1; }

# I file del gioco sono quelli della copia offline (lista FILE in sw.js).
FILE=$(node -e "const s=require('fs').readFileSync('sw.js','utf8');console.log(s.match(/const FILE = \[([\s\S]*?)\]/)[1].match(/'[^']+'/g).map(f=>f.slice(1,-1)).filter(f=>f!=='./').join(' '))")
for i in $(seq 1 12); do
  DIVERSI=""
  for f in $FILE; do curl -sf "$SITO/$f?v=$SHA$i" | cmp -s - "$f" || DIVERSI="$DIVERSI $f"; done
  [ -z "$DIVERSI" ] && { echo "Online: $SITO serve il commit $(git rev-parse --short HEAD)"; exit 0; }
  sleep 5
done
echo "Il sito non serve ancora:$DIVERSI"; exit 1
