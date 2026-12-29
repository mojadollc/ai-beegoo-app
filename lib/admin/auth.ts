import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { getSettings } from '@/lib/admin/store'

const SESSION_COOKIE = 'admin_session'
const SESSION_TTL_MS = 8 * 60 * 60 * 1000 // 8 hours

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || 'beegoo-secret-fallback'
}

export function hashPassword(password: string): string {
  return createHash('sha256').update(`beegoo-admin:${password}`).digest('hex')
}

// Token format: `<createdAt>.<hmac>` — survives server restarts
export function generateSessionToken(): string {
  const createdAt = Date.now().toString()
  const sig = createHmac('sha256', getSecret()).update(createdAt).digest('hex')
  return `${createdAt}.${sig}`
}

export function createSession(_token: string) { /* no-op: token is self-validating */ }
export function destroySession(_token: string) { /* no-op: logout handled by clearing cookie */ }

export function isValidSession(token: string): boolean {
  const dot = token.lastIndexOf('.')
  if (dot === -1) return false
  const createdAt = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = createHmac('sha256', getSecret()).update(createdAt).digest('hex')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  if (!timingSafeEqual(a, b)) return false
  return Date.now() - Number(createdAt) < SESSION_TTL_MS
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const settings = await getSettings()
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
