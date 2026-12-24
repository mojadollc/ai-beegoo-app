/**
 * PM2 Ecosystem Config — Beegoo AI Store
 *
 * Deploy steps on VPS:
 *   git pull
 *   pnpm install --frozen-lockfile
 *   pnpm build
 *   pm2 start ecosystem.config.cjs   (first time)
 *   pm2 reload ecosystem.config.cjs  (subsequent deploys)
 *
 * The pre-start hook runs find-port.mjs which:
 *   1. Reads PM2 process list to find all ports already in use
 *   2. Scans /proc/net/tcp for system-level bound ports
 *   3. Picks the first free port in the range and writes it to .env.port
 *   4. Next.js reads PORT from .env.port via the --env-file flag
 */

module.exports = {
  apps: [
    {
      name: 'beegoo-ai',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: process.cwd(),

      // Run port finder before starting
      pre_start: 'node scripts/find-port.mjs --range=3100-3200',

      // Load the port written by find-port.mjs
      // Also load your main .env for DATABASE_URL, PAYMONGO keys, etc.
      node_args: '--env-file=.env --env-file=.env.port',

      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',

      // Graceful shutdown — wait for in-flight requests
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,

      env: {
        NODE_ENV: 'production',
      },

      // Log files
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
  ],
}
