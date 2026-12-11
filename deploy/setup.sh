#!/usr/bin/env bash
# Do'konni Ubuntu 22.04 / 24.04 serverga o'rnatadi yoki yangilaydi.
#
#   Birinchi o'rnatish:  sudo bash deploy/setup.sh      (bir nechta savol beradi)
#   Yangilash:           yangi kodni serverga yuklang va xuddi shu buyruqni qayta ishga tushiring
#                        (baza, rasmlar va sozlamalar saqlanib qoladi)
#
# Savollarsiz ishga tushirish uchun o'zgaruvchilar:
#   DOMAIN, SITE_NAME, EMAIL, ADMIN_PHONE, ADMIN_PASSWORD, SAMPLE_DATA (1 yoki 0)
# Qo'shimcha: APP_NAME (standart: shveniy), APP_DIR (standart: /opt/$APP_NAME), PORT (standart: 3000)
set -euo pipefail

NAME="${APP_NAME:-shveniy}"
APP_DIR="${APP_DIR:-/opt/$NAME}"
APP_USER="$NAME"
ENV_FILE="/etc/$NAME.env"
NGINX_SITE="/etc/nginx/sites-available/$NAME"
BACKUP_DIR="/var/backups/$NAME"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_MAJOR=24

say()  { printf '\n\033[1;31m==>\033[0m \033[1m%s\033[0m\n' "$*"; }
ok()   { printf '    \033[32m+\033[0m %s\n' "$*"; }
warn() { printf '    \033[33m!\033[0m %s\n' "$*"; }
die()  { printf '\n\033[31mXato:\033[0m %s\n' "$*" >&2; exit 1; }
rand() { local s; s="$(head -c 96 /dev/urandom | base64 -w0 | tr -dc 'A-HJ-NP-Za-km-z2-9')"; printf '%s' "${s:0:$1}"; }
# ask O'ZGARUVCHI "Savol" "standart qiymat" — o'zgaruvchi oldindan berilgan bo'lsa so'ramaydi
ask() {
  local var="$1" question="$2" def="${3:-}" answer=""
  [ -n "${!var:-}" ] && return 0
  if [ -t 0 ]; then read -r -p "    $question${def:+ [$def]}: " answer || true; fi
  printf -v "$var" '%s' "${answer:-$def}"
}

