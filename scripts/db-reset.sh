#!/usr/bin/env bash
set -euo pipefail

# ---- Config (adjust if you ever rename things) ----
PG_CONTAINER="${PG_CONTAINER:-frids-postgres}"
PG_USER="${PG_USER:-postgres}"
DB_NAME="${DB_NAME:-frids}"

WEB_DIR="${WEB_DIR:-/home/frids/frids/apps/web}"
INGEST_NAME="${INGEST_NAME:-frids-ingest}"
WEB_NAME="${WEB_NAME:-frids-web}"

# ---- Helpers ----
log() { printf "\n\033[1;34m%s\033[0m\n" "$*"; }

# ---- Stop services to release DB connections ----
log "Stopping PM2 apps: $WEB_NAME, $INGEST_NAME"
pm2 stop "$WEB_NAME" "$INGEST_NAME" || true

# ---- Drop & recreate database ----
log "Dropping database '$DB_NAME' (WITH FORCE)"
docker exec -i "$PG_CONTAINER" psql -U "$PG_USER" -c "DROP DATABASE IF EXISTS ${DB_NAME} WITH (FORCE);"

log "Creating database '$DB_NAME'"
docker exec -i "$PG_CONTAINER" psql -U "$PG_USER" -c "CREATE DATABASE ${DB_NAME};"

# ---- Rebuild schema from migrations ----
log "Applying Prisma migrations"
cd "$WEB_DIR"
pnpm prisma migrate deploy
pnpm prisma generate

# Optional: run seed if you have one configured
# log "Seeding database"
# pnpm prisma db seed

# ---- Start services again ----
log "Starting PM2 apps: $INGEST_NAME, $WEB_NAME"
pm2 start "$INGEST_NAME" || true
pm2 start "$WEB_NAME" || true

# ---- Quick checks ----
log "Listing tables"
docker exec -i "$PG_CONTAINER" psql -U "$PG_USER" -d "$DB_NAME" -c "\dt" || true

log "Health check"
curl -fsS http://localhost:3000/api/health || true

log "Done. If the UI looks odd, try: pm2 logs $WEB_NAME --lines 50"
