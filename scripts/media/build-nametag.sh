#!/usr/bin/env bash
# Builds the "printed" headshot for the homepage name tag from the About portrait.
# 1. macOS Vision lifts the subject off the background (on-device, nothing downloaded).
# 2. PIL crops head & shoulders, tones it, and dithers it to 1-bit like a label printer.
# The source portrait is never modified. Requires macOS 14+ (Vision foreground masks) and Pillow.
set -euo pipefail
cd "$(dirname "$0")/../.."

SRC=public/images/about/portrait.jpg
OUT=public/images/home/nametag-portrait.png
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$(dirname "$OUT")"
swift scripts/media/lift-subject.swift "$SRC" "$TMP/lifted.png"
python3 -I scripts/media/nametag-print.py "$TMP/lifted.png" "$OUT"
