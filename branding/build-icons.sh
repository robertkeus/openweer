#!/usr/bin/env bash
# Rasterize the web icons from branding/icon.svg + favicon.svg.
# The iPhone app keeps its own light, dark and tinted set in AppIcon.appiconset.
# Requires: rsvg-convert, npx.
set -euo pipefail

cd "$(dirname "$0")"
REPO_ROOT="$(cd .. && pwd)"

SRC_ICON="icon.svg"
SRC_FAV="favicon.svg"

WEB_PUB="$REPO_ROOT/web/public"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "→ Web PWA icons 192/512"
rsvg-convert -w 192 -h 192 "$SRC_ICON" -o "$WEB_PUB/icon-192.png"
rsvg-convert -w 512 -h 512 "$SRC_ICON" -o "$WEB_PUB/icon-512.png"

echo "→ Web favicon.svg"
cp "$SRC_FAV" "$WEB_PUB/favicon.svg"

echo "→ favicon.ico (16/32/48)"
rsvg-convert -w 16  -h 16  "$SRC_FAV" -o "$TMP/fav-16.png"
rsvg-convert -w 32  -h 32  "$SRC_FAV" -o "$TMP/fav-32.png"
rsvg-convert -w 48  -h 48  "$SRC_FAV" -o "$TMP/fav-48.png"
npx --yes png-to-ico "$TMP/fav-16.png" "$TMP/fav-32.png" "$TMP/fav-48.png" > "$WEB_PUB/favicon.ico"

echo "✓ Done"
