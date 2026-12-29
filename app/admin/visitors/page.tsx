'use client'

import { useEffect, useState } from 'react'

type Visitor = {
  id: number
  ip: string
  country: string | null
  region: string | null
  city: string | null
  lat: number | null
  lng: number | null
  isp: string | null
  userAgent: string | null
  path: string | null
  referrer: string | null
  createdAt: string
}

function flag(country: string | null) {
  if (!country) return '🌐'
  // Convert country name to flag emoji via regional indicator symbols
  const code = COUNTRY_CODES[country]
  if (!code) return '🌐'
  return code.toUpperCase().replace(/./g, (c) =>
    String.fromCodePoint(c.charCodeAt(0) + 127397)
  )
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/admin/visitors')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => setVisitors(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = visitors.filter((v) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      v.ip.includes(q) ||
      v.country?.toLowerCase().includes(q) ||
      v.city?.toLowerCase().includes(q) ||
      v.isp?.toLowerCase().includes(q) ||
      v.path?.toLowerCase().includes(q)
    )
  })

  // Stats
  const uniqueIPs = new Set(visitors.map((v) => v.ip)).size
  const today = visitors.filter((v) => new Date(v.createdAt).toDateString() === new Date().toDateString()).length
  const topCountry = (() => {
    const counts: Record<string, number> = {}
    visitors.forEach((v) => { if (v.country) counts[v.country] = (counts[v.country] ?? 0) + 1 })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
  })()

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Visitors</h1>
          <p className="text-gray-400 text-sm mt-0.5">Real-time traffic log with IP geolocation</p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search IP, city, country…"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Visits', value: visitors.length.toLocaleString() },
          { label: 'Unique IPs', value: uniqueIPs.toLocaleString() },
          { label: 'Today', value: today.toLocaleString() },
          { label: 'Top Country', value: topCountry },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <p className="text-gray-400 text-xs">{s.label}</p>
            <p className="text-white text-xl font-bold mt-1 truncate">{s.value}</p>
          </div>
        ))}
      </div>

      {loading && <p className="text-gray-500 text-sm">Loading…</p>}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="border-b border-gray-800">
              {['Time', 'IP Address', 'Location', 'Lat / Lng', 'ISP', 'Page', 'Referrer', 'Device'].map((h) => (
                <th key={h} className="text-left text-gray-400 font-medium px-4 py-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filtered.map((v) => (
              <tr key={v.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                  {new Date(v.createdAt).toLocaleString('en-PH', { dateStyle: 'short', timeStyle: 'short' })}
                </td>
                <td className="px-4 py-3">
                  <p className="text-white font-mono text-xs">{v.ip}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-white text-xs flex items-center gap-1">
                    <span>{flag(v.country)}</span>
                    <span>{[v.city, v.region, v.country].filter(Boolean).join(', ') || '—'}</span>
                  </p>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                  {v.lat != null && v.lng != null ? (
                    <a
                      href={`https://www.google.com/maps?q=${v.lat},${v.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline"
                    >
                      {v.lat.toFixed(4)}, {v.lng.toFixed(4)}
                    </a>
                  ) : '—'}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs max-w-[140px] truncate">{v.isp ?? '—'}</td>
                <td className="px-4 py-3 text-gray-300 text-xs font-mono">{v.path ?? '—'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs max-w-[140px] truncate">{v.referrer ?? '—'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs max-w-[160px] truncate" title={v.userAgent ?? ''}>
                  {parseDevice(v.userAgent)}
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                  {search ? 'No visitors match your search.' : 'No visitors recorded yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function parseDevice(ua: string | null): string {
  if (!ua) return '—'
  if (/iPhone|iPad/.test(ua)) return '📱 iOS'
  if (/Android/.test(ua)) return '📱 Android'
  if (/Windows/.test(ua)) return '🖥 Windows'
  if (/Mac OS X/.test(ua)) return '🖥 macOS'
  if (/Linux/.test(ua)) return '🖥 Linux'
  return ua.slice(0, 30)
}

// Common country name → ISO 2-letter code map
const COUNTRY_CODES: Record<string, string> = {
  'Philippines': 'PH', 'United States': 'US', 'United Kingdom': 'GB',
  'Australia': 'AU', 'Canada': 'CA', 'Singapore': 'SG', 'Japan': 'JP',
  'South Korea': 'KR', 'Germany': 'DE', 'France': 'FR', 'India': 'IN',
  'Indonesia': 'ID', 'Malaysia': 'MY', 'Thailand': 'TH', 'Vietnam': 'VN',
  'Hong Kong': 'HK', 'Taiwan': 'TW', 'China': 'CN', 'Brazil': 'BR',
  'Mexico': 'MX', 'Netherlands': 'NL', 'Spain': 'ES', 'Italy': 'IT',
  'Sweden': 'SE', 'Norway': 'NO', 'Denmark': 'DK', 'Finland': 'FI',
  'New Zealand': 'NZ', 'South Africa': 'ZA', 'United Arab Emirates': 'AE',
}
