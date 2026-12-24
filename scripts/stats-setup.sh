#!/usr/bin/env bash
# Visit statistics (Umami) on the VPS. Run as root, after scripts/server-setup.sh:
#   bash /opt/javverse-web/scripts/stats-setup.sh
# Installs PostgreSQL and Umami, creates the site in it, a daily backup, and the panel at
# https://stats.javverse.watch once its DNS points here. Safe to re-run: that is also how to
# install another VERSION, or to renew the database of countries and cities.
# The password of the panel (user admin) is left in /root/umami-javverse-admin-password.
# Everything is its own (database, user, service, port 3003): the statistics of Jav4Free, on this
# same server, are not touched.
set -euo pipefail

VERSION=v3.5.1
COMMIT=4ec811d74d063710dc8f1785b629e8f02fe2c92b
PNPM=12.3.4
APP=/opt/umami-javverse
ENV_FILE=/etc/umami-javverse.env
PASSWORD_FILE=/root/umami-javverse-admin-password
PANEL=stats.javverse.watch
LOCAL=http://127.0.0.1:3003
# The same as statsWebsiteId in nuxt.config.ts.
WEBSITE_ID=ab17c6aa-6c60-4bde-a722-8f8c47a4b4cd
HERE="$(cd "$(dirname "$0")/.." && pwd)"

as_umami() { runuser -u umami_javverse -- env HOME=/var/lib/umami-javverse NEXT_TELEMETRY_DISABLED=1 DISABLE_TELEMETRY=1 "$@"; }

install_database() {
  command -v psql >/dev/null || { apt-get update -qq; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql; }
  systemctl enable --now postgresql
  # Umami's own system user: the panel is on the internet and must not run as root.
  id umami_javverse >/dev/null 2>&1 || useradd --system --create-home --home-dir /var/lib/umami-javverse --shell /usr/sbin/nologin umami_javverse

  if [ ! -f "$ENV_FILE" ]; then
    local db_password
    db_password=$(openssl rand -hex 24)
    runuser -u postgres -- psql -q -v ON_ERROR_STOP=1 <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'umami_javverse') THEN CREATE ROLE umami_javverse LOGIN; END IF;
END \$\$;
ALTER ROLE umami_javverse PASSWORD '$db_password';
SQL
    (umask 077; cat > "$ENV_FILE" <<ENV
DATABASE_URL=postgresql://umami_javverse:$db_password@127.0.0.1:5432/umami_javverse
APP_SECRET=$(openssl rand -hex 32)
ENV
    )
  fi
  [ "$(runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'umami_javverse'")" = 1 ] ||
    runuser -u postgres -- createdb -O umami_javverse umami_javverse
}

# Built aside, in a folder of its own for each version, so the running one is not touched.
build_umami() {
  local release="$APP/$VERSION-$(date +%Y%m%d%H%M%S)" pnpm="/var/lib/umami-javverse/pnpm-$PNPM"
  install -d -o umami_javverse -g umami_javverse "$APP" "$release"
  as_umami git clone --quiet --depth 1 -b "$VERSION" https://github.com/umami-software/umami.git "$release" 2>/dev/null
  [ "$(as_umami git -C "$release" rev-parse HEAD)" = "$COMMIT" ] || { echo "Umami $VERSION is not the expected commit"; exit 1; }
  # Umami only builds with this exact version of pnpm.
  (cd / && as_umami npm install --silent --no-audit --no-fund --prefix "$pnpm" "pnpm@$PNPM")
  (
    cd "$release"
    set -a; . "$ENV_FILE"; set +a
    export PATH="$pnpm/node_modules/.bin:$PATH"
    as_umami pnpm install --frozen-lockfile
    as_umami pnpm run build
  )
  [ -s "$release/geo/GeoLite2-City.mmdb" ] || { echo "The database of cities was not downloaded"; exit 1; }
  ln -sfn "$release" "$APP/current"
}

start_umami() {
  cat > /etc/systemd/system/umami-javverse.service <<UNIT
[Unit]
Description=Umami, visit statistics of JavVerse
After=network.target postgresql.service
Wants=postgresql.service

[Service]
User=umami_javverse
WorkingDirectory=$APP/current
EnvironmentFile=$ENV_FILE
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 DISABLE_TELEMETRY=1 DISABLE_UPDATES=1
ExecStart=/usr/bin/env node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3003
Restart=always
RestartSec=5
MemoryMax=1G
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$APP

[Install]
WantedBy=multi-user.target
UNIT
  systemctl daemon-reload
  systemctl enable --quiet umami-javverse
  systemctl restart umami-javverse
  curl -fsS -o /dev/null --retry 30 --retry-delay 2 --retry-all-errors "$LOCAL/api/heartbeat"
}

