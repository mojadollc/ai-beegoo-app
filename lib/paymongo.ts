import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const PAYMONGO_API = 'https://api.paymongo.com'
export const DOWNLOAD_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7

export class PaymongoNotConfiguredError extends Error {
  constructor() {
    super('PayMongo is not configured')
    this.name = 'PaymongoNotConfiguredError'
  }
}

export class PaymongoRequestError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'PaymongoRequestError'
    this.status = status
  }
}

export function getPaymongoSecretKey(): string | null {
  const key = process.env.PAYMONGO_SECRET_KEY?.trim()
  if (!key) return null
  if (!key.startsWith('sk_test_') && !key.startsWith('sk_live_')) return null
  return key
}

export function getPaymongoWebhookSecret(): string | null {
  const secret = process.env.PAYMONGO_WEBHOOK_SECRET?.trim()
  return secret && secret.length > 0 ? secret : null
}

// Async versions that read from the admin store (with env fallback)
export async function getPaymongoSecretKeyFromStore(): Promise<string | null> {
  try {
    const { getSettings } = await import('@/lib/admin/store')
    const settings = await getSettings()
    const storeKey = settings.paymongoSecretKey?.trim()
    if (storeKey && (storeKey.startsWith('sk_test_') || storeKey.startsWith('sk_live_'))) {
      return storeKey
    }
  } catch {}
  return getPaymongoSecretKey()
}

export async function getPaymongoWebhookSecretFromStore(): Promise<string | null> {
  try {
    const { getSettings } = await import('@/lib/admin/store')
    const settings = await getSettings()
    const storeSecret = settings.paymongoWebhookSecret?.trim()
    if (storeSecret && storeSecret.length > 0) return storeSecret
  } catch {}
  return getPaymongoWebhookSecret()
}

export function isValidSessionId(value: unknown): value is string {
  return typeof value === 'string' && /^cs_[A-Za-z0-9_-]{6,160}$/.test(value)
}

export function createReferenceNumber() {
  const time = Date.now().toString(36).toUpperCase()
  const entropy = randomBytes(5).toString('hex').toUpperCase()
  return `BG-${time}-${entropy}`
}

function basicAuth(secretKey: string) {
  return `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`
}

function errorDetail(body: unknown) {
  if (!body || typeof body !== 'object') return 'unknown error'
  const errors = (body as { errors?: unknown }).errors
  if (!Array.isArray(errors) || errors.length === 0) return 'unknown error'
  const first = errors[0]
  if (!first || typeof first !== 'object') return 'unknown error'
  const { detail, code } = first as { detail?: unknown; code?: unknown }
  if (typeof detail === 'string' && detail) return detail
  if (typeof code === 'string' && code) return code
  return 'unknown error'
}

type CheckoutSessionResponse = {
  data?: {
    id?: string
    attributes?: {
      checkout_url?: string
    }
  }
}

