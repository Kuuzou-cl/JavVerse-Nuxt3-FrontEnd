#!/usr/bin/env bash
# One-time setup of the JavVerse website on the VPS (run as root), after the API's own
# server-setup.sh, which installs Node, pm2, nginx and the firewall. It runs next to Jav4Free,
# whose nginx.conf has the default server:
#   bash server-setup.sh
# Clones the repo into /opt/javverse-web and deploys it: builds and starts the site, then
# points nginx at it. Only the site is public, not the API. Safe to re-run.
# The DNS of javverse.watch and www must already point here: the HTTPS certificate is
# requested first, because deploy/nginx.conf needs it.
set -euo pipefail

APP=/opt/javverse-web
REPO=https://github.com/Kuuzou-cl/JavVerse-Nuxt3-FrontEnd.git

for cmd in git node pm2 nginx; do
  command -v "$cmd" >/dev/null || { echo "$cmd is missing: run the API's server-setup.sh first"; exit 1; }
done

if [ ! -d "$APP/.git" ] && ss -ltnH 'sport = :3002' | grep -q .; then
  echo "port 3002 is already in use: change it in ecosystem.config.js, deploy/nginx.conf and scripts/deploy.sh"
  exit 1
fi

if [ ! -f /etc/letsencrypt/live/javverse.watch/fullchain.pem ]; then
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq certbot python3-certbot-nginx
  # Renewed by certbot.timer, with these same options.
  certbot certonly --nginx --non-interactive --agree-tos --register-unsafely-without-email \
    --cert-name javverse.watch -d javverse.watch -d www.javverse.watch \
    --deploy-hook 'systemctl reload nginx'
fi

[ -d "$APP/.git" ] || git clone --quiet "$REPO" "$APP"
cd "$APP"
bash scripts/deploy.sh
