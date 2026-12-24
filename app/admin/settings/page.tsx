'use client'

import { useEffect, useState, FormEvent } from 'react'

type Settings = {
  paymongoSecretKey: string; paymongoPublicKey: string; paymongoWebhookSecret: string
  webhookUrl: string; siteUrl: string; supportEmail: string; storeName: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold text-sm border-b border-gray-800 pb-3">{title}</h2>
      {children}
    </section>
  )
}

function Field({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1">{label}</label>
      {children}
      {hint && <p className="text-gray-600 text-xs mt-1">{hint}</p>}
    </div>
  )
}

function Input({ value, onChange, placeholder, type = 'text', mono = false }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; mono?: boolean
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${mono ? 'font-mono' : ''}`}
    />
  )
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    paymongoSecretKey: '', paymongoPublicKey: '', paymongoWebhookSecret: '',
    webhookUrl: '', siteUrl: '', supportEmail: '', storeName: '',
  })
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function set(field: keyof Settings, value: string) {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (newPassword && newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (newPassword && newPassword.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setSaving(true)
    const body: Record<string, string> = { ...settings }
    if (newPassword) body.newPassword = newPassword

    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      const data = await res.json()
      setSettings(data)
      setNewPassword('')
      setConfirmPassword('')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? 'Failed to save settings')
    }
    setSaving(false)
  }

  const webhookEndpoint = settings.siteUrl
    ? `${settings.siteUrl}/api/paymongo/webhook`
    : '/api/paymongo/webhook'

  if (loading) return <div className="p-6 text-gray-500 text-sm">Loading…</div>

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-0.5">Configure your store and payment integration</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Store */}
        <Section title="Store">
          <Field label="Store Name">
            <Input value={settings.storeName} onChange={(v) => set('storeName', v)} placeholder="Beegoo AI" />
          </Field>
          <Field label="Site URL" hint="Used to build absolute URLs for checkout redirects and webhook registration.">
            <Input value={settings.siteUrl} onChange={(v) => set('siteUrl', v)} placeholder="https://www.ai.beegoo.app" />
          </Field>
          <Field label="Support Email">
            <Input value={settings.supportEmail} onChange={(v) => set('supportEmail', v)} placeholder="hello@beegoo.app" type="email" />
          </Field>
        </Section>

        {/* PayMongo */}
        <Section title="PayMongo API Keys">
          <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg px-4 py-3 text-blue-300 text-xs space-y-1">
            <p className="font-medium">Where to find your keys</p>
            <p>Go to <strong>app.paymongo.com → Developers → API Keys</strong>. Use test keys for development, live keys for production.</p>
          </div>

          <Field label="Secret Key" hint="Starts with sk_test_ or sk_live_. Never expose this publicly.">
            <Input value={settings.paymongoSecretKey} onChange={(v) => set('paymongoSecretKey', v)} placeholder="sk_test_••••••••••••••••" mono />
          </Field>
          <Field label="Public Key" hint="Starts with pk_test_ or pk_live_.">
            <Input value={settings.paymongoPublicKey} onChange={(v) => set('paymongoPublicKey', v)} placeholder="pk_test_••••••••••••••••" mono />
          </Field>
        </Section>

        {/* Webhook */}
        <Section title="Webhook">
          <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-400 mb-1 font-medium">Your Webhook URL</p>
            <p className="text-white font-mono text-xs break-all">{webhookEndpoint}</p>
            <p className="text-gray-500 text-xs mt-2">
              Register this URL in <strong className="text-gray-400">PayMongo → Developers → Webhooks</strong>. Subscribe to the <code className="text-gray-400">checkout_session.payment.paid</code> event.
            </p>
          </div>

          <Field label="Webhook Secret" hint="The signing secret PayMongo gives you when you create the webhook. Used to verify incoming events.">
            <Input value={settings.paymongoWebhookSecret} onChange={(v) => set('paymongoWebhookSecret', v)} placeholder="whsk_••••••••••••••••" mono />
          </Field>

          <Field label="Webhook URL Override" hint="Optional. Override the auto-generated webhook URL above if your domain differs.">
            <Input value={settings.webhookUrl} onChange={(v) => set('webhookUrl', v)} placeholder="https://www.ai.beegoo.app/api/paymongo/webhook" />
          </Field>
        </Section>

        {/* Admin Password */}
        <Section title="Admin Password">
          <Field label="New Password" hint="Leave blank to keep current password. Minimum 8 characters.">
            <Input value={newPassword} onChange={setNewPassword} placeholder="New password" type="password" />
          </Field>
          <Field label="Confirm New Password">
            <Input value={confirmPassword} onChange={setConfirmPassword} placeholder="Confirm new password" type="password" />
          </Field>
        </Section>

        {error && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm">{error}</div>
        )}

        {saved && (
          <div className="bg-green-900/30 border border-green-800 rounded-lg px-4 py-3 text-green-400 text-sm flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Settings saved successfully
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition-colors text-sm"
        >
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
