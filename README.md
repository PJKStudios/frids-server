# FRIDS — Fire Radio Identification System



**Folders**
- `apps/web` – Next.js dashboard (Prisma, API routes)
- `apps/ingest` – MQTT → Postgres worker (Prisma, Zod)
- `infra` – Docker Compose for Postgres & Mosquitto
- `ecosystem.config.cjs` – PM2 processes for web & ingest



## Quick start (fresh machine)
```bash
# 1) Infra
docker compose -f infra/docker-compose.yml up -d



# 2) Install & build
pnpm install
pnpm -C apps/web prisma migrate deploy
pnpm -C apps/web build



# 3) Run with PM2 (expects .env files present in app folders)
pm2 startOrReload ecosystem.config.cjs
pm2 save


Env
Copy .env.example → .env in apps/web and apps/ingest.



Topics
Scans: frids/vehicle/<UNIT_ID>/<readerId>/scan

Device status (retained): frids/device/<CLIENT_ID>/status = online|offline
