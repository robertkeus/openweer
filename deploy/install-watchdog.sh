#!/usr/bin/env bash
# Installs the watchdog, or a new version of it. Run as root on the server:
#   bash /opt/openweer/deploy/install-watchdog.sh
#
# It runs as root, so it gets its own copy: what is in /opt/openweer belongs to
# the openweer user and changes with every deploy.
set -euo pipefail

from="$(cd "$(dirname "$0")" && pwd)"
to="${LIB_DIR:-/usr/local/lib/openweer-watchdog}"
units="${UNIT_DIR:-/etc/systemd/system}"

rm -rf "$to"
install -d -m 0755 "$to"
install -m 0644 "$from"/watchdog/*.py "$to/"
install -m 0644 "$from/openweer-watchdog.service" "$from/openweer-watchdog.timer" "$units/"
if command -v systemctl >/dev/null; then systemctl daemon-reload; fi
echo "installed in $to; look without changing anything: python3 $to --look"
