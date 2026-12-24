import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { getPaymongoSecretKeyFromStore } from '@/lib/paymongo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Allow testing a key passed in the body (before saving) or use the stored one
  const body = await request.json().catch(() => ({}))
  let keyToTest: string | null = null

  if (typeof body.secretKey === 'string' && !body.secretKey.includes('•') && body.secretKey.length > 0) {
    keyToTest = body.secretKey.trim()
  } else {
    keyToTest = await getPaymongoSecretKeyFromStore()
  }

  if (!keyToTest) {
    return NextResponse.json({ ok: false, error: 'No secret key configured. Enter your key and save first.' })
  }

  if (!keyToTest.startsWith('sk_test_') && !keyToTest.startsWith('sk_live_')) {
    return NextResponse.json({ ok: false, error: 'Key must start with sk_test_ or sk_live_' })
  }

  try {
    const res = await fetch('https://api.paymongo.com/v1/payment_methods', {
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyToTest}:`).toString('base64')}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    })

    if (res.status === 401) {
      return NextResponse.json({ ok: false, error: 'Invalid key — PayMongo rejected it (401 Unauthorized).' })
    }

    if (!res.ok && res.status !== 404) {
      return NextResponse.json({ ok: false, error: `PayMongo returned HTTP ${res.status}` })
    }

    const mode = keyToTest.startsWith('sk_live_') ? 'live' : 'test'
    return NextResponse.json({ ok: true, mode, message: `Connected successfully (${mode} mode)` })
  } catch (err) {
    return NextResponse.json({
      ok: false,
      error: `Could not reach PayMongo: ${err instanceof Error ? err.message : 'network error'}`,
    })
  }
}
