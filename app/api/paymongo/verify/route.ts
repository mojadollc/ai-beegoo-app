import { NextResponse } from 'next/server'
import {
  DOWNLOAD_TOKEN_TTL_SECONDS,
  getPaymongoSecretKeyFromStore,
  isValidSessionId,
  PaymongoNotConfiguredError,
  PaymongoRequestError,
  verifyPaidCheckoutSession,
} from '@/lib/paymongo'
import { getProducts, createDownloadTokenRecord } from '@/lib/admin/store'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { randomBytes } from 'node:crypto'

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

    const products = await getProducts()
    const product = products.find((p) => p.id === access.productId) ?? products.find((p) => p.active)

    const expiresAt = new Date(Date.now() + DOWNLOAD_TOKEN_TTL_SECONDS * 1000)

    // Issue one opaque one-time token per file — never expose a URL or HMAC token to the client
    const fileList = product?.files?.length
      ? product.files.map((f) => ({ id: f.id, title: f.title, label: f.label, meta: `${f.pages} pages · PDF` }))
      : [
          { id: 'playbook',  title: 'The AI Hero Playbook',     label: 'The core playbook',  meta: '60 pages · PDF' },
          { id: 'vault',     title: 'The Prompt Vault',         label: 'The prompt library', meta: '28 pages · PDF' },
          { id: 'workflows', title: 'The Hero Workflow Deck',   label: 'The workflow deck',  meta: '16 pages · PDF' },
        ]

    const downloadHandles: Record<string, string> = {}
    for (const file of fileList) {
      const tokenId = `dl_${randomBytes(24).toString('base64url')}`
      await createDownloadTokenRecord(tokenId, access.sessionId, file.id, expiresAt)
      downloadHandles[file.id] = tokenId
    }

    return json({
      paid: true,
      reference: access.reference,
      expiresAt: expiresAt.toISOString(),
      // opaque handles — not URLs, not HMAC tokens
      downloads: downloadHandles,
      files: fileList,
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
