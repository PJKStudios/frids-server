/**
 * FRIDS PM2 config (portable)
 * - Reads app secrets from apps/*/.env (not from this file)
 * - No hardcoded passwords/URLs here
 */
module.exports = {
  apps: [
    {
      name: "frids-web",
      cwd: "/home/frids/frids/apps/web",
      script: "pnpm",
      args: "exec next start -p 3000",
      env: {
        NODE_ENV: "production",
        PORT: "3000"               // Next binds to 3000; reverse proxy can front it
      },
      // Stability
      autorestart: true,
      min_uptime: "30s",
      max_restarts: 10,
      restart_delay: 5000,
      exp_backoff_restart_delay: 100,
      kill_timeout: 5000,
      max_memory_restart: "500M"
    },
    {
      name: "frids-ingest",
      cwd: "/home/frids/frids/apps/ingest",
      script: "pnpm",
      args: "start",              // runs "tsx src/index.ts"
      env: {
        NODE_ENV: "production"
      },
      // Stability
      autorestart: true,
      min_uptime: "30s",
      max_restarts: 25,
      restart_delay: 5000,
      exp_backoff_restart_delay: 100,
      kill_timeout: 5000,
      max_memory_restart: "300M",
      // Optional daily clean restart at 04:00
      cron_restart: "0 4 * * *"
    }
  ]
};
