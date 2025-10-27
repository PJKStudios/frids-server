#!/usr/bin/env bash
set -euo pipefail

# -------- Config (tweak if you rename things) --------
TS="$(date +%F_%H-%M-%S)"
BACKUP_DIR="${BACKUP_DIR:-$HOME/backups}"
OUT_BASENAME="frids-backup-$TS"
OUT_TARBALL="$BACKUP_DIR/$OUT_BASENAME.tgz"

# Postgres / Docker
PG_CONTAINER="${PG_CONTAINER:-frids-postgres}"
PG_USER="${PG_USER:-postgres}"
DB_NAME="${DB_NAME:-frids}"

# Project layout
ROOT="${ROOT:-$HOME/frids}"
WEB_DIR="$ROOT/apps/web"
INGEST_DIR="$ROOT/apps/ingest"
INFRA_DIR="$ROOT/infra"
PM2_DIR="$HOME/.pm2"

# Optional GPG encryption: set GPG_PASSPHRASE to enable
GPG_PASSPHRASE="${GPG_PASSPHRASE:-}"

log() { printf "\n\033[1;34m%s\033[0m\n" "$*"; }

mkdir -p "$BACKUP_DIR"

# -------- Sanity checks --------
if ! docker ps >/dev/null 2>&1; then
  echo "Docker not available (need the postgres dump). Aborting." >&2
  exit 1
fi

# -------- Snapshot PM2 process list --------
log "Saving PM2 process list"
pm2 save >/dev/null || true

# -------- Database dump --------
log "Dumping Postgres database: $DB_NAME from container: $PG_CONTAINER"
DB_DUMP="$BACKUP_DIR/$OUT_BASENAME.sql"
docker exec "$PG_CONTAINER" pg_dump -U "$PG_USER" "$DB_NAME" > "$DB_DUMP"

# -------- Collect file list to include --------
log "Collecting files"
TO_ARCHIVE=()
# Repo / source tree (small + useful)
TO_ARCHIVE+=("$ROOT/apps")
TO_ARCHIVE+=("$ROOT/infra")
TO_ARCHIVE+=("$ROOT/package.json" "$ROOT/pnpm-lock.yaml" "$ROOT/pnpm-workspace.yaml")
[ -f "$ROOT/notes.md" ] && TO_ARCHIVE+=("$ROOT/notes.md")

# Env files
[ -f "$WEB_DIR/.env" ] && TO_ARCHIVE+=("$WEB_DIR/.env")
[ -f "$INGEST_DIR/.env" ] && TO_ARCHIVE+=("$INGEST_DIR/.env")

# Infra bits
[ -f "$INFRA_DIR/docker-compose.yml" ] && TO_ARCHIVE+=("$INFRA_DIR/docker-compose.yml")
[ -d "$INFRA_DIR/mosquitto" ] && TO_ARCHIVE+=("$INFRA_DIR/mosquitto")

# PM2 dump for convenience
[ -f "$PM2_DIR/dump.pm2" ] && TO_ARCHIVE+=("$PM2_DIR/dump.pm2")

# DB dump we just created
TO_ARCHIVE+=("$DB_DUMP")

# -------- Create tarball --------
log "Creating tarball: $OUT_TARBALL"
tar czf "$OUT_TARBALL" --numeric-owner --ignore-failed-read "${TO_ARCHIVE[@]}"

# Quick size report
log "Tarball size:"
du -h "$OUT_TARBALL"

# -------- Optional: GPG encryption --------
if [ -n "$GPG_PASSPHRASE" ]; then
  log "Encrypting with GPG (symmetric)…"
  ENC_FILE="$OUT_TARBALL.gpg"
  printf "%s" "$GPG_PASSPHRASE" | gpg --batch --yes --passphrase-fd 0 -c -o "$ENC_FILE" "$OUT_TARBALL"
  shred -u "$OUT_TARBALL"
  log "Encrypted backup: $ENC_FILE"
  du -h "$ENC_FILE"
fi

log "Backup complete."
echo "Files saved to: $BACKUP_DIR"
