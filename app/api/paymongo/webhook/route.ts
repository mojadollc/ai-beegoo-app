import { NextResponse } from 'next/server'
import { getPaymongoWebhookSecret, verifyPaymongoWebhookSignature } from '@/lib/paymongo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_WEBHOOK_BYTES = 200_000

export async function POST(request: Request) {
  const webhookSecret = getPaymongoWebhookSecret()
  if (!webhookSecret) {
    console.error('[paymongo-webhook] PAYMONGO_WEBHOOK_SECRET is not configured.')
    return NextResponse.json({ received: false }, { status: 503 })
  }

  const rawBody = await request.text()
  if (rawBody.length > MAX_WEBHOOK_BYTES) {
    return NextResponse.json({ received: false }, { status: 413 })
  }

  const signature = request.headers.get('paymongo-signature')
  if (!verifyPaymongoWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ received: false }, { status: 401 })
  }

  let event: unknown
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ received: false }, { status: 400 })
  }

  const data = event && typeof event === 'object' ? (event as { data?: unknown }).data : undefined
  const eventType =
    data && typeof data === 'object' ? (data as { type?: unknown }).type : undefined

  if (eventType === 'checkout_session.payment.paid') {
    const resource =
      data && typeof data === 'object' ? (data as { data?: unknown }).data : undefined
    const attributes =
      resource && typeof resource === 'object'
        ? (resource as { attributes?: unknown }).attributes
        : undefined
    const reference =
      attributes && typeof attributes === 'object'
        ? (attributes as { reference_number?: unknown }).reference_number
        : undefined

    // Fulfilment for this stateless digital product happens only after the server
    // re-verifies the paid session in /api/paymongo/verify. This verified receipt
    // is the hook for adding order storage or email delivery later.
    console.info(
      '[paymongo-webhook] checkout_session.payment.paid',
      typeof reference === 'string' ? reference : 'unknown-reference',
    )
  }

  return NextResponse.json({ received: true })
}
