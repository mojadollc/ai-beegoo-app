import { createHash, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { getSettings } from '@/lib/admin/store'

const SESSION_COOKIE = 'admin_session'
const SESSION_TTL_MS = 8 * 60 * 60 * 1000 // 8 hours

export function hashPassword(password: string): string {
  return createHash('sha256').update(`beegoo-admin:${password}`).digest('hex')
}

export function generateSessionToken(): string {
  const { randomBytes } = require('node:crypto') as typeof import('node:crypto')
  return randomBytes(32).toString('hex')
}

// In-memory session store (resets on server restart — fine for single-admin use)
const sessions = new Map<string, { createdAt: number }>()

export function createSession(token: string) {
  sessions.set(token, { createdAt: Date.now() })
}

export function destroySession(token: string) {
  sessions.delete(token)
}

export function isValidSession(token: string): boolean {
  const session = sessions.get(token)
  if (!session) return false
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.delete(token)
    return false
  }
  return true
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const settings = await getSettings()

  // If no password is set yet, use the env fallback
  const storedHash = settings.adminPasswordHash || hashPassword(process.env.ADMIN_PASSWORD ?? 'admin123')
  const inputHash = hashPassword(password)

  const a = Buffer.from(storedHash)
  const b = Buffer.from(inputHash)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function getAdminSession(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value ?? null
}

export async function requireAdmin(): Promise<boolean> {
  const token = await getAdminSession()
  if (!token) return false
  return isValidSession(token)
}

export { SESSION_COOKIE }
