import { NextResponse } from 'next/server'
import { getPaymongoWebhookSecretFromStore, verifyPaymongoWebhookSignature } from '@/lib/paymongo'
import { saveOrder } from '@/lib/admin/store'
import { randomBytes } from 'node:crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_WEBHOOK_BYTES = 200_000

export async function POST(request: Request) {
  // Read webhook secret from DB (falls back to env if DB is empty)
  const webhookSecret = await getPaymongoWebhookSecretFromStore()
  if (!webhookSecret) {
    console.error('[paymongo-webhook] Webhook secret is not configured. Set it in Admin → Settings.')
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
  const eventType = data && typeof data === 'object' ? (data as { type?: unknown }).type : undefined

  if (eventType === 'checkout_session.payment.paid') {
    const resource = data && typeof data === 'object' ? (data as { data?: unknown }).data : undefined
    const attributes =
      resource && typeof resource === 'object'
        ? (resource as { attributes?: unknown }).attributes
        : undefined

    if (attributes && typeof attributes === 'object') {
      const attr = attributes as Record<string, unknown>
      const reference = typeof attr.reference_number === 'string' ? attr.reference_number : null
      const sessionId = resource && typeof resource === 'object' ? (resource as { id?: unknown }).id : null
      const payments = Array.isArray(attr.payments) ? attr.payments : []
      const paidPayment = payments.find((p: unknown) => {
        const pa = p && typeof p === 'object' ? (p as { attributes?: Record<string, unknown> }).attributes : null
        return pa?.status === 'paid'
      })
      const paidAttr =
        paidPayment && typeof paidPayment === 'object'
          ? (paidPayment as { attributes?: Record<string, unknown> }).attributes
          : null

      if (reference && typeof sessionId === 'string') {
        await saveOrder({
          id: randomBytes(8).toString('hex'),
          reference,
          sessionId,
          productId:
            typeof attr.metadata === 'object' && attr.metadata
              ? ((attr.metadata as Record<string, unknown>).product as string) ?? 'unknown'
              : 'unknown',
          amount: typeof paidAttr?.amount === 'number' ? paidAttr.amount / 100 : 0,
          currency: typeof paidAttr?.currency === 'string' ? paidAttr.currency : 'PHP',
          status: 'paid',
          customerEmail: typeof attr.email === 'string' ? attr.email : undefined,
          paidAt:
            typeof paidAttr?.paid_at === 'number'
              ? new Date(paidAttr.paid_at * 1000).toISOString()
              : new Date().toISOString(),
          createdAt: new Date().toISOString(),
        })
        console.info('[paymongo-webhook] checkout_session.payment.paid saved:', reference)
      }
    }
  }

  return NextResponse.json({ received: true })
}
