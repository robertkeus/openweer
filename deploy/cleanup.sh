#!/usr/bin/env bash
# Keeps the disk from filling up: removes radar data older than KEEP_HOURS,
# empties container logs that have grown past LOG_MAX_MB or hold something older
# than LOG_MAX_DAYS, and caps Docker's build layers and the system journal. Safe
# to run any time: the radar data is rebuilt from KNMI within minutes, the build
# layers by the next build.
# It never touches the databases (devices.db, events.db), the manifests, or
# Docker images and volumes.
#
# The tiler and ingest clean up after themselves too. This is the safety net
# for when they can't, because a full disk is what stops them.
set -euo pipefail

DATA_DIR="${DATA_DIR:-/var/lib/docker/volumes/openweer_openweer-data/_data}"
LOG_DIR="${LOG_DIR:-/var/lib/docker/containers}"
KEEP_HOURS="${KEEP_HOURS:-24}"
LOG_MAX_MB="${LOG_MAX_MB:-200}"
# The privacy policy promises at most 14 days. A snapshot of the server can hold
# a log for 7 days more, and this script runs once an hour.
LOG_MAX_DAYS="${LOG_MAX_DAYS:-6}"
BUILD_CACHE_MAX_GB="${BUILD_CACHE_MAX_GB:-10}"
JOURNAL_MAX_MB="${JOURNAL_MAX_MB:-500}"

[[ "$KEEP_HOURS" =~ ^[0-9]+$ && "$KEEP_HOURS" -ge 3 ]] || { echo "KEEP_HOURS must be 3 or more" >&2; exit 2; }
[[ "$LOG_MAX_DAYS" =~ ^[0-9]+$ && "$LOG_MAX_DAYS" -ge 1 ]] || { echo "LOG_MAX_DAYS must be 1 or more" >&2; exit 2; }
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

# Docker only limits how large a log gets, so on a quiet day it can go back weeks.
# It writes the time at the end of each line, and the first line is the oldest.
# Lines can't be taken out of a file Docker is writing to, so the whole file goes.
emptied=0
if [[ -d "$LOG_DIR" ]]; then
    log_cutoff="$(date -u -d "-${LOG_MAX_DAYS} days" +%Y-%m-%dT%H:%M:%S)"
    while IFS= read -r -d '' file; do
        oldest="$({ head -n 1 "$file" | grep -oE '"time":"[0-9T:-]+' || true; } | tail -n 1)"
        oldest="${oldest#'"time":"'}"
        if [[ -n "$oldest" && "$oldest" < "$log_cutoff" ]]; then
            truncate -s 0 "$file"
            emptied=$((emptied + 1))
        fi
    done < <(find "$LOG_DIR" -name '*-json.log*' -size +0 -print0)
fi

# Every build leaves layers behind; the least recently used go first. A problem
# with one of these must not stop the other, nor hide what was removed above.
# Leave apt's downloads alone: clearing them can break an update that is running.
tidy() { "$@" >/dev/null || echo "could not run: $*" >&2; }
if command -v docker >/dev/null; then
    tidy docker builder prune --force --max-used-space "${BUILD_CACHE_MAX_GB}GB"
fi
if command -v journalctl >/dev/null; then
    tidy journalctl --quiet --vacuum-size="${JOURNAL_MAX_MB}M"
fi

read -r space files < <(df --output=pcent,ipcent "$DATA_DIR" | tail -1)
echo "removed $count radar folders older than $cutoff; emptied $emptied logs older than $LOG_MAX_DAYS days; disk $space full, files $files"
