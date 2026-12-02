#!/usr/bin/env bash
# Builds homepage covers + hover-preview clips from the read-only originals in reference/.
# Originals are never modified. Open Project inputs are Figma exports (file OP-2026) saved to
# public/images/open-project/ by the Figma MCP; re-export them there if the designs change.
# Originals are never modified. Rerunnable. Requires ffmpeg, sips, osascript (macOS).
#
#   bash scripts/media/build-home.sh            # all projects
#   bash scripts/media/build-home.sh chessblitz # one project
set -euo pipefail
shopt -s nullglob

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
REF="$ROOT/reference"
IMG="$ROOT/public/images"
VID="$ROOT/public/videos"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Shared encode settings for hover previews: H.264, no audio, web-optimised, ~1.5 MB target.
ENC=(-an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -profile:v high -movflags +faststart -r 30)

say() { printf '\n▸ %s\n' "$*"; }
ff() { ffmpeg -v error -y "$@"; }

# Seamless loop helper: crossfades the tail of a clip into its head so the loop has no hard cut.
#   loopify <in> <out> <fade-seconds>
loopify() {
  local in=$1 out=$2 f=$3 d
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
  ff -i "$in" -i "$in" -filter_complex \
    "[0:v]trim=start=${f},setpts=PTS-STARTPTS[body];[1:v]trim=0:${f},setpts=PTS-STARTPTS[head];\
     [body][head]xfade=transition=fade:duration=${f}:offset=$(echo "$d - 2*$f" | bc)[v]" \
    -map "[v]" "${ENC[@]}" "$out"
}

chessblitz() {
  say "ChessBlitz"
  local src="$REF/ashley-chessblitz-mvp/portfolio-video/out"
  mkdir -p "$IMG/chessblitz" "$VID/chessblitz"
  ff -i "$src/thumbnail.png" -q:v 3 "$IMG/chessblitz/cover-ipad-puzzle-solved.jpg"
  # 3.6–14.8s: Home → Lessons → Lesson 1 (The Rook → Mini Challenge) → "Lesson complete!"
  ff -ss 3.6 -t 11.2 -i "$src/chessblitz-demo-1080p60.mp4" -vf "scale=1280:-2:flags=lanczos" "${ENC[@]}" "$TMP/cb.mp4"
  loopify "$TMP/cb.mp4" "$VID/chessblitz/preview-home-to-lesson.mp4" 0.6
}

bears() {
  say "Bears Wellness Assistant"
  local src="$REF/Bears Wellness Assisstant Product/portfolio-demo"
  mkdir -p "$IMG/bears-wellness" "$VID/bears-wellness"
  ff -i "$src/bears-wellness-poster.png" -q:v 3 "$IMG/bears-wellness/cover-calcentral-chat.jpg"
  # 4–13s: chat opens → student shares stress → empathetic reply + quick replies.
  ff -ss 4 -t 9.6 -i "$src/bears-wellness-demo.mp4" -vf "scale=1280:-2:flags=lanczos" "${ENC[@]}" "$TMP/bw.mp4"
  loopify "$TMP/bw.mp4" "$VID/bears-wellness/preview-chat.mp4" 0.6
}

