/**
 * PM2 Ecosystem Config — Beegoo AI
 *
 * Deploy steps on VPS:
 *   git pull
 *   pnpm install --frozen-lockfile
 *   pnpm build
 *   pm2 start ecosystem.config.cjs   (first time)
 *   pm2 reload ecosystem.config.cjs  (subsequent deploys)
 */

module.exports = {
  apps: [
    {
      name: 'ai-prompt',
      script: 'scripts/start.sh',
      cwd: process.cwd(),

      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',

      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,

      env: {
        NODE_ENV: 'production',
      },

      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
  ],
}
