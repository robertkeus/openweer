# OpenWeer — Production Deploy

Single-VM stack on Hetzner Cloud, behind Caddy with auto-TLS via Let's Encrypt.

## First-time setup

Assumes:
- Fresh Ubuntu 24.04 VM (Hetzner CPX21 or similar, 4 GB RAM minimum).
- DNS A records for `openweer.nl`, `openweer.be`, `openregenradar.de`, `openrainradar.com` and `openweer.de`, each also with `www.`, pointing at the VM's IPv4.
- Your SSH public key in `/root/.ssh/authorized_keys` (Hetzner adds this if you select it during create).

### 1. Bootstrap the VM

SSH in as root and run the setup script. It installs Docker + Compose, configures `ufw` (only 22/80/443), adds 2 GB of swap (only the first start builds the images, on the same 4 GB that the site runs on), creates the `openweer` service user, clones the repo, and installs the systemd unit.

```bash
ssh root@<IP>
curl -fsSL https://raw.githubusercontent.com/robertkeus/OpenRainRadar/main/deploy/setup-vm.sh | bash
```

### 2. Upload the production `.env`

The repo's `deploy/.env.example` is the template. Copy it locally, fill in the secrets, then `scp` it to the VM:

```bash
# on your laptop
cp deploy/.env.example /tmp/openweer.env
$EDITOR /tmp/openweer.env       # paste KNMI keys, GreenPT key, set OPENWEER_SITE_HOST
scp /tmp/openweer.env root@<IP>:/opt/openweer/.env

# on the VM
chown openweer:openweer /opt/openweer/.env
chmod 600 /opt/openweer/.env
```

### 3. Start the stack

```bash
systemctl enable --now openweer
systemctl status openweer
```

The first run pulls the base images, builds api/web/caddy, and brings everything up. Caddy's first request triggers Let's Encrypt — watch logs to confirm:

```bash
cd /opt/openweer
docker compose logs -f caddy
# Look for: "certificate obtained successfully"
```

Once green, hit https://openweer.nl in your browser.

### 4. Switch on automatic deploys

```bash
systemctl enable --now openweer-autodeploy.timer
```

---

## Operations

### Logs

```bash
cd /opt/openweer
docker compose logs -f                  # everything
docker compose logs -f caddy            # TLS / requests / rate-limit hits
docker compose logs -f api              # FastAPI events; requests are in the caddy log
docker compose logs -f ingest           # KNMI MQTT subscriber
docker compose logs -f tiler            # PNG tile renders
```

### Deploying

Merge to `main`. `openweer-autodeploy.timer` looks every 5 minutes and, once the `ci` workflow is green on the newest commit, runs [`auto-deploy.sh`](auto-deploy.sh). That downloads the images of the services that changed, swaps them, and checks the site. If the new version does not come up healthy it puts the previous one back and skips that commit. The server asks GitHub, so GitHub needs no key to the server.

The server builds nothing. The last job of `ci`, `publish`, builds the images and puts them on GitHub as `ghcr.io/robertkeus/openrainradar/{api,web,caddy}`, with the commit as their tag. `ci` is only green once they are there. If one still can't be downloaded, the live site stays as it is and the next run tries again; `journalctl` then says "can't download the images". A pull request builds the images too, without publishing them, so one that can't be built shows up as a red check.

#### Who can reach the images

- **Reading:** everyone, once the packages are public. They hold the public code and its dependencies, nothing else. Secrets are only in `/opt/openweer/.env` and `/opt/openweer/secrets` on the server, which are never part of an image. Keep it that way: no secret in a Dockerfile, a build argument or the repository. Public also means that the server needs no key to download them.
- **Publishing:** only the `publish` job, with a token that GitHub makes for that one run. It only runs on `main`, after all tests. A pull request from a fork gets a token that can't publish. Don't give anyone else write access to the packages, and no other workflow `packages: write`: what is published there runs on the server.
- **Changing `main`:** only the owner, through a pull request. So the owner's GitHub account is the key to the server: keep two-factor login on.

A new package can start out private, and then deploys wait. Make it public once per package, on GitHub under Packages → the package → Package settings → Change visibility. This can't be undone.

```bash
systemctl start openweer-autodeploy          # look now instead of within 5 minutes
journalctl -u openweer-autodeploy -n 50      # what it did
git -C /opt/openweer log -1 --oneline        # what is live
systemctl disable --now openweer-autodeploy.timer   # pause
```

To try a skipped commit again, for example after a problem on the server itself:

```bash
sudo -u openweer git -C /opt/openweer update-ref -d refs/deploy/failed
systemctl start openweer-autodeploy
```

