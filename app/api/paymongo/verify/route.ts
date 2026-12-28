import { NextResponse } from 'next/server'
import {
  createDownloadToken,
  DOWNLOAD_TOKEN_TTL_SECONDS,
  getPaymongoSecretKeyFromStore,
  isValidSessionId,
  PaymongoNotConfiguredError,
  PaymongoRequestError,
  verifyPaidCheckoutSession,
} from '@/lib/paymongo'
import { getProducts } from '@/lib/admin/store'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(body: unknown, init?: { status?: number; headers?: HeadersInit }) {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { 'Cache-Control': 'no-store, max-age=0', ...(init?.headers ?? {}) },
  })
}

export async function GET(request: Request) {
  const limit = rateLimit(`verify:${clientIp(request)}`, 120, 60 * 1000)
  if (!limit.allowed) {
    return json(
      { code: 'RATE_LIMITED', message: 'Too many verification checks. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const sessionId = new URL(request.url).searchParams.get('session_id')
  if (!isValidSessionId(sessionId)) {
    return json({ code: 'INVALID_SESSION', message: 'Missing or invalid checkout session.' }, { status: 400 })
  }

  try {
    const access = await verifyPaidCheckoutSession(sessionId)
    if (!access) return json({ paid: false })

    const secretKey = await getPaymongoSecretKeyFromStore()
    if (!secretKey) throw new PaymongoNotConfiguredError()

    // Build download links for all files of the purchased product
    const products = await getProducts()
    const product = products.find((p) => p.id === access.productId) ?? products.find((p) => p.active)
    const token = createDownloadToken(access, secretKey)
    const link = (fileId: string) => `/api/download?token=${encodeURIComponent(token)}&file=${fileId}`

    const downloads: Record<string, string> = {}
    if (product?.files?.length) {
      for (const f of product.files) {
        downloads[f.id] = link(f.id)
      }
    } else {
      // Fallback to legacy file IDs
      downloads.playbook  = link('playbook')
      downloads.vault     = link('vault')
      downloads.workflows = link('workflows')
    }

    return json({
      paid: true,
      reference: access.reference,
      expiresAt: new Date(Date.now() + DOWNLOAD_TOKEN_TTL_SECONDS * 1000).toISOString(),
      downloads,
    })
  } catch (error) {
    if (error instanceof PaymongoNotConfiguredError) {
      const message =
        process.env.NODE_ENV === 'development'
          ? 'Payment verification is not connected yet. Set your Secret Key in Admin → Settings.'
          : 'We could not confirm your payment right now. Please try again shortly.'
      return json({ code: 'PAYMENTS_NOT_CONFIGURED', message }, { status: 503 })
    }
    if (error instanceof PaymongoRequestError) {
      console.error('[paymongo-verify] Lookup failed:', error.message)
      return json(
        { code: 'VERIFY_FAILED', message: 'We could not confirm your payment with PayMongo right now. Please retry in a moment.' },
        { status: 502 },
      )
    }
    console.error('[paymongo-verify] Unexpected error:', error instanceof Error ? error.message : 'unknown')
    return json(
      { code: 'VERIFY_FAILED', message: 'We could not confirm your payment right now. Please retry in a moment.' },
      { status: 500 },
    )
  }
}