syncstone() {
  say "SyncStone (companion app)"
  # Inputs: Figma exports from the Jamboree file (hi-fis page) saved in public/images/syncstone/app/:
  #   home.png (88:558), breathe-sequence.png (160:557, 6 screens), count-sequence.png (160:556, 7 screens).
  # The breathe/count frames are the designer's own animation keyframes, so the preview plays them in order.
  local A="$IMG/syncstone/app"
  mkdir -p "$VID/syncstone"
  local W=1920 H=1080 PH=900 PW=414 R=57 GAP=72 BG="0xDCDAEC"
  local x0=$(( (W - 3*PW - 2*GAP) / 2 )) y0=$(( (H - PH) / 2 ))

  # Rounded-corner alpha mask for one phone screen.
  ff -f lavfi -i "color=c=white:s=${PW}x${PH},format=gray" -vf \
    "geq=lum='if(gt(abs(X-(W-1)/2),W/2-$R)*gt(abs(Y-(H-1)/2),H/2-$R),if(lte(hypot(abs(X-(W-1)/2)-(W/2-$R),abs(Y-(H-1)/2)-(H/2-$R)),$R),255,0),255)'" \
    -frames:v 1 "$TMP/mask.png"

  # Cut each 402×874 screen out of the sequence strips (screens sit every 452px).
  screen() { # screen <src> <index> <out>
    ff -i "$1" -vf "crop=402:874:$(( $2 * 452 )):0" -frames:v 1 "$3"
  }
  ff -i "$A/home.png" -vf "crop=402:874:0:0" -frames:v 1 "$TMP/home.png"

  # Six steps: breathe frames 0–5 alongside count frames 0–5, then back to step 0 for a seamless loop.
  local i
  for i in 0 1 2 3 4 5; do
    screen "$A/breathe-sequence.png" $i "$TMP/b$i.png"
    screen "$A/count-sequence.png" $i "$TMP/c$i.png"
    ff -f lavfi -i "color=c=$BG:s=${W}x${H}" -i "$TMP/home.png" -i "$TMP/b$i.png" -i "$TMP/c$i.png" -i "$TMP/mask.png" \
      -filter_complex "[4:v]split=3[m1][m2][m3];\
[1:v]scale=${PW}:${PH}:flags=lanczos,format=rgba[h];[h][m1]alphamerge[ha];\
[2:v]scale=${PW}:${PH}:flags=lanczos,format=rgba[b];[b][m2]alphamerge[ba];\
[3:v]scale=${PW}:${PH}:flags=lanczos,format=rgba[c];[c][m3]alphamerge[ca];\
[0:v][ha]overlay=${x0}:${y0}[s1];[s1][ba]overlay=$(( x0 + PW + GAP )):${y0}[s2];\
[s2][ca]overlay=$(( x0 + 2*(PW + GAP) )):${y0},format=yuv420p" -frames:v 1 "$TMP/step$i.png"
  done
  ff -i "$TMP/step0.png" -q:v 2 "$IMG/syncstone/cover-companion-app.jpg"

  # Slow, breath-paced crossfades: 2.0s holds, 0.8s fades.
  local hold=2.0 x=0.8 inputs=() graph="" prev="0" n
  for i in 0 1 2 3 4 5 0; do inputs+=(-loop 1 -t $hold -i "$TMP/step$i.png"); done
  for n in 1 2 3 4 5 6; do
    graph+="[${prev}][${n}]xfade=fade:duration=$x:offset=$(echo "$n*$hold-$n*$x" | bc)[v$n];"
    prev="v$n"
  done
  ff "${inputs[@]}" -filter_complex "${graph}[v6]scale=1280:-2:flags=lanczos,format=yuv420p[out]" \
    -map "[out]" "${ENC[@]}" "$VID/syncstone/preview-companion-app.mp4"
}

# Earlier SyncStone homepage media (hand-drawn video ad). Not built by default; kept for the case study.
syncstone_ad() {
  say "SyncStone (video ad)"
  local src="$REF/SyncStone Files/syncstone_final.mp4"
  mkdir -p "$IMG/syncstone" "$VID/syncstone"
  # Source is 2794×2160 HEVC on pure white; letterbox onto white 16:9 so no drawing is cropped.
  local fit="scale=-2:720:flags=lanczos,pad=1280:720:(ow-iw)/2:0:white"
  ff -ss 40 -i "$src" -frames:v 1 -vf "scale=-2:1440:flags=lanczos,pad=2560:1440:(ow-iw)/2:0:white" -q:v 3 \
    "$IMG/syncstone/cover-video-ad-stone.jpg"
  # 40–50s: SyncStone reveal → burst → hand on stone → guided vibration.
  ff -ss 40 -t 10.6 -i "$src" -vf "$fit" "${ENC[@]}" "$TMP/ss.mp4"
  loopify "$TMP/ss.mp4" "$VID/syncstone/preview-video-ad.mp4" 0.6
}

