#!/usr/bin/env bash
# Puts main live once its CI run is green. openweer-autodeploy.timer runs this
# every 5 minutes as the openweer user; most of the time there is nothing to do.
#
# GitHub builds the images (the publish job of the ci workflow). They are
# downloaded before the running site is touched, and only for the services that
# changed. If one can't be downloaded, nothing changes and the next run tries
# again. If the new version does not come up healthy, the previous one is put
# back and the failed commit is skipped until main moves on.
#
# HEAD is what is live. Two git refs hold the rest:
#   refs/deploy/previous  set during a deploy: where to go back to
#   refs/deploy/failed    the commit to skip
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/openweer}"
REPO="${REPO:-robertkeus/OpenRainRadar}"
IMAGES="${IMAGES:-ghcr.io/robertkeus/openrainradar}"
SITE_HOST="${SITE_HOST:-openweer.nl}"
SETTLE_SECONDS="${SETTLE_SECONDS:-20}"

ref() { git rev-parse -q --verify "$1" || true; }

ci_is_green() {
    local runs
    # -L: GitHub answers with a redirect once the repository has a new name.
    runs="$(curl -fsSL --retry 2 --max-time 20 \
        "https://api.github.com/repos/$REPO/actions/workflows/ci.yml/runs?head_sha=$1&branch=main&event=push&status=success&per_page=1")" \
        || return 1
    grep -Eq '"total_count": *[1-9]' <<<"$runs"
}

changed() { ! git diff --quiet "$live" "$target" -- "$@"; }

changed_services() {
    if changed docker-compose.yml; then
        echo "api ingest tiler web caddy"
        return
    fi
    # ingest and tiler run the same image as the api, see published_image.
    if changed api ':!api/tests'; then echo "api ingest tiler"; fi
    if changed web; then echo "web"; fi
    if changed caddy; then echo "caddy"; fi
}

# Keeps the image a service runs on, to go back to. A container can outlive its
# image; then the last build is kept, which is what a restart would use as well.
keep_image() {
    docker tag "$(docker inspect -f '{{.Image}}' "$2")" "openweer-$1:rollback" && return
    echo "the image $1 runs on is gone, keeping openweer-$1:latest to go back to"
    docker tag "openweer-$1:latest" "openweer-$1:rollback"
}

published_image() {
    case "$1" in
        ingest | tiler) echo "$IMAGES/api:$target" ;;
        *) echo "$IMAGES/$1:$target" ;;
    esac
}

download() {
    local service
    for service in "$@"; do
        docker pull -q "$(published_image "$service")" >/dev/null || return 1
    done
}

# Takes the names of the registry off, also those a failed deploy left behind, so
# that an image goes away once no service uses it.
tidy_images() {
    docker images --format '{{.Repository}}:{{.Tag}}' "$IMAGES/*" | xargs -r docker rmi >/dev/null || true
    docker image prune -f --filter label=com.docker.compose.project=openweer >/dev/null || true
}

containers() {
    # shellcheck disable=SC2046  # one argument per container
    docker inspect -f '{{.Name}} {{.State.Status}} {{.State.StartedAt}}' $(docker compose ps -aq)
}

# Compose calls a service without a health check "up" the moment it starts, so
# look twice to catch one that keeps crashing.
check_containers() {
    local before
    before="$(containers)"
    sleep "$SETTLE_SECONDS"
    if grep -qv ' running ' <<<"$before" || [[ "$(containers)" != "$before" ]]; then
        echo "a container keeps stopping:"
        containers
        return 1
    fi
}

# Asks Caddy on this machine, so a problem at Cloudflare can't undo a deploy.
check_site() {
    local path
    for path in / /api/health; do
        curl -fsS -o /dev/null --retry 10 --retry-all-errors --retry-delay 3 --max-time 10 \
            --resolve "$SITE_HOST:443:127.0.0.1" "https://$SITE_HOST$path" || return 1
    done
}

start() { docker compose up -d --no-build --remove-orphans --wait --wait-timeout 180; }

roll_back() {
    set +e
    trap - EXIT
    echo "deploy of ${target:0:7} failed, going back to ${live:0:7}"
    # Being stopped, by a reboot for example, says nothing about the commit.
    if [[ -z "$stopped" ]]; then git update-ref refs/deploy/failed "$target"; fi
    git reset -q --hard "$live"
    local service
    for service in $saved; do
        docker tag "openweer-$service:rollback" "openweer-$service:latest"
    done
    start
    if [[ -n "$caddy_restarted" ]]; then docker compose restart caddy; fi
    if check_site; then
        git update-ref -d refs/deploy/previous
        echo "${live:0:7} is live again"
    else
        echo "THE SITE IS DOWN: ${live:0:7} did not come back either"
    fi
    exit 1
}

main() {
    cd "$APP_DIR"

    local previous
    previous="$(ref refs/deploy/previous)"
    if [[ -n "$previous" ]]; then
        echo "the last deploy was cut off, starting again from ${previous:0:7}"
        git reset -q --hard "$previous"
    fi

    git fetch -q origin main
    live="$(git rev-parse HEAD)"
    target="$(git rev-parse origin/main)"
    if [[ "$target" == "$live" || "$target" == "$(ref refs/deploy/failed)" ]]; then
        return
    fi
    if ! git diff --quiet HEAD; then
        echo "files in $APP_DIR were changed by hand, not deploying over them" >&2
        return 1
    fi
    if ! ci_is_green "$target"; then
        echo "waiting for green CI on ${target:0:7}"
        return
    fi

    local services service container
    services="$(changed_services | xargs)"
    saved=""
    caddy_restarted=""
    stopped=""
    # shellcheck disable=SC2086  # one argument per service
    if ! download $services; then
        echo "can't download the images of ${target:0:7}, trying again at the next run" >&2
        return 1
    fi
    echo "deploying ${target:0:7} (was ${live:0:7}), to replace: ${services:-nothing}"

    trap roll_back EXIT
    trap 'stopped=1; exit 143' INT TERM
    git update-ref refs/deploy/previous "$live"
    git merge -q --ff-only "$target"

    for service in $services; do
        container="$(docker compose ps -q "$service")"
        if [[ -n "$container" ]]; then
            keep_image "$service" "$container"
            saved="$saved $service"
        fi
    done
    for service in $services; do
        docker tag "$(published_image "$service")" "openweer-$service:latest"
    done
    if changed Caddyfile caddy; then
        docker compose run --rm --no-deps -T caddy \
            caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile
    fi
    if [[ -n "$services" ]] || changed Caddyfile; then
        start
        # Caddyfile is mounted as one file and git replaces that file, so the
        # running container keeps the old one until it restarts.
        if changed Caddyfile; then
            caddy_restarted=1
            docker compose restart caddy
        fi
        check_containers
        check_site
    fi

    trap - EXIT
    git update-ref -d refs/deploy/previous
    echo "${target:0:7} is live"

    if [[ -n "$services" ]]; then tidy_images; fi
}

main "$@"
