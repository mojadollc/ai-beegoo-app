import { PRODUCT } from '@/lib/product'

function parseOrigin(value: string) {
  try {
    const url = new URL(/^https?:\/\//.test(value) ? value : `https://${value}`)
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return null
    return url.origin
  } catch {
    return null
  }
}

/**
 * Payment redirects must never be built from a user-controlled Host header.
 * Prefer an explicit site URL, then Vercel's production domain, then the
 * request origin in local development only.
 */
export function resolveSiteOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) {
    const origin = parseOrigin(configured)
    if (origin) return origin
  }

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) {
    const origin = parseOrigin(production)
    if (origin) return origin
  }

  if (process.env.NODE_ENV !== 'production') {
    return new URL(request.url).origin
  }

  return PRODUCT.siteUrl
}