bambeau() {
  say "Bambeau"
  local src="$REF/Bambeau Files"
  mkdir -p "$IMG/bambeau" "$VID/bambeau"
  osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$src/Bambeau Poster DesignFINAL (1).pdf" "$TMP/poster" 3000 >/dev/null
  osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$src/Storyboard Checklist.pdf" "$TMP/sketchpage" 2400 >/dev/null
  osascript -l JavaScript "$ROOT/scripts/media/pdf-render.js" "$src/Logo Design Description-1 (1).pdf" "$TMP/logopage" 3200 >/dev/null
  # Trim whitespace around the pencil sketch (detect on the negated page).
  local crop
  crop=$(ffmpeg -i "$TMP/sketchpage-p1.png" -vf "format=gray,negate,bbox=min_val=60" -f null - 2>&1 \
    | grep -o 'crop=[0-9:]*' | tail -1)
  [[ -n $crop ]] || { echo "could not detect sketch bounds" >&2; exit 1; }
  ff -i "$TMP/sketchpage-p1.png" -vf "$crop,pad=iw+160:ih+160:80:80:white" "$TMP/sketch.png"
  cp "$src"/Image_3-30-25*.png "$TMP/illustration.png"
  # Logo: key out the page white so it sits directly on the cream.
  ff -i "$TMP/logopage-p1.png" -vf "crop=1300:460:370:770,format=rgba,colorkey=white:0.12:0.08" "$TMP/logo.png"

  # Each still is centred on the palette's cream (#F2E5CD) at 16:9.
  local BG="0xF2E5CD" H=600
  for name in poster sketch illustration logo; do
    local in="$TMP/$name.png" fit="scale=-2:$H:flags=lanczos" dx=0
    [[ $name == poster ]] && in="$TMP/poster-p1.png"
    # Optical centring: the leaves hang off the left of the B, so centre on the wordmark, not the bounding box.
    [[ $name == logo ]] && { fit="scale=760:-2:flags=lanczos"; dx=-40; }
    ff -f lavfi -i "color=c=$BG:s=1280x720" -i "$in" -filter_complex \
      "[1:v]$fit[fg];[0:v][fg]overlay=(W-w)/2+($dx):(H-h)/2:format=auto,format=yuv420p" \
      -frames:v 1 "$TMP/slide-$name.png"
  done
  # Cover is the logo (the final poster's steamer image is AI-generated, so it isn't used as the cover).
  ff -i "$TMP/slide-logo.png" -q:v 2 "$IMG/bambeau/cover-logo.jpg"
  rm -f "$IMG/bambeau/cover-final-poster.jpg"

  # logo → sketch → illustration → poster → logo  (first frame == last frame == cover, so the loop is seamless)
  local hold=2.2 x=0.7
  ff -loop 1 -t $hold -i "$TMP/slide-logo.png" -loop 1 -t $hold -i "$TMP/slide-sketch.png" \
     -loop 1 -t $hold -i "$TMP/slide-illustration.png" -loop 1 -t $hold -i "$TMP/slide-poster.png" \
     -loop 1 -t $hold -i "$TMP/slide-logo.png" \
     -filter_complex "[0][1]xfade=fade:duration=$x:offset=$(echo "$hold-$x" | bc)[a];\
[a][2]xfade=fade:duration=$x:offset=$(echo "2*$hold-2*$x" | bc)[b];\
[b][3]xfade=fade:duration=$x:offset=$(echo "3*$hold-3*$x" | bc)[c];\
[c][4]xfade=fade:duration=$x:offset=$(echo "4*$hold-4*$x" | bc),format=yuv420p[v]" \
     -map "[v]" "${ENC[@]}" "$VID/bambeau/preview-sketch-to-poster.mp4"
}


