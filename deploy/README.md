# OpenWeer — Production Deploy

Single-VM stack on Hetzner Cloud, behind Caddy with auto-TLS via Let's Encrypt.

## First-time setup

Assumes:
- Fresh Ubuntu 24.04 VM (Hetzner CPX21 or similar, 4 GB RAM minimum).
- DNS A records for `openweer.nl`, `openweer.be`, `openregenradar.de`, `openrainradar.com` and `openweer.de`, each also with `www.`, pointing at the VM's IPv4.
- Your SSH public key in `/root/.ssh/authorized_keys` (Hetzner adds this if you select it during create).

### 1. Bootstrap the VM

SSH in as root and run the setup script. It installs Docker + Compose, configures `ufw` (only 22/80/443), adds 2 GB of swap (a deploy builds on the same 4 GB that the site runs on), creates the `openweer` service user, clones the repo, and installs the systemd unit.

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

Merge to `main`. `openweer-autodeploy.timer` looks every 5 minutes and, once the `ci` workflow is green on the newest commit, runs [`auto-deploy.sh`](auto-deploy.sh). That builds only the services that changed, swaps them, and checks the site. If the new version does not come up healthy it puts the previous one back and skips that commit. The server asks GitHub, so GitHub needs no key to the server.

```bash
systemctl start openweer-autodeploy          # look now instead of within 5 minutes
journalctl -u openweer-autodeploy -n 50      # what it did
git -C /opt/openweer log -1 --oneline        # what is live
systemctl disable --now openweer-autodeploy.timer   # pause
```

To try a skipped commit again, for example after a network problem during the build:

```bash
sudo -u openweer git -C /opt/openweer update-ref -d refs/deploy/failed
systemctl start openweer-autodeploy
```

Changes to the systemd files in this folder are the exception: copy those to `/etc/systemd/system/` by hand and run `systemctl daemon-reload`. So is `cleanup.sh`, which runs as root from its own copy:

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
sudo -u openweer git reset --hard <sha>
sudo -u openweer docker compose up -d --build
docker compose restart caddy                        # only if Caddyfile changed
```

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
