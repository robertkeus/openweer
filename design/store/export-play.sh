#!/usr/bin/env bash
# Renders the Google Play artwork from Elyx into fastlane/metadata/android/, in Google's sizes.
# Usage: design/store/export-play.sh   (needs `elyx` and `uv`)
# The app captures are design/store/play-*.png; replace those and run this again.
set -euo pipefail
cd "$(dirname "$0")/.."
out=../fastlane/metadata/android
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

render() { elyx render --no-annotations "screens/$1.elyx" --ref "$2" --scale "$3" -o "$tmp/$4.png" >/dev/null; }

render store-play-assets playIcon 1 icon
# nl-BE is not a language on Google Play: it is the custom store listing for Belgium.
# The newer languages keep all their panels in one file.
for lang in nl-NL en-US en-GB de-DE fr-FR nl-BE; do
  phone=store-play tablet=store-play-tablet assets=store-play-assets
  case $lang in
    nl-NL) suffix= ;;
    en-US) suffix=En ;;
    en-GB) suffix=Gb phone=store-british-play tablet=store-british-play assets=store-british-play ;;
    de-DE) suffix=De phone=store-german-play tablet=store-german-play assets=store-german-play ;;
    fr-FR) suffix=Fr phone=store-french-play tablet=store-french-play assets=store-french-play ;;
    nl-BE) suffix=Be phone=store-belgian-play tablet=store-belgian-play assets=store-belgian-play ;;
  esac
  mkdir -p "$out/$lang/images"/{phoneScreenshots,sevenInchScreenshots,tenInchScreenshots}
  n=0; for panel in A B C D E F G; do n=$((n + 1)); render "$phone" "play$panel$suffix" 2.5 "$lang.phoneScreenshots.$n" & done
  n=0; for panel in A B C; do n=$((n + 1)); render "$tablet" "playTablet$panel$suffix" 2 "$lang.tenInchScreenshots.$n" & done
  render "$assets" "playFeature$suffix" 1 "$lang.featureGraphic" &
  wait
done

# Google refuses an alpha channel in everything but the icon, and wants whole pixels.
uv run --project ../api --frozen python - "$tmp" "$out" <<'PY'
import sys
from pathlib import Path
from PIL import Image

tmp, out = map(Path, sys.argv[1:])
sizes = {"icon": (512, 512), "featureGraphic": (1024, 500), "phoneScreenshots": (1080, 1920), "tenInchScreenshots": (2560, 1440)}
limits = {"icon": 1_000_000}
langs = ("nl-NL", "en-US", "en-GB", "de-DE", "fr-FR", "nl-BE")


def save(image: Image.Image, target: Path, limit: int) -> None:
    image.save(target, optimize=True)
    if target.stat().st_size > limit:
        sys.exit(f"{target} is {target.stat().st_size} bytes, the limit is {limit}")


sources = sorted(tmp.glob("*.png"))
if len(sources) != 1 + 11 * len(langs):
    sys.exit(f"expected {1 + 11 * len(langs)} renders, found {len(sources)}")
for src in sources:
    # icon | <lang>.featureGraphic | <lang>.<folder>.<number>
    parts = src.stem.split(".")
    kind = parts[0] if len(parts) == 1 else parts[1]
    image = Image.open(src).convert("RGB")
    if image.size != sizes[kind]:
        sys.exit(f"{src.name} is {image.size}, expected {sizes[kind]}")
    if kind == "icon":
        image = image.convert("RGBA")  # Google asks for a 32-bit icon; it is opaque
    limit = limits.get(kind, 8_000_000)
    for lang in langs if len(parts) == 1 else parts[:1]:
        images = out / lang / "images"
        if len(parts) < 3:
            save(image, images / f"{kind}.png", limit)
            continue
        folders = [kind] + (["sevenInchScreenshots"] if kind == "tenInchScreenshots" else [])
        for folder in folders:
            save(image, images / folder / f"{parts[2]}.png", limit)
PY
