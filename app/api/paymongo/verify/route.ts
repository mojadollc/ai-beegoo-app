import { NextResponse } from 'next/server'
import {
  createDownloadToken,
  DOWNLOAD_TOKEN_TTL_SECONDS,
  getPaymongoSecretKey,
  isValidSessionId,
  PaymongoNotConfiguredError,
  PaymongoRequestError,
  verifyPaidCheckoutSession,
} from '@/lib/paymongo'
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
    return json(
      { code: 'INVALID_SESSION', message: 'Missing or invalid checkout session.' },
      { status: 400 },
    )
  }

  try {
    const access = await verifyPaidCheckoutSession(sessionId)

    if (!access) {
      return json({ paid: false })
    }

    const secretKey = getPaymongoSecretKey()
    if (!secretKey) throw new PaymongoNotConfiguredError()

    const token = createDownloadToken(access, secretKey)
    const link = (file: string) => `/api/download?token=${encodeURIComponent(token)}&file=${file}`

    return json({
      paid: true,
      reference: access.reference,
      expiresAt: new Date(Date.now() + DOWNLOAD_TOKEN_TTL_SECONDS * 1000).toISOString(),
      downloads: {
        playbook: link('playbook'),
        vault: link('vault'),
        workflows: link('workflows'),
      },
    })
  } catch (error) {
    if (error instanceof PaymongoNotConfiguredError) {
      const message =
        process.env.NODE_ENV === 'development'
          ? 'Payment verification is not connected yet. Add PAYMONGO_SECRET_KEY to enable it.'
          : 'We could not confirm your payment right now. Please try again shortly.'
      return json({ code: 'PAYMENTS_NOT_CONFIGURED', message }, { status: 503 })
    }

    if (error instanceof PaymongoRequestError) {
      console.error('[paymongo-verify] Lookup failed:', error.message)
      return json(
        {
          code: 'VERIFY_FAILED',
          message: 'We could not confirm your payment with PayMongo right now. Please retry in a moment.',
        },
        { status: 502 },
      )
    }

    console.error('[paymongo-verify] Unexpected error:', error instanceof Error ? error.message : 'unknown')
    return json(
      {
        code: 'VERIFY_FAILED',
        message: 'We could not confirm your payment right now. Please retry in a moment.',
      },
      { status: 500 },
    )
  }
}