[ "$(id -u)" -eq 0 ] || die "Skriptni root huquqi bilan ishga tushiring: sudo bash deploy/setup.sh"
if [ ! -f "$SRC_DIR/server.js" ] || [ ! -f "$SRC_DIR/package.json" ]; then die "Loyiha fayllari topilmadi: $SRC_DIR"; fi
case "$APP_DIR" in /home/*|/root/*) die "APP_DIR /home yoki /root ichida bo'lmasin (masalan /opt/$NAME)" ;; esac
# /etc/os-release o'z NAME o'zgaruvchisiga ega, shuning uchun alohida qobiqda o'qiladi
# shellcheck source=/dev/null
OS_INFO="$( (. /etc/os-release && echo "$ID|$PRETTY_NAME") 2>/dev/null || true)"
[ "${OS_INFO%%|*}" = ubuntu ] || warn "Skript Ubuntu 22.04/24.04 uchun yozilgan (bu serverda: ${OS_INFO#*|})"

# ---------------------------------------------------------------- savollar
FIRST_RUN=0
[ -f "$ENV_FILE" ] || FIRST_RUN=1

if [ "$FIRST_RUN" = 1 ]; then
  say "Sozlamalar (Enter bosilsa [qavs ichidagi] qiymat olinadi)"
  ask DOMAIN "Domen" "shveniy.uz"
  DOMAIN="$(printf '%s' "$DOMAIN" | tr '[:upper:]' '[:lower:]' | sed -e 's#^https\?://##' -e 's#/.*$##' -e 's#^www\.##')"
  [[ "$DOMAIN" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] || die "Domen noto'g'ri: $DOMAIN"

  DEFAULT_NAME="${DOMAIN%%.*}"
  ask SITE_NAME "Sayt nomi" "${DEFAULT_NAME^}"
  ask EMAIL "Email (SSL sertifikat muddati haqida xabar uchun, ixtiyoriy)" ""
  [ -z "$EMAIL" ] || [[ "$EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]] || die "Email noto'g'ri: $EMAIL"

  ask ADMIN_PHONE "Bosh admin telefoni (+998XXXXXXXXX)" ""
  digits="$(printf '%s' "$ADMIN_PHONE" | tr -cd '0-9')"
  if [ "${#digits}" -eq 9 ]; then digits="998$digits"; fi
  [[ "$digits" =~ ^998[0-9]{9}$ ]] || die "Telefon raqam noto'g'ri: '$ADMIN_PHONE' (namuna: +998901234567)"
  ADMIN_PHONE="+$digits"

  GENERATED_PASS=0
  if [ -z "${ADMIN_PASSWORD:-}" ] && [ -t 0 ]; then
    read -r -s -p "    Bosh admin paroli (kamida 8 belgi; bo'sh qoldirsangiz o'zi yaratiladi): " ADMIN_PASSWORD || true
    echo
  fi
  if [ -z "${ADMIN_PASSWORD:-}" ]; then ADMIN_PASSWORD="$(rand 12)"; GENERATED_PASS=1; fi
  [ "${#ADMIN_PASSWORD}" -ge 8 ] || die "Parol kamida 8 belgidan iborat bo'lsin"

  if [ -z "${SAMPLE_DATA:-}" ]; then
    ask SAMPLE_ANSWER "Namuna mahsulotlar va bannerlar qo'shilsinmi? (ha/yo'q)" "yo'q"
    case "$SAMPLE_ANSWER" in ha|Ha|HA|h|y|Y|yes|1) SAMPLE_DATA=1 ;; *) SAMPLE_DATA=0 ;; esac
  fi
  [ "$SAMPLE_DATA" = 1 ] || SAMPLE_DATA=0
  PORT="${PORT:-3000}"
else
  # Yangilash: sozlamalar avvalgi o'rnatishdan olinadi
  DOMAIN="$(sed -n 's#^SITE_URL=https\?://##p' "$ENV_FILE")"
  PORT="$(sed -n 's#^PORT=##p' "$ENV_FILE")"
  EMAIL="$(sed -n 's#^CERTBOT_EMAIL=##p' "$ENV_FILE")"
  if [ -z "$DOMAIN" ] || [ -z "$PORT" ]; then die "$ENV_FILE ichida SITE_URL yoki PORT yo'q"; fi
  say "Yangilash: $DOMAIN ($APP_DIR)"
fi

# ---------------------------------------------------------------- dasturlar
say "Kerakli dasturlar o'rnatilmoqda (bir necha daqiqa)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl rsync nginx certbot python3-certbot-nginx >/dev/null
ok "nginx, certbot, rsync"

node_ok() {
  command -v node >/dev/null 2>&1 &&
    node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)'
}
if ! node_ok; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" -o /tmp/nodesource_setup.sh
  bash /tmp/nodesource_setup.sh >/dev/null
  apt-get install -y -qq nodejs >/dev/null
  node_ok || die "Node.js o'rnatilmadi"
fi
NODE_BIN="$(command -v node)"
ok "Node.js $(node -v)"

if [ "$FIRST_RUN" = 1 ] && command -v timedatectl >/dev/null 2>&1; then
  if timedatectl set-timezone Asia/Tashkent 2>/dev/null; then ok "Server vaqti: Asia/Tashkent"; fi
fi

# ---------------------------------------------------------------- fayllar
say "Sayt fayllari: $APP_DIR"
id -u "$APP_USER" >/dev/null 2>&1 ||
  useradd --system --home-dir "$APP_DIR" --no-create-home --shell /usr/sbin/nologin "$APP_USER"
mkdir -p "$APP_DIR"
if [ "$SRC_DIR" != "$APP_DIR" ]; then
  # Baza (data), yuklangan rasmlar (public/uploads) va node_modules tegilmaydi
  rsync -a --delete \
    --exclude '/node_modules/' --exclude '/data/' --exclude '/public/uploads/' \
    --exclude '/.git/' --exclude '/demo/' --exclude '/.env' --exclude '*.zip' \
    "$SRC_DIR/" "$APP_DIR/"
fi
chown -R root:root "$APP_DIR"
mkdir -p "$APP_DIR/data" "$APP_DIR/public/uploads"
chown -R "$APP_USER:$APP_USER" "$APP_DIR/data" "$APP_DIR/public/uploads"
chmod 750 "$APP_DIR/data"
(cd "$APP_DIR" && npm ci --omit=dev --no-audit --no-fund --loglevel=error >/dev/null)
ok "Fayllar va Node.js paketlari tayyor"

if [ ! -f "$APP_DIR/data/shop.db" ]; then
  # Bosh admin, sayt nomi va kategoriyalar bazaga yoziladi. Parol faqat shifrlangan (bcrypt) holda saqlanadi.
  if [ -z "${ADMIN_PHONE:-}" ] || [ -z "${ADMIN_PASSWORD:-}" ]; then
    die "Baza yo'q, admin ma'lumotlari ham yo'q. $ENV_FILE faylini o'chirib, skriptni qayta ishga tushiring."
  fi
  (cd "$APP_DIR" && DATA_DIR="$APP_DIR/data" SITE_NAME="${SITE_NAME:-}" SAMPLE_DATA="${SAMPLE_DATA:-0}" \
    ADMIN_PHONE="$ADMIN_PHONE" ADMIN_PASSWORD="$ADMIN_PASSWORD" "$NODE_BIN" --no-warnings -e "require('./src/db')" >/dev/null)
  chown -R "$APP_USER:$APP_USER" "$APP_DIR/data"
  ok "Ma'lumotlar bazasi yaratildi"
elif [ "$FIRST_RUN" = 1 ]; then
  warn "Baza avvaldan bor ($APP_DIR/data/shop.db): bosh admin va sayt nomi o'zgartirilmadi"
fi

if [ "$FIRST_RUN" = 1 ]; then
  umask 077
  cat > "$ENV_FILE" <<EOF
NODE_ENV=production
HOST=127.0.0.1
PORT=$PORT
SITE_URL=https://$DOMAIN
DATA_DIR=$APP_DIR/data
SESSION_SECRET=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')
CERTBOT_EMAIL=$EMAIL
EOF
  umask 022
  chmod 600 "$ENV_FILE"
  ok "Sozlamalar fayli: $ENV_FILE"
fi

# ---------------------------------------------------------------- systemd
say "Sayt xizmati (avtomatik ishga tushadi va to'xtab qolsa qayta yonadi)"
sed -e "s#__NAME__#$NAME#g" -e "s#__USER__#$APP_USER#g" -e "s#__APP_DIR__#$APP_DIR#g" -e "s#__NODE__#$NODE_BIN#g" \
  "$APP_DIR/deploy/shop.service" > "/etc/systemd/system/$NAME.service"
systemctl daemon-reload
systemctl enable --quiet "$NAME"
systemctl restart "$NAME"
up=0
for _ in $(seq 1 30); do
  if curl -fs -o /dev/null "http://127.0.0.1:$PORT/"; then up=1; break; fi
  sleep 1
done
if [ "$up" != 1 ]; then
  journalctl -u "$NAME" -n 30 --no-pager || true
  die "Sayt ishga tushmadi — yuqoridagi xabarlarni ko'ring"
fi
ok "Sayt ishlayapti: 127.0.0.1:$PORT (xizmat nomi: $NAME)"

# ---------------------------------------------------------------- nginx
say "Nginx"
if [ ! -f "$NGINX_SITE" ]; then
  sed -e "s#__DOMAIN__#$DOMAIN#g" -e "s#__PORT__#$PORT#g" "$APP_DIR/deploy/nginx.conf" > "$NGINX_SITE"
  ln -sf "$NGINX_SITE" "/etc/nginx/sites-enabled/$NAME"
fi
if [ ! -e /proc/net/if_inet6 ]; then
  # IPv6 o'chirilgan serverda nginx [::] manzilni tinglay olmaydi
  sed -i '/listen \[::\]:/d' "$NGINX_SITE" /etc/nginx/sites-available/default 2>/dev/null || true
fi
nginx -t >/dev/null 2>&1 || { nginx -t; die "Nginx sozlamasida xato"; }
systemctl enable --quiet nginx || true
systemctl reload nginx 2>/dev/null || systemctl restart nginx
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
  ufw allow 'Nginx Full' >/dev/null && ok "Firewall: 80 va 443 portlar ochildi"
fi
ok "Nginx: $DOMAIN, www.$DOMAIN -> 127.0.0.1:$PORT"

# ---------------------------------------------------------------- SSL
say "SSL sertifikat (HTTPS, Let's Encrypt — bepul)"
SERVER_IPS=" $(hostname -I 2>/dev/null || true) $(curl -4 -fsS --max-time 6 https://api.ipify.org 2>/dev/null || true) "
points_here() {
  local ip
  ip="$(getent ahostsv4 "$1" 2>/dev/null | awk 'NR == 1 { print $1 }')"
  [ -n "$ip" ] && [[ "$SERVER_IPS" == *" $ip "* ]]
}
SSL_OK=0
if ! points_here "$DOMAIN"; then
  warn "$DOMAIN hali bu serverga yo'naltirilmagan (DNS'da A yozuvi kerak)."
  warn "Bu serverning IP manzili:$SERVER_IPS"
  warn "DNS sozlangach (15 daqiqadan bir necha soatgacha) shu skriptni qayta ishga tushiring — SSL o'rnatiladi."
else
  DOMAINS=(-d "$DOMAIN")
  if points_here "www.$DOMAIN"; then
    DOMAINS+=(-d "www.$DOMAIN")
  else
    warn "www.$DOMAIN uchun A yozuvi yo'q — xohlasangiz qo'shing va skriptni qayta ishga tushiring."
  fi
  EMAIL_ARGS=(--register-unsafely-without-email)
  if [ -n "${EMAIL:-}" ]; then EMAIL_ARGS=(-m "$EMAIL"); fi
  # Sertifikat bo'lsa qayta olinmaydi (--keep-until-expiring), www qo'shilgan bo'lsa kengaytiriladi (--expand)
  if certbot --nginx --non-interactive --agree-tos --redirect --keep-until-expiring --expand \
       "${EMAIL_ARGS[@]}" "${DOMAINS[@]}" >/dev/null; then
    SSL_OK=1
    ok "HTTPS yoqilgan (sertifikat avtomatik yangilanadi)"
  else
    warn "Sertifikat olinmadi. 80-port ochiqligini va DNS to'g'riligini tekshirib, skriptni qayta ishga tushiring."
  fi
fi

# ---------------------------------------------------------------- zaxira nusxa
say "Kunlik zaxira nusxa"
install -d -m 700 "$BACKUP_DIR"
cat > "/etc/cron.d/$NAME-backup" <<EOF
# $NAME: har kuni 03:30 da baza va rasmlarning zaxira nusxasi ($BACKUP_DIR, 14 kun saqlanadi)
30 3 * * * root /bin/bash $APP_DIR/deploy/backup.sh $APP_DIR $BACKUP_DIR 14 >/dev/null 2>&1
EOF
chmod 644 "/etc/cron.d/$NAME-backup"
ok "Hozirgi nusxa: $(bash "$APP_DIR/deploy/backup.sh" "$APP_DIR" "$BACKUP_DIR" 14)"

# ---------------------------------------------------------------- natija
SCHEME=http
if [ "$SSL_OK" = 1 ]; then SCHEME=https; fi
say "Tayyor!"
echo "    Sayt:          $SCHEME://$DOMAIN"
echo "    Admin panel:   $SCHEME://$DOMAIN/admin"
if [ "$FIRST_RUN" = 1 ]; then
  echo "    Login:         ${ADMIN_PHONE:-}"
  if [ "${GENERATED_PASS:-0}" = 1 ]; then
    echo "    Parol:         $ADMIN_PASSWORD   <- yozib oling, keyin admin paneldan o'zgartiring"
  else
    echo "    Parol:         siz kiritgan parol"
  fi
fi
echo
echo "    Holatini ko'rish:   systemctl status $NAME"
echo "    Jurnal (xatolar):   journalctl -u $NAME -f"
echo "    Yangilash:          yangi kodni yuklab, sudo bash deploy/setup.sh"
