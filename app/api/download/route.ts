import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { consumeDownloadToken, pruneExpiredDownloadTokens } from '@/lib/admin/store'
import { getDownloadFile } from '@/lib/product'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function deny(message: string, status = 403) {
  return NextResponse.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store, max-age=0' } },
  )
}

// GET is intentionally disabled — tokens must never appear in URLs
export async function GET() {
  return deny('Method not allowed. Use POST.', 405)
}

export async function POST(request: Request) {
  // Rate-limit by IP
  const ip = clientIp(request)
  const limit = rateLimit(`download:${ip}`, 30, 60 * 1000)
  if (!limit.allowed) {
    return deny('Too many download attempts. Please wait a moment.', 429)
  }

  let tokenId: string | undefined
  try {
    const body = await request.json() as { token?: unknown }
    tokenId = typeof body.token === 'string' ? body.token : undefined
  } catch {
    return deny('Invalid request body.', 400)
  }

  if (!tokenId || !/^dl_[A-Za-z0-9_-]{20,}$/.test(tokenId)) {
    return deny('Invalid or missing download token.', 400)
  }

  // Atomically consume the token — fails if already used, expired, or not found
  const record = await consumeDownloadToken(tokenId)
  if (!record) {
    return deny(
      'This download link has already been used or has expired. Refresh your thank-you page to get a new link.',
      403,
    )
  }

  const file = getDownloadFile(record.fileId)
  if (!file) {
    return deny('File not found.', 404)
  }

  // Opportunistically prune old tokens (fire-and-forget)
  pruneExpiredDownloadTokens().catch(() => {})

  try {
    const filePath = path.join(process.cwd(), 'private', 'ebooks', file.filename)
    const data = await readFile(filePath)

    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        // Force browser to download — never render inline
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(data.byteLength),
        'Content-Disposition': `attachment; filename="${file.filename}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
        // Block caching at every layer
        'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
        'Pragma': 'no-cache',
        // Security headers
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
        // Prevent the Referer header from leaking the download URL
        'Referrer-Policy': 'no-referrer',
        // Block the response from being embedded anywhere
        'X-Frame-Options': 'DENY',
        'Content-Security-Policy': "default-src 'none'",
      },
    })
  } catch (error) {
    console.error('[download] Could not read PDF:', file.filename, error instanceof Error ? error.message : 'unknown')
    return deny('That file is temporarily unavailable. Please try again shortly.', 500)
  }
}