# Umami starts with admin/umami: changed here, before the panel can be reached from outside.
configure_umami() {
  local token auth
  json() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s)[process.argv[1]]??""))' "$1"; }
  login() { printf '{"username":"admin","password":"%s"}' "$1" | curl -fsS "$LOCAL/api/auth/login" -H 'Content-Type: application/json' -d @- 2>/dev/null | json token; }

  if token=$(login umami); then
    [ -f "$PASSWORD_FILE" ] || (umask 077; openssl rand -hex 12 > "$PASSWORD_FILE")
    auth=$(printf 'Authorization: Bearer %s' "$token")
    printf '{"currentPassword":"umami","newPassword":"%s"}' "$(cat "$PASSWORD_FILE")" |
      curl -fsS -o /dev/null "$LOCAL/api/me/password" -H @<(echo "$auth") -H 'Content-Type: application/json' -d @-
    echo "password of the panel changed"
  fi

  if [ "$(runuser -u postgres -- psql -tAc "SELECT 1 FROM website WHERE website_id = '$WEBSITE_ID'" umami_javverse)" != 1 ]; then
    token=$(login "$(cat "$PASSWORD_FILE")")
    printf '{"id":"%s","name":"JavVerse","domain":"javverse.watch"}' "$WEBSITE_ID" |
      curl -fsS -o /dev/null "$LOCAL/api/websites" -H @<(printf 'Authorization: Bearer %s\n' "$token") -H 'Content-Type: application/json' -d @-
    echo "website created"
  fi
}

schedule_backup() {
  install -d -o postgres -g postgres -m 700 /var/backups/umami-javverse
  cat > /usr/local/bin/umami-javverse-backup <<'BACKUP'
#!/usr/bin/env bash
set -euo pipefail
file="/var/backups/umami-javverse/umami-$(date +%Y%m%d).sql.gz"
pg_dump umami_javverse | gzip > "$file.tmp"
mv "$file.tmp" "$file"
find /var/backups/umami-javverse -name 'umami-*.sql.gz' -mtime +14 -delete
BACKUP
  chmod 755 /usr/local/bin/umami-javverse-backup
  cat > /etc/systemd/system/umami-javverse-backup.service <<'UNIT'
[Unit]
Description=Backup of the visit statistics

[Service]
Type=oneshot
User=postgres
ExecStart=/usr/local/bin/umami-javverse-backup
UNIT
  cat > /etc/systemd/system/umami-javverse-backup.timer <<'UNIT'
[Unit]
Description=Daily backup of the visit statistics

[Timer]
OnCalendar=*-*-* 05:20:00
Persistent=true

[Install]
WantedBy=timers.target
UNIT
  systemctl daemon-reload
  systemctl enable --quiet --now umami-javverse-backup.timer
  systemctl start umami-javverse-backup.service
}

publish_panel() {
  local site=/etc/nginx/sites-available/javverse-stats link=/etc/nginx/sites-enabled/javverse-stats
  if [ ! -f "/etc/letsencrypt/live/$PANEL/fullchain.pem" ]; then
    if ! getent ahostsv4 "$PANEL" >/dev/null; then
      echo "$PANEL has no DNS yet: run this again with --panel when it does"
      return 0
    fi
    certbot certonly --nginx --non-interactive --agree-tos --register-unsafely-without-email \
      --cert-name "$PANEL" -d "$PANEL" --deploy-hook 'systemctl reload nginx'
  fi
  cp "$HERE/deploy/nginx-stats.conf" "$site"
  ln -sf "$site" "$link"
  if ! nginx -t -q; then
    rm -f "$link"
    echo "nginx rejected deploy/nginx-stats.conf"
    return 1
  fi
  systemctl reload nginx
  echo "panel: https://$PANEL"
}

main() {
  if [ "${1:-}" != --panel ]; then
    install_database
    build_umami
    start_umami
    configure_umami
    schedule_backup
    # Keep the two newest versions.
    find "$APP" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | tail -n +3 | cut -d' ' -f2- | xargs -r rm -rf
  fi
  publish_panel
}

main "$@"
