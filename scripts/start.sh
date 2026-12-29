#!/bin/bash
set -e

# Find a free port in range 3100-3200 and write to .env.port
node scripts/find-port.mjs --range=3100-3200

# Load .env and .env.port, then start Next.js
set -a
source .env
source .env.port
set +a

exec node_modules/.bin/next start
