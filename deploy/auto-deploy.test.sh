#!/usr/bin/env bash
# Runs auto-deploy.sh against a real git repository, with docker and curl
# replaced by stand-ins that write down what they were asked to do.
#   bash deploy/auto-deploy.test.sh
# shellcheck disable=SC2034  # check runs its argument, so shellcheck misses what that uses
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/auto-deploy.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
export CALLS="$WORK/calls" APP_DIR="$WORK/app" IMAGES=registry/repo SETTLE_SECONDS=0

mkdir "$WORK/bin"
cat > "$WORK/bin/docker" <<'STUB'
#!/usr/bin/env bash
echo "docker $*" >> "$CALLS"
if [[ -n "${FAIL_ON:-}" && "$*" == *"$FAIL_ON"* ]]; then exit 1; fi
if [[ -n "${STOP_ON:-}" && "$*" == *"$STOP_ON"* ]]; then kill -TERM "$PPID"; fi
case "$*" in
    "compose ps -q "*) echo "id-${*: -1}" ;;
    "compose ps -aq") echo id-all ;;
    "inspect -f {{.Image}}"*) echo "sha-${*: -1}" ;;
    "inspect -f {{.Name}}"*) echo "/web ${CONTAINER_STATE:-running} then" ;;
    "images --format"*) echo "registry/repo/web:old" ;;
esac
STUB
cat > "$WORK/bin/curl" <<'STUB'
#!/usr/bin/env bash
if [[ "$*" == *api.github.com* ]]; then echo "{ \"total_count\": ${GREEN:-1} }"; exit; fi
echo "curl ${*: -1}" >> "$CALLS"
[[ "$*" != *"${SITE_BROKEN:-nothing}" ]]
STUB
chmod +x "$WORK/bin/"*
export PATH="$WORK/bin:$PATH"

name="" failures=0
start_case() {
    name="$1"
    rm -rf "$WORK/origin" "$APP_DIR"
    git init -q -b main "$WORK/origin"
    (cd "$WORK/origin" && mkdir -p api/tests web caddy ios \
        && touch api/a api/tests/a web/a caddy/a ios/a Caddyfile docker-compose.yml \
        && git add . && git commit -qm first)
    git clone -q "$WORK/origin" "$APP_DIR"
    first="$(git -C "$APP_DIR" rev-parse HEAD)"
}
push() {
    local file
    for file in "$@"; do echo change >> "$WORK/origin/$file"; done
    git -C "$WORK/origin" commit -qam "change $*"
    latest="$(git -C "$WORK/origin" rev-parse HEAD)"
}
run() { : > "$CALLS"; status=0; env "$@" bash "$SCRIPT" > "$WORK/out" 2>&1 || status=$?; }
check() {
    if ! eval "$1"; then
        failures=$((failures + 1))
        echo "FAIL: $name: $1"
        sed 's/^/    out: /' "$WORK/out"
        sed 's/^/    call: /' "$CALLS"
    fi
}
live() { git -C "$APP_DIR" rev-parse HEAD; }
deploy_ref() { git -C "$APP_DIR" rev-parse -q --verify "refs/deploy/$1" || echo none; }
# The services that got the image GitHub made of the newest commit.
replaced() { sed -n "s|^docker tag registry/repo/[a-z]*:$latest openweer-\\(.*\\):latest|\\1|p" "$CALLS" | xargs; }
called() { grep -q -- "$1" "$CALLS"; }

start_case "nothing new"
run
check '[[ $status == 0 && ! -s "$CALLS" ]]'

start_case "CI not green"
push web/a
run GREEN=0
check '[[ $status == 0 && ! -s "$CALLS" && $(live) == "$first" ]]'

start_case "only app and test files"
push ios/a api/tests/a
run
check '[[ $status == 0 && ! -s "$CALLS" && $(live) == "$latest" ]]'

start_case "website"
push web/a
run
check '[[ $status == 0 && $(replaced) == web && $(live) == "$latest" ]]'
check 'called "docker pull -q registry/repo/web:$latest" && called "docker rmi registry/repo/web:old"'
check '! called "restart caddy" && [[ $(deploy_ref previous) == none ]]'

