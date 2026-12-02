#!/usr/bin/env bash
# Curated media for the Bambeau case study. Reads read-only originals in reference/Bambeau Files.
# Not published: Google Sites edit links, team-process paperwork.
# Note: the final poster's steamer image is AI-generated — it must be captioned as such wherever shown.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/reference/Bambeau Files"
OUT="$ROOT/public/images/bambeau"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"
ff() { ffmpeg -v error -y "$@"; }
render() { osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$1" "$TMP/$2" "$3" >/dev/null; }

echo "▸ Final poster"
render "$SRC/Bambeau Poster DesignFINAL (1).pdf" poster 3000
ff -i "$TMP/poster-p1.png" -q:v 2 "$OUT/final-poster.jpg"
rm -f "$OUT/final-poster.png"   # superseded by the JPEG (same pixels, a fraction of the size)

echo "▸ Concept poster + illustration"
ff -i "$SRC/ecosmartbambooconceptposter-1 (1).png" -q:v 2 "$OUT/concept-poster.jpg"
cp "$SRC"/Image_3-30-25*.png "$OUT/concept-illustration.png"

echo "▸ Product sketch (trimmed to the drawing)"
render "$SRC/Storyboard Checklist.pdf" story 3200
crop=$(ffmpeg -i "$TMP/story-p1.png" -vf "format=gray,negate,bbox=min_val=60" -f null - 2>&1 | grep -o 'crop=[0-9:]*' | tail -1)
ff -i "$TMP/story-p1.png" -vf "$crop,pad=iw+200:ih+200:100:100:white" -q:v 2 "$OUT/product-sketch.jpg"

echo "▸ Storyboard (8 panels, cropped from the checklist page)"
ff -i "$TMP/story-p2.png" -vf "crop=1500:990:290:297" -q:v 2 "$OUT/storyboard.jpg"

echo "▸ Moodboard (reference imagery; published with the user's OK)"
render "$SRC/Moodboard-1 (2).pdf" mood 2400
ff -i "$TMP/mood-p1.png" -q:v 2 "$OUT/moodboard.jpg"

echo "▸ Logo"
render "$SRC/Logo Design Description-1 (1).pdf" logo 3200
ff -i "$TMP/logo-p1.png" -vf "crop=1300:460:370:770,pad=iw+240:ih+200:120:100:white" "$OUT/logo.png"

echo "▸ Importance / difficulty matrix"
render "$SRC/Importance_Difficulty Matrix-1.pdf" matrix 1600
ff -i "$TMP/matrix-p1.png" -vf "crop=980:720:130:600" -q:v 2 "$OUT/prioritization-matrix.jpg"

echo; for f in "$OUT"/*; do
  printf '%-34s %10s %s\n' "${f##*/}" "$(sips -g pixelWidth -g pixelHeight "$f" 2>/dev/null | awk '/pixel/{print $2}' | paste -sd x -)" "$(du -h "$f" | cut -f1)"
done
