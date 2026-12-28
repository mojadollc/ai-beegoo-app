import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { getPaymongoSecretKey, verifyDownloadToken } from '@/lib/paymongo'
import { getDownloadFile } from '@/lib/product'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(body: unknown, init?: { status?: number }) {
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  })
}

export async function GET(request: Request) {
  const limit = rateLimit(`download:${clientIp(request)}`, 60, 60 * 1000)
  if (!limit.allowed) {
    return json(
      { code: 'RATE_LIMITED', message: 'Too many download attempts. Please wait a moment.' },
      { status: 429 },
    )
  }

  const url = new URL(request.url)
  const token = url.searchParams.get('token')
  const file = getDownloadFile(url.searchParams.get('file') ?? '')

  if (!token || !file) {
    return json({ code: 'INVALID_REQUEST', message: 'Invalid download link.' }, { status: 400 })
  }

  const secretKey = getPaymongoSecretKey()
  if (!secretKey) {
    return json(
      { code: 'PAYMENTS_NOT_CONFIGURED', message: 'Downloads are temporarily unavailable.' },
      { status: 503 },
    )
  }

  const access = verifyDownloadToken(token, secretKey)
  if (!access) {
    return json(
      {
        code: 'INVALID_TOKEN',
        message: 'This download link is invalid or has expired. Reopen your thank-you page for a fresh link.',
      },
      { status: 403 },
    )
  }

  try {
    const filePath = path.join(process.cwd(), 'private', 'ebooks', file.filename)
    const data = await readFile(filePath)

    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(data.byteLength),
        'Content-Disposition': `attachment; filename="${file.filename}"`,
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('[download] Could not read PDF:', file.filename, error instanceof Error ? error.message : 'unknown')
    return json(
      { code: 'FILE_UNAVAILABLE', message: 'That file is temporarily unavailable. Please try again shortly.' },
      { status: 500 },
    )
  }
}
