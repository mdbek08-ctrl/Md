#!/usr/bin/env bash
# Baza va yuklangan rasmlarning zaxira nusxasini oladi.
# Ishlatish: sudo bash deploy/backup.sh <APP_DIR> <BACKUP_DIR> [necha_kun_saqlansin=14]
# setup.sh buni har kuni tunda cron orqali ishga tushiradi.
set -euo pipefail

APP_DIR="${1:?APP_DIR berilmagan}"
BACKUP_DIR="${2:?BACKUP_DIR berilmagan}"
KEEP_DAYS="${3:-14}"
DB="$APP_DIR/data/shop.db"

[ -f "$DB" ] || { echo "Baza topilmadi: $DB" >&2; exit 1; }
umask 077
mkdir -p "$BACKUP_DIR"

STAMP="$(date +%Y-%m-%d_%H%M)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Ishlab turgan bazadan to'liq nusxa (VACUUM INTO). Sayt foydalanuvchisi nomidan bajariladi,
# shunda bazaning yordamchi fayllari (-wal, -shm) root nomiga o'tib qolmaydi.
APP_USER="$(stat -c %U "$APP_DIR/data")"
chown "$APP_USER" "$TMP"
runuser -u "$APP_USER" -- node --no-warnings -e '
  const { DatabaseSync } = require("node:sqlite");
  const [src, dst] = process.argv.slice(1);
  new DatabaseSync(src).prepare("VACUUM INTO ?").run(dst);
' "$DB" "$TMP/shop.db"

tar -czf "$BACKUP_DIR/$STAMP.tar.gz" -C "$TMP" shop.db -C "$APP_DIR/public" uploads
find "$BACKUP_DIR" -maxdepth 1 -name '*.tar.gz' -mtime +"$KEEP_DAYS" -delete
echo "$BACKUP_DIR/$STAMP.tar.gz"
