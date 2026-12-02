#!/usr/bin/env bash
# Curated media for the Bears Wellness Assistant case study. Reads read-only originals in reference/.
# Never published: one_pager_JC / one_pager_TB / Ideas (1).pdf (real interviewee names + health details),
# persona sheets (photos of unknown origin). Affinity sticky-note photos are not used either.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/reference/Bears Wellness Assisstant Files"
DEMO="$ROOT/reference/Bears Wellness Assisstant Product/portfolio-demo/bears-wellness-demo.mp4"
OUT="$ROOT/public/images/bears-wellness"
VID="$ROOT/public/videos/bears-wellness"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT" "$VID"
ff() { ffmpeg -v error -y "$@"; }

echo "▸ Product screens (captured from the real built app at 2× — sharper than video frames)"
APP="$ROOT/reference/Bears Wellness Assisstant Product"
(cd "$APP" && exec npx vite preview --port 4313 --strictPort --host 127.0.0.1 >/dev/null 2>&1) &
PREVIEW=$!; trap 'kill $PREVIEW 2>/dev/null; rm -rf "$TMP"' EXIT
for _ in $(seq 40); do curl -s -o /dev/null http://127.0.0.1:4313 && break; sleep 0.5; done
node "$ROOT/scripts/media/bears-screens.mjs" "$TMP"
kill $PREVIEW 2>/dev/null || true
FULL="scale=2880:-2:flags=lanczos"
ff -i "$TMP/chat.png"               -vf "$FULL" -q:v 2 "$OUT/app-chat.jpg"
ff -i "$TMP/wellness-dashboard.png" -vf "$FULL" -q:v 2 "$OUT/app-wellness-dashboard.jpg"
# Gallery screens: crop to the centred content column (16:10, below the portal nav) for legibility.
CROP="crop=2640:1648:600:260"
for s in resources booking check-in privacy; do ff -i "$TMP/$s.png" -vf "$CROP" -q:v 2 "$OUT/app-$s.jpg"; done

echo "▸ Research & synthesis artifacts"
ff -i "$SRC/STEEP_Research_Clusters.png" -vf "scale=2400:-2:flags=lanczos" -q:v 2 "$OUT/steep-clusters.jpg"
ff -i "$SRC/ETang_Field_Research.png" -q:v 2 "$OUT/field-observation.jpg"
osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$SRC/affinitydiagramteamwork.pdf" "$TMP/affinity" 2400 >/dev/null
ff -i "$TMP/affinity-p2.png" -q:v 2 "$OUT/affinity-themes.jpg"
ff -i "$SRC/Solution_Evolution.png" -q:v 2 "$OUT/solution-evolution.jpg"
# Source is a rotated screenshot with a Preview find-bar along the bottom: trim it, then rotate upright.
ff -i "$SRC/PrototypeV1.png" -vf "crop=1600:1785:20:0,transpose=1" -q:v 2 "$OUT/prototype-v1-ashley.jpg"
ff -i "$SRC/Prototyping.png" -q:v 2 "$OUT/prototypes-team.jpg"

echo "▸ Team photo"
ff -i "$SRC/Team picture.JPG" -vf "scale=2400:-2:flags=lanczos" -q:v 3 "$OUT/team.jpg"

echo "▸ Full demo video (already web-encoded)"
cp "$DEMO" "$VID/full-demo.mp4"

echo; for f in "$OUT"/* "$VID"/full-demo.mp4; do
  printf '%-34s %10s %s\n' "${f##*/}" "$(sips -g pixelWidth -g pixelHeight "$f" 2>/dev/null | awk '/pixel/{print $2}' | paste -sd x -)" "$(du -h "$f" | cut -f1)"
done
