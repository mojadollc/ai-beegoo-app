import { NextResponse } from 'next/server'
import { CHECKOUT_COOKIE_MAX_AGE, CHECKOUT_COOKIE_NAME } from '@/lib/checkout-cookie'
import {
  createCheckoutSession,
  createReferenceNumber,
  PaymongoNotConfiguredError,
  PaymongoRequestError,
} from '@/lib/paymongo'
import { BUNDLE, EBOOKS } from '@/lib/catalog'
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
  const limit = rateLimit(`checkout:${clientIp(request)}`, 10, 10 * 60 * 1000)
  if (!limit.allowed) {
    return json(
      { code: 'RATE_LIMITED', message: 'Too many checkout attempts. Please wait a few minutes and try again.' },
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

  const requestedId =
    body && typeof body === 'object' && !Array.isArray(body)
      ? (body as { product?: unknown }).product
      : undefined

  const customerName = body && typeof body === 'object' && !Array.isArray(body)
    ? (body as { name?: unknown }).name : undefined
  const customerPhone = body && typeof body === 'object' && !Array.isArray(body)
    ? (body as { phone?: unknown }).phone : undefined
  const customerEmail = body && typeof body === 'object' && !Array.isArray(body)
    ? (body as { email?: unknown }).email : undefined

  // Resolve product — check catalog ebooks first, then bundle, then DB
  let product: { id: string; name: string; description: string; priceInCentavos: number; currency: string; cover: string } | null = null

  const ebook = EBOOKS.find((e) => e.id === requestedId)
  if (ebook) {
    product = {
      id: ebook.id,
      name: ebook.name,
      description: `${ebook.pages} pages · ${ebook.prompts} prompts · PDF`,
      priceInCentavos: ebook.price * 100,
      currency: ebook.currency,
      cover: ebook.cover,
    }
  } else if (requestedId === BUNDLE.id || !requestedId) {
    product = {
      id: BUNDLE.id,
      name: BUNDLE.name,
      description: `All 5 ebooks · ${BUNDLE.totalPages} pages · ${BUNDLE.totalPrompts} prompts`,
      priceInCentavos: BUNDLE.price * 100,
      currency: BUNDLE.currency,
      cover: BUNDLE.cover,
    }
  } else {
    // Fall back to DB for admin-created products
    try {
      const { getProducts } = await import('@/lib/admin/store')
      const products = await getProducts()
      const dbProduct = products.find((p) => p.active && p.id === requestedId)
        ?? products.find((p) => p.active)
      if (dbProduct) {
        product = {
          id: dbProduct.id,
          name: dbProduct.name,
          description: dbProduct.description,
          priceInCentavos: dbProduct.price * 100,
          currency: dbProduct.currency,
          cover: dbProduct.cover,
        }
      }
    } catch { /* DB not configured — fall through */ }
  }

  if (!product) {
    return json({ code: 'INVALID_PRODUCT', message: 'That product is not available.' }, { status: 400 })
  }

  const origin = resolveSiteOrigin(request)

  try {
    const session = await createCheckoutSession({
      origin,
      reference: createReferenceNumber(),
      product,
      customer: {
        name: typeof customerName === 'string' ? customerName : undefined,
        phone: typeof customerPhone === 'string' ? customerPhone : undefined,
        email: typeof customerEmail === 'string' ? customerEmail : undefined,
      },
    })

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
    return response
  } catch (error) {
    if (error instanceof PaymongoNotConfiguredError) {
      const message = process.env.NODE_ENV === 'development'
        ? 'PayMongo is not connected yet. Set your Secret Key in Admin → Settings.'
        : 'Checkout is temporarily unavailable. Please try again soon.'
      return json({ code: 'PAYMENTS_NOT_CONFIGURED', message }, { status: 503 })
    }
    if (error instanceof PaymongoRequestError) {
      console.error('[checkout] PayMongo request failed:', error.message)
      return json({ code: 'CHECKOUT_FAILED', message: 'Checkout could not be started right now. Please try again in a moment.' }, { status: 502 })
    }
    console.error('[checkout] Unexpected error:', error instanceof Error ? error.message : 'unknown')
    return json({ code: 'CHECKOUT_FAILED', message: 'Checkout could not be started right now. Please try again in a moment.' }, { status: 500 })
  }
}
