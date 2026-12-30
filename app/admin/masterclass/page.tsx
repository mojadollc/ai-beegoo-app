'use client'

import { useEffect, useState, FormEvent } from 'react'
import Link from 'next/link'
import { MASTERCLASSES } from '@/lib/masterclass-data'

type Stats = {
  classId: string
  count: number
  revenue: number
}

type Settings = {
  masterclassPrice: string
  masterclassActiveIds: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold text-sm border-b border-gray-800 pb-3">{title}</h2>
      {children}
    </section>
  )
}

export default function AdminMasterclassPage() {
  const [settings, setSettings] = useState<Settings>({ masterclassPrice: '699', masterclassActiveIds: '' })
  const [stats, setStats] = useState<Stats[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Parse active IDs — empty string means ALL active
  const activeIds: string[] = settings.masterclassActiveIds
    ? settings.masterclassActiveIds.split(',').map((s) => s.trim()).filter(Boolean)
    : MASTERCLASSES.map((c) => c.id)

  function isActive(id: string) {
    return activeIds.includes(id)
  }

  function toggleClass(id: string) {
    const current = new Set(activeIds)
    if (current.has(id)) {
      current.delete(id)
    } else {
      current.add(id)
    }
    setSettings((prev) => ({ ...prev, masterclassActiveIds: [...current].join(',') }))
  }

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/settings').then((r) => r.json()),
      fetch('/api/admin/masterclass').then((r) => r.json()),
    ]).then(([s, st]) => {
      setSettings({
        masterclassPrice: s.masterclassPrice || '699',
        masterclassActiveIds: s.masterclassActiveIds || '',
      })
      setStats(Array.isArray(st) ? st : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        masterclassPrice: settings.masterclassPrice,
        masterclassActiveIds: settings.masterclassActiveIds,
      }),
    })
    if (res.ok) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? 'Failed to save')
    }
    setSaving(false)
  }

  function getStats(id: string) {
    return stats.find((s) => s.classId === id) ?? { count: 0, revenue: 0 }
  }

  const totalEnrollments = stats.reduce((s, r) => s + r.count, 0)
  const totalRevenue = stats.reduce((s, r) => s + r.revenue, 0)
  const price = parseInt(settings.masterclassPrice || '699', 10)

  if (loading) return <div className="p-6 text-gray-500 text-sm">Loading…</div>

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Masterclass</h1>
        <p className="text-gray-400 text-sm mt-0.5">Manage pricing, active classes, and view enrollments</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-400 text-xs">Total Enrollments</p>
          <p className="text-white text-2xl font-bold mt-1">{totalEnrollments}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-400 text-xs">Masterclass Revenue</p>
          <p className="text-white text-2xl font-bold mt-1">₱{totalRevenue.toLocaleString('en-PH')}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-400 text-xs">Active Classes</p>
          <p className="text-white text-2xl font-bold mt-1">{activeIds.length} / {MASTERCLASSES.length}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Pricing */}
        <Section title="Enrollment Price">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Price per class (PHP)
            </label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                <input
                  type="number"
                  min="1"
                  value={settings.masterclassPrice}
                  onChange={(e) => setSettings((p) => ({ ...p, masterclassPrice: e.target.value }))}
                  className="bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-4 py-2 text-white text-sm w-36 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <span className="text-gray-500 text-sm">
                Current: <span className="text-white font-semibold">₱{isNaN(price) ? '—' : price.toLocaleString('en-PH')}</span>
              </span>
            </div>
            <p className="text-gray-600 text-xs mt-1">Applies to all masterclass enrollments. Changes take effect immediately after saving.</p>
          </div>
        </Section>

        {/* Classes */}
        <Section title="Manage Classes">
          <p className="text-gray-500 text-xs -mt-2">Toggle classes on/off. Disabled classes won't appear in the enrollment modal or listing page.</p>
          <div className="space-y-2">
            {MASTERCLASSES.map((cls) => {
              const st = getStats(cls.id)
              const active = isActive(cls.id)
              return (
                <div
                  key={cls.id}
                  className={`flex items-center gap-4 rounded-xl border px-4 py-3 transition-colors ${
                    active ? 'border-gray-700 bg-gray-800/50' : 'border-gray-800 bg-gray-900/50 opacity-60'
                  }`}
                >
                  <span className="text-xl shrink-0">{cls.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{cls.title}</p>
                    <p className="text-gray-500 text-xs truncate">{cls.tagline}</p>
                  </div>
                  <div className="text-right shrink-0 mr-3">
                    <p className="text-white text-sm font-semibold">{st.count} enrolled</p>
                    <p className="text-gray-500 text-xs">₱{st.revenue.toLocaleString('en-PH')}</p>
                  </div>
                  {/* Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleClass(cls.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                      active ? 'bg-indigo-600' : 'bg-gray-700'
                    }`}
                    aria-label={`${active ? 'Disable' : 'Enable'} ${cls.title}`}
                  >
                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              )
            })}
          </div>
        </Section>

        {/* Enrollment orders */}
        <Section title="Recent Enrollments">
          <div className="text-center py-2">
            <Link
              href="/admin/orders"
              className="text-indigo-400 text-sm hover:text-indigo-300 transition-colors"
            >
              View all orders in Orders page →
            </Link>
          </div>
          {stats.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-2">No enrollments yet.</p>
          ) : (
            <div className="space-y-2">
              {stats.filter((s) => s.count > 0).sort((a, b) => b.count - a.count).map((s) => {
                const cls = MASTERCLASSES.find((c) => c.id === s.classId)
                if (!cls) return null
                return (
                  <div key={s.classId} className="flex items-center gap-3 rounded-lg bg-gray-800 px-4 py-2.5">
                    <span className="text-lg">{cls.emoji}</span>
                    <span className="flex-1 text-sm text-white">{cls.title}</span>
                    <span className="text-sm font-semibold text-white">{s.count}x</span>
                    <span className="text-xs text-gray-400 w-24 text-right">₱{s.revenue.toLocaleString('en-PH')}</span>
                  </div>
                )
              })}
            </div>
          )}
        </Section>

        {error && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm">{error}</div>
        )}
        {saved && (
          <div className="bg-green-900/30 border border-green-800 rounded-lg px-4 py-3 text-green-400 text-sm flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved successfully
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition-colors text-sm"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}