open_project() {
  say "Open Project Branding (2026)"
  # Inputs are Figma exports already saved in public/images/open-project/ (see README note in script header).
  local D="$IMG/open-project"
  mkdir -p "$VID/open-project"
  local BG="0x020617" W=1680 H=720
  slide() { # slide <out> <filter-graph using [1:v]...> inputs...   (BG may be overridden per call)
    local out=$1 graph=$2; shift 2
    ff -f lavfi -i "color=c=${SLIDE_BG:-$BG}:s=${W}x${H}" "$@" -filter_complex "$graph,format=yuv420p" -frames:v 1 "$TMP/$out.png"
  }
  # Cover: "Flyer (front) Fall 2026" (Figma 4022:20). Its background is a vertical navy→blue
  # gradient, so the 21:9 side bands are built from the flyer's own edge columns — averaged
  # down to a 24px column (which washes out the stars) and smoothly re-stretched, so the flyer reads full-bleed.
  local fw=$(( H * 3 / 2 )) band=$(( (W - H * 3 / 2) / 2 ))
  ff -i "$D/flyer-front-fall-2026.png" -filter_complex \
    "[0:v]scale=${fw}:${H}:flags=lanczos,split=3[f][l][r];\
[l]crop=6:ih-40:0:20,scale=1:24:flags=area,scale=${band}:${H}:flags=bicubic[lb];\
[r]crop=6:ih-40:iw-6:20,scale=1:24:flags=area,scale=${band}:${H}:flags=bicubic[rb];\
[lb][f][rb]hstack=3,format=yuv420p" -frames:v 1 "$TMP/op-flyer.png"
  slide op-logo   "[1:v]scale=-2:600:flags=lanczos[a];[0:v][a]overlay=(W-w)/2:(H-h)/2" -i "$D/final-logo.png"
  slide op-posts  "[1:v]scale=-2:600:flags=lanczos[a];[2:v]scale=-2:600:flags=lanczos[b];[3:v]scale=-2:600:flags=lanczos[c];\
[0:v][a]overlay=(W/2)-w*1.5-36:(H-h)/2[x];[x][b]overlay=(W-w)/2:(H-h)/2[y];[y][c]overlay=(W/2)+w*0.5+36:(H-h)/2" \
    -i "$D/ig-what-is-open-project.png" -i "$D/ig-recruitment-timeline.png" -i "$D/ig-info-session-1.png"
  slide op-stickers "[1:v]colorkey=0x1e1e1e:0.04:0.02,scale=-2:640:flags=lanczos[a];[0:v][a]overlay=(W-w)/2:(H-h)/2" -i "$D/stickers-sp26.png"
  ff -i "$TMP/op-flyer.png" -q:v 3 "$IMG/open-project/cover-flyer-fall-2026.jpg"

  local hold=2.4 x=0.7
  ff -loop 1 -t $hold -i "$TMP/op-flyer.png" -loop 1 -t $hold -i "$TMP/op-logo.png" \
     -loop 1 -t $hold -i "$TMP/op-posts.png" -loop 1 -t $hold -i "$TMP/op-stickers.png" -loop 1 -t $hold -i "$TMP/op-flyer.png" \
     -filter_complex "[0][1]xfade=fade:duration=$x:offset=$(echo "$hold-$x" | bc)[a];\
[a][2]xfade=fade:duration=$x:offset=$(echo "2*$hold-2*$x" | bc)[b];\
[b][3]xfade=fade:duration=$x:offset=$(echo "3*$hold-3*$x" | bc)[c];\
[c][4]xfade=fade:duration=$x:offset=$(echo "4*$hold-4*$x" | bc),format=yuv420p[v]" \
     -map "[v]" "${ENC[@]}" "$VID/open-project/preview-brand-system.mp4"
}

targets=("${@:-chessblitz bears syncstone bambeau open_project}")
for t in ${targets[@]}; do "$t"; done

say "Outputs"
for f in "$IMG"/*/cover-* "$VID"/*/preview-*; do
  printf '%8s  %s\n' "$(du -h "$f" | cut -f1)" "${f#$ROOT/}"
done