export async function createCheckoutSession({ origin, reference, product, customer }: {
  origin: string
  reference: string
  product: { id: string; name: string; priceInCentavos: number; currency: string; description: string; cover: string }
  customer?: { name?: string; phone?: string; email?: string }
}) {
  const secretKey = await getPaymongoSecretKeyFromStore()
  if (!secretKey) throw new PaymongoNotConfiguredError()

  const payload = {
    data: {
      attributes: {
        line_items: [
          {
            name: product.name,
            amount: product.priceInCentavos,
            currency: product.currency,
            quantity: 1,
            description: product.description,
            images: product.cover
              ? [product.cover.startsWith('http') ? product.cover : `${origin}${product.cover}`]
              : [],
          },
        ],
        payment_method_types: ['card', 'gcash', 'qrph'],
        success_url: `${origin}/thank-you`,
        cancel_url: `${origin}/?checkout=cancelled#get-the-kit`,
        reference_number: reference,
        send_email_receipt: true,
        ...(customer?.email ? { customer_email: customer.email } : {}),
        ...(customer?.name || customer?.phone ? {
          billing: {
            name: customer.name ?? '',
            phone: customer.phone ?? '',
            email: customer.email ?? '',
          },
        } : {}),
        metadata: {
          product: product.id,
          ...(customer?.name ? { customer_name: customer.name } : {}),
          ...(customer?.phone ? { customer_phone: customer.phone } : {}),
        },
      },
    },
  }

  let response: Response
  try {
    response = await fetch(`${PAYMONGO_API}/v2/checkout_sessions`, {
      method: 'POST',
      headers: {
        Authorization: basicAuth(secretKey),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
  } catch (error) {
    throw new PaymongoRequestError(
      `PayMongo create checkout could not be reached: ${error instanceof Error ? error.message : 'network error'}`,
    )
  }

  const body = (await response.json().catch(() => null)) as CheckoutSessionResponse | null
  if (!response.ok) {
    throw new PaymongoRequestError(
      `PayMongo create checkout failed (${response.status}): ${errorDetail(body)}`,
      response.status,
    )
  }

  const checkoutUrl = body?.data?.attributes?.checkout_url
  const sessionId = body?.data?.id
  if (typeof checkoutUrl !== 'string' || !isValidCheckoutUrl(checkoutUrl) || !isValidSessionId(sessionId)) {
    throw new PaymongoRequestError('PayMongo returned an unexpected checkout session.')
  }

  return { checkoutUrl, sessionId }
}

function isValidCheckoutUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false
    return url.hostname === 'paymongo.com' || url.hostname.endsWith('.paymongo.com')
  } catch {
    return false
  }
}

type RetrievedSessionResponse = {
  data?: {
    id?: string
    attributes?: {
      reference_number?: string | null
      livemode?: boolean
      status?: string
      metadata?: Record<string, unknown> | null
      payments?: Array<{
        id?: string
        attributes?: {
          status?: string
          amount?: number
          currency?: string
          paid_at?: number
        }
      }>
    }
  }
}

export type PaidAccess = {
  sessionId: string
  reference: string
  productId: string
  paidAt: number | null
}

export async function verifyPaidCheckoutSession(sessionId: string): Promise<PaidAccess | null> {
  const secretKey = await getPaymongoSecretKeyFromStore()
  if (!secretKey) throw new PaymongoNotConfiguredError()

  let response: Response
  try {
    response = await fetch(`${PAYMONGO_API}/v1/checkout_sessions/${encodeURIComponent(sessionId)}`, {
      headers: {
        Authorization: basicAuth(secretKey),
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
  } catch (error) {
    throw new PaymongoRequestError(
      `PayMongo session lookup could not be reached: ${error instanceof Error ? error.message : 'network error'}`,
    )
  }

  if (response.status === 404) return null

  const body = (await response.json().catch(() => null)) as RetrievedSessionResponse | null
  if (!response.ok) {
    throw new PaymongoRequestError(
      `PayMongo session lookup failed (${response.status}): ${errorDetail(body)}`,
      response.status,
    )
  }

  const session = body?.data
  const attributes = session?.attributes
  if (!session || !attributes) {
    throw new PaymongoRequestError('PayMongo returned an unexpected checkout session.')
  }
  if (session.id && session.id !== sessionId) return null

  // Validate reference format — must be one we generated
  if (typeof attributes.reference_number !== 'string' || !attributes.reference_number.startsWith('BG-')) {
    return null
  }

  // Validate product metadata — must match a product we know about
  const productId = attributes.metadata?.product
  if (typeof productId !== 'string' || !productId) return null

  const expectedLivemode = secretKey.startsWith('sk_live_')
  if (typeof attributes.livemode === 'boolean' && attributes.livemode !== expectedLivemode) {
    return null
  }

  const payments = Array.isArray(attributes.payments) ? attributes.payments : []
  const paidPayment = payments.find((payment) => {
    const paymentAttributes = payment?.attributes
    return paymentAttributes?.status === 'paid'
  })

  if (!paidPayment) return null

  return {
    sessionId,
    reference: attributes.reference_number,
    productId,
    paidAt: typeof paidPayment.attributes?.paid_at === 'number' ? paidPayment.attributes.paid_at : null,
  }
}

function downloadSigningKey(secretKey: string) {
  const explicit = process.env.DOWNLOAD_SIGNING_SECRET?.trim()
  const material = explicit ? `download-secret:${explicit}` : `paymongo-session:${secretKey}`
  return createHash('sha256').update(material).digest()
}

export function createDownloadToken(access: PaidAccess, secretKey: string) {
  const exp = Math.floor(Date.now() / 1000) + DOWNLOAD_TOKEN_TTL_SECONDS
  const payload = Buffer.from(
    JSON.stringify({ v: 1, sid: access.sessionId, ref: access.reference, exp }),
  ).toString('base64url')
  const signature = createHmac('sha256', downloadSigningKey(secretKey)).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

export type DownloadToken = {
  sessionId: string
  reference: string
  expiresAt: number
}

export function verifyDownloadToken(token: string, secretKey: string): DownloadToken | null {
  if (typeof token !== 'string' || token.length > 2048) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, signature] = parts

  const expected = createHmac('sha256', downloadSigningKey(secretKey)).update(payload).digest('base64url')
  const providedBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (providedBuffer.length !== expectedBuffer.length || !timingSafeEqual(providedBuffer, expectedBuffer)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      v?: unknown
      sid?: unknown
      ref?: unknown
      exp?: unknown
    }
    if (parsed.v !== 1 || !isValidSessionId(parsed.sid)) return null
    if (typeof parsed.ref !== 'string' || !parsed.ref.startsWith('BG-')) return null
    if (typeof parsed.exp !== 'number' || !Number.isFinite(parsed.exp) || parsed.exp * 1000 <= Date.now()) {
      return null
    }
    return { sessionId: parsed.sid, reference: parsed.ref, expiresAt: parsed.exp }
  } catch {
    return null
  }
}

export function verifyPaymongoWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
) {
  if (!signatureHeader) return false

  const parts: Record<string, string> = {}
  for (const piece of signatureHeader.split(',')) {
    const separator = piece.indexOf('=')
    if (separator === -1) continue
    const key = piece.slice(0, separator).trim()
    const value = piece.slice(separator + 1).trim()
    if (key) parts[key] = value
  }

  const timestamp = parts.t
  if (!timestamp) return false
  const signedPayload = `${timestamp}.${rawBody}`

  return [parts.te, parts.li]
    .filter((candidate): candidate is string => typeof candidate === 'string' && candidate.length > 0)
    .some((candidate) => {
      const expected = createHmac('sha256', webhookSecret).update(signedPayload).digest('hex')
      const providedBuffer = Buffer.from(candidate.toLowerCase())
      const expectedBuffer = Buffer.from(expected)
      return (
        providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer)
      )
    })
}
