import { NextResponse } from 'next/server'
import { CHECKOUT_COOKIE_MAX_AGE, CHECKOUT_COOKIE_NAME } from '@/lib/checkout-cookie'
import {
  createCheckoutSession,
  createReferenceNumber,
  PaymongoNotConfiguredError,
  PaymongoRequestError,
} from '@/lib/paymongo'
import { MASTERCLASSES, MASTERCLASS_CURRENCY } from '@/lib/masterclass-data'
import { getMasterclassPrice } from '@/lib/masterclass-price'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { resolveSiteOrigin } from '@/lib/site-origin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(body: unknown, init?: { status?: number; headers?: HeadersInit }) {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { 'Cache-Control': 'no-store, max-age=0', ...(init?.headers ?? {}) },
  })
}

export async function POST(request: Request) {
  const limit = rateLimit(`mc-enroll:${clientIp(request)}`, 10, 10 * 60 * 1000)
  if (!limit.allowed) {
    return json(
      { code: 'RATE_LIMITED', message: 'Too many attempts. Please wait a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return json({ code: 'INVALID_REQUEST', message: 'Invalid request.' }, { status: 415 })
  }

  let body: unknown
  try { body = await request.json() } catch {
    return json({ code: 'INVALID_REQUEST', message: 'Invalid request.' }, { status: 400 })
  }

  const b = body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {}
  const classId = typeof b.classId === 'string' ? b.classId : null
  const customerName = typeof b.name === 'string' ? b.name : undefined
  const customerPhone = typeof b.phone === 'string' ? b.phone : undefined
  const customerEmail = typeof b.email === 'string' ? b.email : undefined

  const cls = classId ? MASTERCLASSES.find((c) => c.id === classId) : null
  if (!cls) {
    return json({ code: 'INVALID_CLASS', message: 'That class is not available.' }, { status: 400 })
  }

  const origin = resolveSiteOrigin(request)
  const masterclassPrice = await getMasterclassPrice()

  try {
    const session = await createCheckoutSession({
      origin,
      reference: createReferenceNumber(),
      product: {
        id: `mc-${cls.id}`,
        name: `${cls.title} Masterclass`,
        description: cls.tagline,
        priceInCentavos: masterclassPrice * 100,
        currency: MASTERCLASS_CURRENCY,
        cover: '',
      },
      customer: { name: customerName, phone: customerPhone, email: customerEmail },
    })

    const successUrl = `${origin}/masterclass/${cls.id}?session_id=${session.sessionId}`
    // We can't change the PayMongo success_url after creation, so we store classId in cookie
    const response = json({ checkoutUrl: session.checkoutUrl, sessionId: session.sessionId })
    response.cookies.set({
      name: CHECKOUT_COOKIE_NAME,
      value: session.sessionId,
      httpOnly: true,
      sameSite: 'lax',
      secure: origin.startsWith('https://'),
      path: '/',
      maxAge: CHECKOUT_COOKIE_MAX_AGE,
    })
    // Store classId mapping in a separate cookie so the thank-you redirect knows which class
    response.cookies.set({
      name: `mc_class_${session.sessionId.slice(-12)}`,
      value: cls.id,
      httpOnly: true,
      sameSite: 'lax',
      secure: origin.startsWith('https://'),
      path: '/',
      maxAge: CHECKOUT_COOKIE_MAX_AGE,
    })
    void successUrl // used conceptually; PayMongo redirects to /thank-you, user then goes to /masterclass/[id]
    return response
  } catch (error) {
    if (error instanceof PaymongoNotConfiguredError) {
      const message = process.env.NODE_ENV === 'development'
        ? 'PayMongo is not connected yet. Set your Secret Key in Admin → Settings.'
        : 'Checkout is temporarily unavailable. Please try again soon.'
      return json({ code: 'PAYMENTS_NOT_CONFIGURED', message }, { status: 503 })
    }
    if (error instanceof PaymongoRequestError) {
      console.error('[mc-enroll] PayMongo request failed:', error.message)
      return json({ code: 'CHECKOUT_FAILED', message: 'Checkout could not be started. Please try again.' }, { status: 502 })
    }
    console.error('[mc-enroll] Unexpected error:', error instanceof Error ? error.message : 'unknown')
    return json({ code: 'CHECKOUT_FAILED', message: 'Checkout could not be started. Please try again.' }, { status: 500 })
  }
}
