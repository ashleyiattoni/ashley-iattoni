#!/usr/bin/env bash
# Curated media for the SyncStone case study. Reads read-only originals in reference/SyncStone Files.
# Figma exports (public/images/syncstone/{app,figma}) were downloaded once via the Figma MCP and are inputs here.
# Not published: the inspiration mood board (third-party imagery) and the "music library" screen (album art).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/reference/SyncStone Files"
OUT="$ROOT/public/images/syncstone"
VID="$ROOT/public/videos/syncstone"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT/screens" "$VID"
ff() { ffmpeg -v error -y "$@"; }

echo "▸ Sketches & notes"
ff -i "$SRC/Sketches.png"     -q:v 2 "$OUT/sketch-grounded.jpg"
ff -i "$SRC/Final_Sketch.png" -q:v 2 "$OUT/sketch-stonesync.jpg"
ff -i "$SRC/Ideas_Sketch_.png" -q:v 2 "$OUT/early-insight-notes.jpg"

echo "▸ Pitch deck slides"
osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$SRC/SyncStone - DESINV 21 Final Project (1).pdf" "$TMP/deck" 2400 >/dev/null
ff -i "$TMP/deck-p4.png" -q:v 2 "$OUT/team-ideation-sketches.jpg"
ff -i "$TMP/deck-p5.png" -q:v 2 "$OUT/final-concept-sketches.jpg"
# AI-generated product visualization (Gemini). Must always be captioned as AI-generated; never a cover.
ff -i "$TMP/deck-p7.png" -q:v 2 "$OUT/ai-visualization.jpg"

echo "▸ Companion-app screens (cut from Figma exports, 402×874 @1×)"
APP="$OUT/app"
screen() { ff -i "$1" -vf "crop=402:874:$2:0" "$OUT/screens/$3.png"; }
cp "$OUT/figma/onboarding-welcome.png" "$OUT/screens/01-welcome.png"
cp "$OUT/figma/presets.png"            "$OUT/screens/02-set-up.png"
cp "$APP/home.png" "$OUT/screens/03-home.png"   # full scrolling screen, 402×1051
screen "$APP/breathe-sequence.png" 0   04-breathe-inhale
screen "$APP/count-sequence.png"   0   06-count-start
screen "$APP/count-sequence.png"   452 07-count

echo "▸ Team photo (cropped to the team)"
sips -s format jpeg "$SRC/Team picture.HEIC" --out "$TMP/team.jpg" >/dev/null
ff -i "$TMP/team.jpg" -vf "crop=iw*0.86:ih:iw*0.14:0,scale=2400:-2:flags=lanczos" -q:v 3 "$OUT/team.jpg"

echo "▸ Video ad (HEVC → H.264 + AAC for every browser)"
ff -i "$SRC/syncstone_final.mp4" -vf "scale=-2:1080:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 23 -c:a aac -b:a 128k -movflags +faststart "$VID/video-ad.mp4"
ff -ss 40 -i "$SRC/syncstone_final.mp4" -frames:v 1 -vf "scale=-2:1080:flags=lanczos" -q:v 2 "$OUT/video-ad-poster.jpg"

echo; for f in "$OUT"/*.jpg "$OUT"/screens/* "$VID"/video-ad.mp4; do
  printf '%-34s %10s %s\n' "${f##*/}" "$(sips -g pixelWidth -g pixelHeight "$f" 2>/dev/null | awk '/pixel/{print $2}' | paste -sd x -)" "$(du -h "$f" | cut -f1)"
done
