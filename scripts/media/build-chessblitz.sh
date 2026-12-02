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
ff -i "$SHOTS/step-070-assertCondition-never.png" -vf "scale=1112:-2:flags=lanczos" -q:v 2 "$OUT/app-lessons-path.jpg"

echo "▸ Final Figma screens (834 × 1194 pt iPad frames)"
cp_screen() { cp "$DR/$1" "$OUT/$2"; }
cp_screen "Home page (ashley → nuri).png" figma-home.png
cp_screen "Puzzles.png" figma-puzzles.png
cp_screen "classroom.png" figma-classroom.png
cp_screen "classroom join.png" figma-classroom-join.png
cp_screen "Ranking enhanced to classroom.png" figma-classroom-leaderboard.png
cp_screen "Match vs. Peter.png" figma-match.png
cp_screen "Profile.png" figma-profile.png
cp_screen "Shop.png" figma-shop.png
cp_screen "Themes.png" figma-themes.png
cp_screen "sign up.png" figma-sign-up.png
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