start_case "api"
push api/a
run
check '[[ $(replaced) == "api ingest tiler" && $(live) == "$latest" ]]'
check 'called "docker tag registry/repo/api:$latest openweer-tiler:latest"'

start_case "compose file"
push docker-compose.yml
run
check '[[ $(replaced) == "api ingest tiler web caddy" ]]'

start_case "Caddyfile"
push Caddyfile
run
check '[[ $status == 0 && -z $(replaced) && $(live) == "$latest" ]]'
check 'called "caddy validate" && called "restart caddy"'

start_case "wrong Caddyfile never reaches the site"
push Caddyfile
run FAIL_ON="caddy validate"
check '[[ $status == 1 && $(live) == "$first" ]] && ! called "restart caddy"'

start_case "one of the images is not there yet"
push web/a caddy/a
run FAIL_ON="pull -q registry/repo/caddy"
check '[[ $status == 1 && $(live) == "$first" && $(deploy_ref failed) == none && $(deploy_ref previous) == none ]]'
check '! called "docker tag" && ! called "docker compose" && grep -q "trying again" "$WORK/out"'
run
check '[[ $status == 0 && $(replaced) == "web caddy" && $(live) == "$latest" ]]'

start_case "stopped while downloading"
push web/a
run STOP_ON="pull -q"
check '[[ $status != 0 && $(live) == "$first" && $(deploy_ref failed) == none ]] && ! called "docker tag"'

start_case "a failed commit is skipped until main moves on"
push web/a Caddyfile
run FAIL_ON="caddy validate"
check '[[ $status == 1 && $(deploy_ref failed) == "$latest" && $(deploy_ref previous) == none ]]'
run
check '[[ $status == 0 && ! -s "$CALLS" ]]'
push web/a
run
check '[[ $status == 0 && $(live) == "$latest" ]]'

for broken in SITE_BROKEN=openweer.nl/ SITE_BROKEN=/api/health CONTAINER_STATE=restarting; do
    start_case "goes back: $broken"
    push web/a
    run "$broken"
    check '[[ $status == 1 && $(live) == "$first" && $(deploy_ref failed) == "$latest" ]]'
    check 'called "tag sha-id-web openweer-web:rollback" && called "tag openweer-web:rollback openweer-web:latest"'
done

start_case "running image is gone"
push web/a
run FAIL_ON="tag sha-id-web"
check '[[ $status == 0 && $(live) == "$latest" ]]'
check 'called "tag openweer-web:latest openweer-web:rollback"'

start_case "running image is gone and the new version is broken"
push web/a
run FAIL_ON="tag sha-id-web" SITE_BROKEN=/api/health
check '[[ $status == 1 && $(live) == "$first" && $(deploy_ref failed) == "$latest" ]]'
check 'called "tag openweer-web:rollback openweer-web:latest"'

start_case "no image to go back to"
push web/a
run FAIL_ON="openweer-web:rollback"
check '[[ $status == 1 && -z $(replaced) && $(live) == "$first" ]]'

start_case "stopped halfway"
push web/a
run STOP_ON="tag registry/repo"
check '[[ $status != 0 && $(live) == "$first" && $(deploy_ref failed) == none ]]'
run
check '[[ $status == 0 && $(live) == "$latest" ]]'

start_case "cut off by a crash"
push web/a
git -C "$APP_DIR" update-ref refs/deploy/previous "$first"
git -C "$APP_DIR" pull -q
run
check '[[ $status == 0 && $(replaced) == web && $(live) == "$latest" && $(deploy_ref previous) == none ]]'

start_case "files changed by hand"
push web/a
echo mine >> "$APP_DIR/web/a"
run
check '[[ $status == 1 && ! -s "$CALLS" && $(live) == "$first" ]] && grep -q mine "$APP_DIR/web/a"'

if ((failures)); then exit 1; fi
echo "auto-deploy: all cases pass"