The watchdog has its own copy too, see [Watchdog](#watchdog). Changes to the systemd files in this folder are the exception: copy those to `/etc/systemd/system/` by hand and run `systemctl daemon-reload`. So is `cleanup.sh`, which runs as root from its own copy:

```bash
install -m 0755 /opt/openweer/deploy/cleanup.sh /usr/local/sbin/openweer-cleanup && systemctl start openweer-cleanup
```

### Disk pressure

The stack cleans up after itself: raw KNMI files and abandoned downloads go after 3 hours, radar tiles as soon as their frame leaves the slider, container logs are capped at 30 MB per service. A full disk shows up as datasets that stop one by one, the 900 MB HARMONIE file first. To look:

```bash
df -h / && df -i /
docker system df
du -sh /var/lib/docker/volumes/*openweer-data/_data/*
```

As a safety net, `openweer-cleanup.timer` runs `cleanup.sh` every hour: radar data older than 24 hours goes, container logs over 200 MB or with lines older than 6 days are emptied (the privacy policy promises 14 days at most, and a snapshot can hold them for 7 more), Docker's build layers are kept under 10 GB and the system journal under 500 MB. It works even when the disk is full and the services can't clean up themselves. See what it did with `journalctl -u openweer-cleanup`.

Each deploy also removes the images it replaced. Images you tag yourself as a way back (`before-...`) are never removed automatically: `docker image rm <name>` once you no longer need them.

### Data alarm

`https://openweer.nl/api/health/data` answers 503 as soon as one KNMI dataset goes stale (`/api/health` stays 200 while the API process is up). The `data-alarm` workflow checks it every half hour; GitHub mails the repository owner when it fails.

The same workflow checks `https://openweer.nl/api/health/server`. That answers 503 when the watchdog has seen a problem for half an hour without solving it, or has not been heard from for 15 minutes.

### Watchdog

`openweer-watchdog.timer` runs [`watchdog/`](watchdog/) every minute. It checks the memory of each service, the memory, swap and disk of the server, and whether the site answers. What is wrong for three checks in a row it tries to solve itself:

| Problem | What it does |
|---|---|
| A service uses more than 80 % of its memory limit | restarts that service |
| Less than 8 % of the server's memory is available | restarts the largest service |
| A service stopped, or does not answer | restarts it |
| The disk is more than 90 % full | runs `cleanup.sh` |
| Swap is more than 80 % full, or a service crashed | only reports it |

The same action runs at most once per half hour, and nothing happens during a deploy. While the API restarts, Caddy lets visitors wait for it.

Install it, or a new version after a change in `watchdog/`:

```bash
bash /opt/openweer/deploy/install-watchdog.sh
python3 /usr/local/lib/openweer-watchdog --look     # measures, changes nothing
systemctl enable --now openweer-watchdog.timer
journalctl -u openweer-watchdog -n 50               # what it did
```

**Waking Claude.** The watchdog can start a [cloud task](https://code.claude.com/docs/en/routines) in which Claude looks for the cause. It sends one message for all news, and not about the same problem again within six hours. This only adds to the above: without Claude the server still helps itself.

1. Make the key with which Claude may look and act, and restart the API to use it:
   ```bash
   echo "OPENWEER_OPS_KEY=$(openssl rand -hex 32)" >> /opt/openweer/.env
   cd /opt/openweer && docker compose up -d api
   ```
2. On claude.ai/code, make an environment with network access "Limited", `openweer.nl` as allowed domain, and that key as a network secret (Bearer) for `openweer.nl`. Not as an environment variable: those can be read in a session.
3. Make a task in that environment for this repository, with the prompt from [`claude-alarm.md`](claude-alarm.md) and an API trigger. That gives an address and a token, which is shown once.
4. Put both on the server, and send a test message:
   ```bash
   install -m 0600 /dev/null /etc/openweer-watchdog.env
   nano /etc/openweer-watchdog.env     # CLAUDE_ALARM_URL=... and CLAUDE_ALARM_TOKEN=...
   set -a; . /etc/openweer-watchdog.env; set +a; python3 /usr/local/lib/openweer-watchdog --test
   ```

With the key, `/api/ops` shows the measurements and takes one of five actions: restart the API, ingest, tiler or web, or clean up. The API does not carry them out. It leaves an empty file with the name of the action, and the watchdog does it at its next check, at most six a day. To close it, empty `OPENWEER_OPS_KEY`.

### Updating the OS

`unattended-upgrades` runs nightly for security patches. Reboots aren't automatic — check `/var/run/reboot-required` once a week:

```bash
[ -f /var/run/reboot-required ] && reboot
```

### Backups

Hetzner snapshots (the +20% backup option at create time) cover the entire VM daily, 7-day retention. The data is reproducible from KNMI in a few hours of MQTT subscription, so this is mostly insurance against human error.

### Rolling back

A version that does not start is rolled back by itself. If something else turns out to be wrong, revert the commit on `main`; the revert goes live like any other change. If that takes too long:

```bash
systemctl disable --now openweer-autodeploy.timer   # or it deploys main again
cd /opt/openweer
git log --oneline -10                               # find the last good commit
sudo -u openweer git reset --hard <sha>             # the full 40 characters
for s in api:api api:ingest api:tiler web:web caddy:caddy; do
    image="ghcr.io/robertkeus/openrainradar/${s%:*}:$(sudo -u openweer git rev-parse HEAD)"
    docker pull "$image" && docker tag "$image" "openweer-${s#*:}:latest" && docker rmi "$image"
done
sudo -u openweer docker compose up -d
docker compose restart caddy                        # only if Caddyfile changed
```

Commits from before January 2027 have no image on GitHub. For those, use `sudo -u openweer docker compose up -d --build` instead of the loop, which builds on the server.

Switch the timer back on once `main` is fixed.

---

## Architecture refresher

```
                    ┌───────────────────────┐
   :80, :443  ─────►│ caddy (TLS, rate-     │
                    │  limit, static tiles, │
                    │  reverse-proxy)       │
                    └─────┬──────────┬──────┘
                          │ /api/*   │ /*
                          ▼          ▼
                       ┌──────┐  ┌──────┐
                       │ api  │  │ web  │
                       │ :8000│  │ :3000│  React Router SSR
                       └──┬───┘  └──────┘
                          │
                          ▼ reads
                    ┌─────────────────┐
                    │ openweer-data   │ ← shared volume
                    │  raw/   tiles/  │
                    └────▲────────▲───┘
                         │        │
                       writes   writes
                         │        │
                    ┌────┴────┐ ┌─┴───────┐
                    │ ingest  │ │ tiler   │
                    │ (MQTT)  │ │ (HDF5→  │
                    └─────────┘ │  PNG)   │
                                └─────────┘
```
