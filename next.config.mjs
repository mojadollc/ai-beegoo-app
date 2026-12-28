/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Content-Security-Policy-Report-Only',
    value: [
      "default-src 'self'",
      "img-src 'self' data: https://uploads.vusercontent.net",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
      "connect-src 'self' https://api.paymongo.com https://checkout.paymongo.com https://vitals.vercel-insights.com https://va.vercel-scripts.com",
      "font-src 'self'",
      "frame-src https://checkout.paymongo.com",
      "form-action 'self' https://checkout.paymongo.com",
      "frame-ancestors 'self'",
      "base-uri 'self'",
    ].join('; '),
  },
]

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  outputFileTracingIncludes: {
    '/api/download': ['./private/ebooks/**/*'],
  },
}

export default nextConfig
