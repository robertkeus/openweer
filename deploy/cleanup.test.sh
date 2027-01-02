#!/usr/bin/env bash
# Tests cleanup.sh in a throwaway folder, with stand-ins for docker and
# journalctl. Needs GNU date and find, so run it on Linux:
#   docker run --rm -v "$PWD/deploy:/deploy:ro" ubuntu:24.04 bash /deploy/cleanup.test.sh
# shellcheck disable=SC2034  # the checks are strings, so shellcheck can't see what they use
set -euo pipefail

script="$(cd "$(dirname "$0")" && pwd)/cleanup.sh"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
data="$work/data" logs="$work/logs" bin="$work/bin" calls="$work/calls"
failed=0

check() { if eval "$2"; then echo "ok    $1"; else echo "FAIL  $1"; failed=1; fi; }
stamp() { date -u -d "$1" +%Y%m%dT%H%MZ; }
stub() { printf '#!/bin/sh\necho "%s $*" >> "%s"\nexit %s\n' "$1" "$calls" "$2" > "$bin/$1"; chmod +x "$bin/$1"; }
run() { : > "$calls"; status=0; PATH="$bin:$PATH" DATA_DIR="$data" LOG_DIR="$logs" bash "$script" >"$work/out" 2>&1 || status=$?; }

mkdir -p "$bin" "$logs/c1" "$data"/{tiles,raw/radar,incoming,tiles_staging,manifests}
old_tile="$data/tiles/$(stamp '-30 hours')" new_tile="$data/tiles/$(stamp '-1 hour')"
mkdir "$old_tile" "$new_tile"
touch "$data"/{devices.db,events.db,manifests/frames.json,raw/radar/new.h5}
touch -d '-30 hours' "$data"/{devices.db,events.db,manifests/frames.json,raw/radar/old.h5,incoming/old.part}
truncate -s 201M "$logs/c1/c1-json.log"
line() { printf '{"log":"a \\"time\\":\\"2001-01-01T00:00:00 b\\n","stream":"stdout","time":"%s"}\n' "$(date -u -d "$1" +%Y-%m-%dT%H:%M:%S.123456789Z)"; }
mkdir "$logs/c2"
{ line '-7 days'; line '-1 minute'; } > "$logs/c2/c2-json.log"
line '-8 days' > "$logs/c2/c2-json.log.1"
{ line '-5 days'; line '-1 minute'; } > "$logs/c2/fresh-json.log"
for tool in docker journalctl apt-get; do stub "$tool" 0; done

run
check "succeeds"                          '[[ $status == 0 ]]'
check "removes old radar data"            '[[ ! -e $old_tile && ! -e $data/raw/radar/old.h5 && ! -e $data/incoming/old.part ]]'
check "keeps recent radar data"           '[[ -d $new_tile && -e $data/raw/radar/new.h5 ]]'
check "keeps databases and manifests"     '[[ -e $data/devices.db && -e $data/events.db && -e $data/manifests/frames.json ]]'
check "empties a container log over 200 MB" '[[ ! -s $logs/c1/c1-json.log ]]'
check "empties a log older than 6 days"   '[[ ! -s $logs/c2/c2-json.log && ! -s $logs/c2/c2-json.log.1 ]]'
check "keeps a more recent log"           '[[ $(wc -l < "$logs/c2/fresh-json.log") == 2 ]]'
check "says how many logs it emptied"     'grep -q "emptied 2 logs" "$work/out"'
check "caps the build layers"             'grep -qx "docker builder prune --force --max-used-space 10GB" "$calls"'
check "touches nothing else in Docker"    '[[ $(grep -c "^docker" "$calls") == 1 ]]'
check "caps the journal"                  'grep -qx "journalctl --quiet --vacuum-size=500M" "$calls"'
check "leaves apt alone"                  '! grep -q "^apt" "$calls"'

stub docker 1
run
check "carries on when Docker fails"      '[[ $status == 0 ]] && grep -q "^journalctl" "$calls"'
check "says that Docker failed"           'grep -q "could not run: docker" "$work/out"'

exit "$failed"
