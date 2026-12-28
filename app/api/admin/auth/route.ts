import { NextResponse } from 'next/server'
import { verifyAdminPassword, createSession, generateSessionToken, destroySession, SESSION_COOKIE, getAdminSession, isValidSession } from '@/lib/admin/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const password = body?.password
  if (typeof password !== 'string' || !password) {
    return NextResponse.json({ error: 'Password required' }, { status: 400 })
  }

  const valid = await verifyAdminPassword(password)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }

  const token = generateSessionToken()
  createSession(token)

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: 60 * 60 * 8,
  })
  return response
}

export async function DELETE() {
  const token = await getAdminSession()
  if (token) destroySession(token)

  const response = NextResponse.json({ ok: true })
  response.cookies.delete(SESSION_COOKIE)
  return response
}

export async function GET() {
  const token = await getAdminSession()
  const authenticated = token ? isValidSession(token) : false
  return NextResponse.json({ authenticated })
}
