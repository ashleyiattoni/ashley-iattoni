#!/usr/bin/env bash
# Curated media for the ChessBlitz case study. Reads read-only originals in reference/, writes public/.
# Excluded on purpose: design-references/Lessons*.png and "Ranking enhanced … (elo|streaks).png"
# (they contain a third-party licensed character), and the Clash Royale reference screenshot on the board.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
REF="$ROOT/reference"
APP="$REF/ashley-chessblitz-mvp"
DR="$APP/design-references"
SHOTS="$APP/portfolio-video/capture/raw/debug-lesson/lesson/screenshots"
OUT="$ROOT/public/images/chessblitz"
VID="$ROOT/public/videos/chessblitz"
mkdir -p "$OUT" "$VID"
ff() { ffmpeg -v error -y "$@"; }

echo "▸ Early concepts (cropped from the team's Figma board; frame bounds detected from header colour)"
BOARD="$REF/ChessBlitz Files/ChessBlitz.png"
ff -i "$BOARD" -vf "crop=326:525:425:1336" "$OUT/early-lesson-page.png"
# A Figma layer label ("Frame 11") overlapped this header; it is covered with the header's own colour.
ff -i "$BOARD" -vf "crop=327:467:1188:796,drawbox=x=0:y=5:w=95:h=40:color=0x464a62:t=fill" "$OUT/early-themes.png"
ff -i "$BOARD" -vf "crop=326:921:1582:795" "$OUT/early-profile.png"

echo "▸ Shipped app screens (iPad Pro 11\" simulator captures)"
ff -i "$SHOTS/step-016-assertCondition-never.png" -vf "scale=1112:-2:flags=lanczos" -q:v 2 "$OUT/app-lesson-rook.jpg"
ff -i "$SHOTS/step-065-assertCondition-never.png" -vf "scale=1112:-2:flags=lanczos" -q:v 2 "$OUT/app-lesson-complete.jpg"

echo "▸ Final Figma screens (834 × 1194 pt iPad frames)"
# The Final product carousel mostly uses public/images/chessblitz/fixed-*.png, exported by hand (1×) from Figma:
#   file "ChessBlitz Frontend Prototypes" (0u5fYLjkMKnS29ZNlkUCs8), section "Fixed Screens (please don't edit)"
#   2667:133, dark versions: start 2667:201, sign-in 2667:134, sign-up 2667:149, home 3020:617,
#   lessons 3020:1391, lesson 3021:2299, puzzles 3020:722, classroom-join 3021:1899, classroom 3020:1698,
#   match 3102:402, ranking 3020:1136 (bear avatars), profile 2668:725.
# They aren't in reference/, so this script doesn't rebuild them. The copies below are still used on the page.
cp_screen() { cp "$DR/$1" "$OUT/$2"; }
cp_screen "Profile.png" figma-profile.png
cp_screen "Shop.png" figma-shop.png
cp_screen "Themes.png" figma-themes.png
cp_screen "StyleGuide.png" style-guide.png

echo "▸ Research board excerpts"
UX="$REF/ChessBlitz Files/UI:UX Research/UX Research.png"
ff -i "$UX" -vf "crop=2058:488:52:84" -q:v 2 "$OUT/research-competitive-audit.jpg"
ff -i "$UX" -vf "crop=858:338:1225:588" -q:v 2 "$OUT/research-what-to-improve.jpg"

echo "▸ Team photo (HEIC → JPG)"
sips -s format jpeg -s formatOptions 82 --resampleWidth 2400 "$REF/ChessBlitz Files/Team picture.HEIC" --out "$OUT/team.jpg" >/dev/null

echo "▸ Full demo video (already web-encoded by the Remotion project)"
cp "$APP/portfolio-video/out/chessblitz-demo-web.mp4" "$VID/full-demo.mp4"

echo; du -h "$OUT"/* "$VID"/full-demo.mp4 | sed "s|$ROOT/||"
