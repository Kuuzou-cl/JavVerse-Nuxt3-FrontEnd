#!/usr/bin/env bash
# Runs on the VPS on every push to main (via .github/workflows/deploy.yml):
# updates /opt/javverse-web to origin/main, builds, and reloads the site with zero
# downtime. Each build is copied to releases/<commit>, so the running site is never
# touched while building; if the new release fails its health check, the previous one
# is restored. nginx is then updated to deploy/nginx.conf if it changed.
# Everything is inside main() so bash parses the whole script before git rewrites it.
set -euo pipefail

activate() {
  ln -sfn "$1" releases/current
  pm2 startOrReload ecosystem.config.js --update-env
}

# /api goes through Nuxt to the API, so it checks both the site and that connection.
healthy() {
  local path status
  for path in / /api/categories/getCategories; do
    status=$(curl -s -o /dev/null -m 15 --retry 5 --retry-delay 2 --retry-all-errors \
      -w '%{http_code}' "http://127.0.0.1:3002$path" || true)
    echo "health check $path: HTTP $status"
    [ "$status" = "200" ] || return 1
  done
}

# Puts deploy/nginx.conf in place; a config nginx rejects is undone.
sync_nginx() {
  local site=/etc/nginx/sites-available/javverse backup=""
  if ! cmp -s deploy/nginx.conf "$site"; then
    if [ -f "$site" ]; then
      backup="/root/nginx-javverse.$(date +%Y%m%d%H%M%S).bak"
      cp "$site" "$backup"
    fi
    cp deploy/nginx.conf "$site"
    ln -sf "$site" /etc/nginx/sites-enabled/javverse
    if ! nginx -t -q; then
      echo "nginx rejected deploy/nginx.conf"
      if [ -n "$backup" ]; then cp "$backup" "$site"; else rm -f "$site" /etc/nginx/sites-enabled/javverse; fi
      return 1
    fi
    systemctl reload nginx
    sleep 1
    echo "nginx updated"
  fi
}

# Through nginx over HTTPS (so the certificate is checked too), the site must answer and the API's own root must not (it returns 200).
public_ok() {
  local site api url=https://javverse.watch local_dns=javverse.watch:443:127.0.0.1
  site=$(curl -s -o /dev/null -m 15 -w '%{http_code}' --resolve "$local_dns" "$url/" || true)
  api=$(curl -s -o /dev/null -m 15 -w '%{http_code}' --resolve "$local_dns" "$url/api/" || true)
  echo "via nginx: site HTTP $site (expected 200), API root HTTP $api (expected 404)"
  [ "$site" = "200" ] && [ "$api" = "404" ]
}

main() {
  cd /opt/javverse-web

  echo "== $(date -Is) deploying"
  git fetch --quiet origin main
  git reset --hard --quiet origin/main
  git log -1 --format='commit %h %s'

  npm ci --no-audit --no-fund --loglevel=error
  export NUXT_TELEMETRY_DISABLED=1
  npm run build

  local release previous
  release="$(git rev-parse --short HEAD)-$(date +%Y%m%d%H%M%S)"
  previous=$(readlink releases/current || true)
  mkdir -p releases
  cp -a .output "releases/$release"

  activate "$release"
  sleep 2
  if ! healthy; then
    echo "new release is not healthy"
    if [ -n "$previous" ]; then
      echo "restoring $previous"
      activate "$previous"
    fi
    exit 1
  fi
  pm2 save --force >/dev/null

  sync_nginx

  # Keep the three newest releases.
  find releases -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' |
    sort -rn | tail -n +4 | cut -d' ' -f2- | xargs -r rm -rf

  public_ok
}

main "$@"
