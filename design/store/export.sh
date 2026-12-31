#!/usr/bin/env bash
# Renders the App Store artwork from Elyx into fastlane/, in Apple's exact sizes.
# Usage: design/store/export.sh   (needs `elyx` and `uv`)
# One iPhone size is enough: App Store Connect scales it down for smaller phones.
set -euo pipefail
cd "$(dirname "$0")/.."
shots=../fastlane/screenshots creative=../fastlane/creative
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$shots"/{nl-NL,en-US} "$creative"/{nl-NL,en-US}

render() { elyx render --no-annotations "screens/$1.elyx" --ref "$2" --scale "$3" -o "$tmp/$4.png" >/dev/null; }

for lang in nl-NL en-US; do
  suffix=; [[ $lang == en-US ]] && suffix=En
  n=0; for panel in A B C D E F; do n=$((n + 1)); render store-iphone "iphone$panel$suffix" 3 "$lang.iphone-$n" & done
  n=0; for panel in A B C D E; do n=$((n + 1)); render store-ipad "ipad$panel$suffix" 2 "$lang.ipad-$n" & done
  render store-assets "header$suffix" 2 "$lang.header" &
  render store-assets "searchResult$suffix" 2 "$lang.search-results" &
  wait
done

# Apple refuses an alpha channel, and wants whole pixels.
uv run --project ../api --frozen python - "$tmp" "$shots" "$creative" <<'PY'
import sys
from pathlib import Path
from PIL import Image

tmp, shots, creative = map(Path, sys.argv[1:])
sizes = {"iphone": (1320, 2868), "ipad": (2752, 2064), "header": (3840, 1646), "search-results": (3840, 2560)}
for src in sorted(tmp.glob("*.png")):
    lang, name = src.stem.split(".")
    kind = name if name in sizes else name.split("-")[0]
    image = Image.open(src).convert("RGB")
    if image.size != sizes[kind]:
        sys.exit(f"{src.name} is {image.size}, expected {sizes[kind]}")
    folder = creative if name in sizes else shots
    image.save(folder / lang / f"{name}.png", optimize=True)
PY
