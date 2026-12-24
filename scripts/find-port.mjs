#!/usr/bin/env node
/**
 * find-port.mjs
 *
 * Finds a free TCP port for this app to use on a shared VPS.
 * Strategy:
 *   1. If PORT env is already set and the port is free → use it
 *   2. Query PM2 for all ports currently in use by running processes
 *   3. Also check system-level bound ports via /proc/net/tcp (Linux)
 *   4. Walk the preferred range until a free port is found
 *   5. Write PORT=<n> to .env.port so the Next.js start command picks it up
 *
 * Usage (called automatically by ecosystem.config.cjs pre-start):
 *   node scripts/find-port.mjs
 *
 * Or manually:
 *   node scripts/find-port.mjs --range 3000-4000
 */

import { execSync } from 'node:child_process'
import { createServer } from 'node:net'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// ─── Config ───────────────────────────────────────────────────────────────────

const DEFAULT_START = 3100
const DEFAULT_END   = 3200
const ENV_PORT_FILE = resolve(process.cwd(), '.env.port')

// Parse --range flag
let rangeStart = DEFAULT_START
let rangeEnd   = DEFAULT_END
const rangeArg = process.argv.find((a) => a.startsWith('--range='))
if (rangeArg) {
  const [s, e] = rangeArg.replace('--range=', '').split('-').map(Number)
  if (s && e && e > s) { rangeStart = s; rangeEnd = e }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Check if a port is free by attempting to bind to it */
function isPortFree(port) {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => { server.close(); resolve(true) })
    server.listen(port, '0.0.0.0')
  })
}

/** Get ports used by PM2 processes by inspecting their env */
function getPm2Ports() {
  const ports = new Set()
  try {
    const raw = execSync('pm2 jlist 2>/dev/null', { encoding: 'utf8', timeout: 5000 })
    const list = JSON.parse(raw)
    for (const proc of list) {
      // Check env.PORT
      const envPort = proc?.pm2_env?.PORT || proc?.pm2_env?.env?.PORT
      if (envPort) ports.add(Number(envPort))

      // Check args for --port or -p flags
      const args = proc?.pm2_env?.args ?? []
      for (let i = 0; i < args.length; i++) {
        if ((args[i] === '--port' || args[i] === '-p') && args[i + 1]) {
          ports.add(Number(args[i + 1]))
        }
        const m = String(args[i]).match(/^--port=(\d+)$/)
        if (m) ports.add(Number(m[1]))
      }

      // Check exec_interpreter args
      const nodeArgs = proc?.pm2_env?.node_args ?? []
      for (const arg of nodeArgs) {
        const m = String(arg).match(/port[=:](\d+)/i)
        if (m) ports.add(Number(m[1]))
      }
    }
  } catch {
    // PM2 not available or failed — continue without it
  }
  return ports
}

/** Parse /proc/net/tcp for bound ports (Linux only) */
function getProcNetPorts() {
  const ports = new Set()
  try {
    for (const file of ['/proc/net/tcp', '/proc/net/tcp6']) {
      if (!existsSync(file)) continue
      const lines = readFileSync(file, 'utf8').split('\n').slice(1)
      for (const line of lines) {
        const parts = line.trim().split(/\s+/)
        if (!parts[1]) continue
        const hex = parts[1].split(':')[1]
        if (hex) ports.add(parseInt(hex, 16))
      }
    }
  } catch {
    // Not Linux or no permission — skip
  }
  return ports
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  // If PORT is already set in environment, validate and use it
  const envPort = process.env.PORT ? Number(process.env.PORT) : null
  if (envPort && envPort > 0) {
    const free = await isPortFree(envPort)
    if (free) {
      console.log(`[find-port] PORT=${envPort} (from env, confirmed free)`)
      writeFileSync(ENV_PORT_FILE, `PORT=${envPort}\n`)
      process.exit(0)
    }
    console.warn(`[find-port] PORT=${envPort} from env is already in use, scanning for a free port…`)
  }

  const pm2Ports  = getPm2Ports()
  const procPorts = getProcNetPorts()
  const usedPorts = new Set([...pm2Ports, ...procPorts])

  console.log(`[find-port] PM2 ports in use: ${[...pm2Ports].join(', ') || 'none detected'}`)
  console.log(`[find-port] Scanning range ${rangeStart}–${rangeEnd}…`)

  for (let port = rangeStart; port <= rangeEnd; port++) {
    if (usedPorts.has(port)) continue
    const free = await isPortFree(port)
    if (free) {
      console.log(`[find-port] ✓ Selected PORT=${port}`)
      writeFileSync(ENV_PORT_FILE, `PORT=${port}\n`)
      process.exit(0)
    }
  }

  console.error(`[find-port] ✗ No free port found in range ${rangeStart}–${rangeEnd}`)
  process.exit(1)
}

main().catch((err) => { console.error('[find-port]', err); process.exit(1) })
