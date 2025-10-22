module.exports = {
  apps: [
    {
      name: "frids-web",
      cwd: "/home/frids/frids/apps/web",
      script: "/bin/bash",
      args: "-lc 'NODE_ENV=production PORT=${PORT:-3000} pnpm exec next start -p ${PORT:-3000} --hostname 0.0.0.0'",
      env: { PORT: "3000", NODE_ENV: "production", DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/frids?schema=public" },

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
      script: "/bin/bash",
      args: "-lc './node_modules/.bin/tsx src/index.ts'",
      env: { NODE_ENV: "production" },

      autorestart: true,
      min_uptime: "30s",
      max_restarts: 25,
      restart_delay: 5000,
      exp_backoff_restart_delay: 100,
      kill_timeout: 5000,
      max_memory_restart: "300M",
      cron_restart: "0 4 * * *"
    }
  ]
};
