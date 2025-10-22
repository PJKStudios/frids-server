

PM2 Commands

| Command                 | What it does                                  |
| ----------------------- | --------------------------------------------- |
| `pm2 restart all`       | Restart both services                         |
| `pm2 logs frids-web`    | Show web logs                                 |
| `pm2 logs frids-ingest` | Show ingest logs                              |
| `pm2 stop all`          | Stop both                                     |
| `pm2 delete all`        | Remove them from PM2 registry                 |
| `pm2 save`              | Save current processes for reboot persistence |


1) Data model & CRUD polish

Goal: manage radios and assignments cleanly via UI + API.

 Add CRUD pages for Radios (create/edit label, status, deactivate).

 Add basic Assign/Return actions (button next to each radio).

 Show “Current Assignment” with who/when; history in ScanEvent/IncidentSnapshot.

Quick acceptance checks

Create a radio manually; see it on dashboard.

Assign to a person (or unit/role); status flips to “checked out.”

Return and confirm history rows appear.

2) Ingest hardening

Goal: make the pipeline resilient and tidy.

 Validate incoming payload (e.g., Zod) and reject invalid JSON.

 Enforce topic shape: frids/vehicle/<vehicleId>/<readerId>/scan.

 Idempotency: ignore duplicate scans within X seconds for same uid/reader.

 Map uid → radio.id once, cache in memory to reduce DB lookups.

 Optional: derive event (checkout/return) if not sent (toggle state).

Acceptance

Burst scan same tag; you record one logical event.

Bad JSON logs a warning without crashing.

Cache hit ratio visible in logs.

3) Live updates on the UI

Goal: remove refresh friction.

 Add Server-Sent Events or WebSocket endpoint (/api/stream).

 Push minimal events (radioUpdated, scanEvent) and update local state.

 Fallback to polling if the stream drops.

Acceptance

Scan a tag and see row update within ~1s without page refresh.

4) AuthN/AuthZ (minimal but safe)

Goal: keep it private.

 Password-protect dashboard (simple session w/ NextAuth credentials or a gateway).

 Read-only role vs. Admin role (create/edit radios, incidents).

 Gate APIs with session check + CSRF for mutations.

Acceptance

Anonymous users get 401.

Admin can edit; Viewer can’t.

5) HTTPS + reverse proxy

Goal: secure remote access.

 Pick a proxy: Caddy (easy TLS), Traefik, or Nginx.

 Terminate TLS, forward to Next (3000) and optional SSE/WebSocket upgrades.

 Add a simple HTTP basic-auth in the proxy as an extra guard (optional).

Acceptance

https://your-domain/ loads; curl -I shows Strict-Transport-Security.

6) Secrets & environment hygiene

Goal: no secrets in git.

 Move secrets to .env (already using) and prevent commits (.gitignore).

 Ensure PM2 env includes DATABASE_URL, MQTT_HOST, MQTT_PORT.

 Document all required env in README.md.

Acceptance

pm2 env frids-web | grep -E 'DATABASE_URL|MQTT' shows correct values.

Fresh machine setup with .env works first try.

7) Backups & retention

Goal: never lose data/logs.

 Nightly DB dump cron:

(crontab -l; echo '0 3 * * * docker exec frids-postgres pg_dump -U postgres frids > /var/backups/frids-$(date +\%F).sql') | crontab -


 Keep last 14 dumps; prune older.

 You already installed pm2-logrotate (nice!); confirm rotate size & retain.

Acceptance

/var/backups/ contains rolling SQL dumps.

pm2 logs stays small and rotated.

8) Monitoring & alerts (nice to have)

Goal: see problems before users do.

 Health probes: /api/health (done), add /api/dbhealth (quick SELECT 1).

 Uptime checks via systemd or a lightweight monitor (Uptime Kuma).

 Optional: Prometheus + Grafana or simple node_metrics → chart.

Acceptance

Simulate DB down → health fails → alert.

9) Firmware QoL for readers

Goal: stable & maintainable devices.

 Reconnect logic (Wi-Fi/MQTT) with exponential backoff.

 Optional: OTA updates (ArduinoOTA / HTTP updater).

 Device heartbeat: publish retained frids/device/<id>/status (already doing).

 Battery/voltage metric if portable.

Acceptance

Pull broker cable → reconnects automatically; status flips offline/online.

10) MQTT hygiene

Goal: predictable topics & no ghost data.

 Confirm scans are non-retained (done).

 Consider a retained device metadata topic (device model/reader ports).

 Define a short topic spec doc:

frids/vehicle/<vehicleId>/<readerId>/scan (JSON body)

frids/device/<clientId>/status retained online|offline

future: frids/command/<vehicleId>/<readerId> for remote beeps/LEDs

Acceptance

Everyone on the project can publish/subscribe correctly by the doc alone.

11) Incidents & reporting (feature)

Goal: operationally useful data.

 “Incidents” screen with snapshot timeline (you already have tables).

 Filters: by date, vehicle, reader, person.

 Export CSV/PDF.

Acceptance

Generate a daily checkout/return report; operators confirm it matches reality.

12) CI/CD (optional but recommended)

Goal: push safely, roll back quickly.

 Build Next.js on push to main.

 Bundle ingest and web as Docker images (or keep PM2; both work).

 One-line deploy script:

cd ~/frids && git pull && pnpm i && pnpm -C apps/web build && pm2 startOrReload ~/ecosystem.config.cjs


Acceptance

Fresh push redeploys without downtime; quick rollback = checkout previous tag.

Quick “Do This Next” checklist (today)

UI CRUD for Radios + Assign/Return buttons.

Ingest validation (Zod) + idempotency window.

Live updates via SSE/WebSocket.

Add DATABASE_URL to PM2 env permanently (already done if your errors are gone).

Reverse proxy + HTTPS (Caddy is painless).

If you want, tell me which of those you want first, and I’ll give you the exact code/files to drop in (routes, components, SSE handler, Zod schema, and Caddyfile).