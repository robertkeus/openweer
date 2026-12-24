#!/usr/bin/env bash
# Keeps the disk from filling up: removes radar data older than KEEP_HOURS and
# empties container logs that have grown past LOG_MAX_MB. Safe to run any time;
# everything it removes is rebuilt from KNMI data within minutes. It never
# touches the databases (devices.db, events.db) or the manifests.
#
# The tiler and ingest clean up after themselves too. This is the safety net
# for when they can't, because a full disk is what stops them.
set -euo pipefail

DATA_DIR="${DATA_DIR:-/var/lib/docker/volumes/openweer_openweer-data/_data}"
LOG_DIR="${LOG_DIR:-/var/lib/docker/containers}"
KEEP_HOURS="${KEEP_HOURS:-24}"
LOG_MAX_MB="${LOG_MAX_MB:-200}"

[[ "$KEEP_HOURS" =~ ^[0-9]+$ && "$KEEP_HOURS" -ge 3 ]] || { echo "KEEP_HOURS must be 3 or more" >&2; exit 2; }
[[ -d "$DATA_DIR/tiles" ]] || { echo "No tiles directory in $DATA_DIR" >&2; exit 2; }

# Tile folders are named after the moment they show, so the name is the age.
cutoff="$(date -u -d "-${KEEP_HOURS} hours" +%Y%m%dT%H%MZ)"
cd "$DATA_DIR/tiles"
old="$(find . -mindepth 1 -maxdepth 1 -type d -printf '%f\n' \
    | { grep -E '^[0-9]{8}T[0-9]{4}Z$' || true; } | awk -v cutoff="$cutoff" '$0 < cutoff')"
count=0
if [[ -n "$old" ]]; then
    count="$(wc -l <<<"$old")"
    xargs -n 40 rm -rf -- <<<"$old"
fi

minutes=$((KEEP_HOURS * 60))
for dir in raw incoming; do
    [[ -d "$DATA_DIR/$dir" ]] && find "$DATA_DIR/$dir" -type f -mmin "+$minutes" -delete
done
[[ -d "$DATA_DIR/tiles_staging" ]] \
    && find "$DATA_DIR/tiles_staging" -mindepth 1 -maxdepth 1 -mmin "+$minutes" -exec rm -rf {} +
[[ -d "$LOG_DIR" ]] \
    && find "$LOG_DIR" -name '*-json.log' -size "+${LOG_MAX_MB}M" -exec truncate -s 0 {} +

read -r space files < <(df --output=pcent,ipcent "$DATA_DIR" | tail -1)
echo "removed $count radar folders older than $cutoff; disk $space full, files $files"
