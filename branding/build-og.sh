#!/usr/bin/env bash
# Draw web/public/og.png from og.html. Requires Google Chrome and `npm ci` in web/.
set -euo pipefail

cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT

"$CHROME" --headless=new --user-data-dir="$PROFILE" --hide-scrollbars \
  --allow-file-access-from-files --window-size=1200,630 \
  --screenshot="$(cd .. && pwd)/web/public/og.png" "file://$PWD/og.html"
echo "✓ web/public/og.png"
