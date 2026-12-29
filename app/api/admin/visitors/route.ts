import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { saveVisitor, getVisitors } from '@/lib/admin/store'
import { clientIp } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET — admin only, returns visitor list
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const visitors = await getVisitors(500)
  return NextResponse.json(visitors)
}

// POST — called client-side on page load, no auth required
export async function POST(request: Request) {
  try {
    const ip = clientIp(request) ?? 'unknown'
    const body = await request.json().catch(() => ({})) as {
      path?: string
      referrer?: string
      userAgent?: string
    }

    // Geo-lookup via ip-api.com (free, no key needed, 45 req/min)
    let geo: {
      country?: string; regionName?: string; city?: string
      lat?: number; lon?: number; isp?: string; status?: string
    } = {}

    if (ip !== 'unknown' && ip !== '127.0.0.1' && !ip.startsWith('::')) {
      try {
        const geoRes = await fetch(
          `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,lat,lon,isp`,
          { signal: AbortSignal.timeout(3000), cache: 'no-store' },
        )
        if (geoRes.ok) geo = await geoRes.json()
      } catch { /* geo lookup failed — continue without it */ }
    }

    await saveVisitor({
      ip,
      country: geo.status === 'success' ? (geo.country ?? null) : null,
      region: geo.status === 'success' ? (geo.regionName ?? null) : null,
      city: geo.status === 'success' ? (geo.city ?? null) : null,
      lat: geo.status === 'success' ? (geo.lat ?? null) : null,
      lng: geo.status === 'success' ? (geo.lon ?? null) : null,
      isp: geo.status === 'success' ? (geo.isp ?? null) : null,
      userAgent: typeof body.userAgent === 'string' ? body.userAgent.slice(0, 512) : null,
      path: typeof body.path === 'string' ? body.path.slice(0, 256) : null,
      referrer: typeof body.referrer === 'string' ? body.referrer.slice(0, 512) : null,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
