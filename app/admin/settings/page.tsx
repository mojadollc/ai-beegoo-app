'use client'

import { useEffect, useState, FormEvent } from 'react'

type Settings = {
  paymongoSecretKey: string; paymongoPublicKey: string; paymongoWebhookSecret: string
  webhookUrl: string; siteUrl: string; supportEmail: string; storeName: string
  masterclassPrice: string
}

type TestResult = { ok: boolean; mode?: string; message?: string; error?: string } | null

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold text-sm border-b border-gray-800 pb-3">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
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

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors ml-2 flex-shrink-0"
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    paymongoSecretKey: '', paymongoPublicKey: '', paymongoWebhookSecret: '',
    webhookUrl: '', siteUrl: '', supportEmail: '', storeName: '', masterclassPrice: '699',
  })
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [testResult, setTestResult] = useState<TestResult>(null)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function set(field: keyof Settings, value: string) {
    setSettings((prev) => ({ ...prev, [field]: value }))
    // Clear test result when key changes
    if (field === 'paymongoSecretKey') setTestResult(null)
  }

  async function testConnection() {
    setTesting(true)
    setTestResult(null)
    const res = await fetch('/api/admin/paymongo-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Send the current input value so we can test before saving
      body: JSON.stringify({ secretKey: settings.paymongoSecretKey }),
    })
    const data = await res.json()
    setTestResult(data)
    setTesting(false)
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

  const webhookEndpoint = settings.webhookUrl
    || (settings.siteUrl ? `${settings.siteUrl}/api/paymongo/webhook` : '/api/paymongo/webhook')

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
          <Field label="Site URL" hint="Used to build absolute URLs for checkout redirects and the webhook endpoint.">
            <Input value={settings.siteUrl} onChange={(v) => set('siteUrl', v)} placeholder="https://ai-prompt.beegoo.app" />
          </Field>
          <Field label="Support Email">
            <Input value={settings.supportEmail} onChange={(v) => set('supportEmail', v)} placeholder="hello@beegoo.app" type="email" />
          </Field>
        </Section>

        {/* Masterclass Pricing */}
        <Section title="Masterclass Pricing">
          <Field label="Enrollment Price (PHP)" hint="Price in Philippine Peso for each masterclass enrollment. Default is 699.">
            <Input
              value={settings.masterclassPrice}
              onChange={(v) => set('masterclassPrice', v)}
              placeholder="699"
              type="number"
            />
          </Field>
          <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-xs text-gray-400">
            <p className="font-medium text-gray-300 mb-1">Current price</p>
            <p className="text-2xl font-bold text-white">₱{parseInt(settings.masterclassPrice || '699', 10).toLocaleString('en-PH')}</p>
            <p className="mt-1">This applies to all 7 masterclass enrollments. Changes take effect immediately after saving.</p>
          </div>
        </Section>

        {/* PayMongo API Keys */}
        <Section title="PayMongo API Keys">
          <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg px-4 py-3 text-blue-300 text-xs space-y-1">
            <p className="font-medium">Where to find your keys</p>
            <p>
              Go to{' '}
              <a href="https://app.paymongo.com/developers" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-200">
                app.paymongo.com → Developers → API Keys
              </a>
              . Use <strong>test keys</strong> for development, <strong>live keys</strong> for production.
            </p>
          </div>

          <Field label="Secret Key" hint="Starts with sk_test_ or sk_live_. Never expose this publicly. Used server-side only.">
            <div className="flex gap-2">
              <Input
                value={settings.paymongoSecretKey}
                onChange={(v) => set('paymongoSecretKey', v)}
                placeholder="sk_test_••••••••••••••••"
                mono
              />
              <button
                type="button"
                onClick={testConnection}
                disabled={testing}
                className="flex-shrink-0 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-xs px-3 py-2 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {testing ? 'Testing…' : 'Test'}
              </button>
            </div>

            {/* Test result badge */}
            {testResult && (
              <div className={`mt-2 flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                testResult.ok
                  ? 'bg-green-900/30 border-green-800 text-green-400'
                  : 'bg-red-900/30 border-red-800 text-red-400'
              }`}>
                <span>{testResult.ok ? '✓' : '✗'}</span>
                <span>{testResult.ok ? testResult.message : testResult.error}</span>
                {testResult.ok && testResult.mode && (
                  <span className={`ml-auto px-1.5 py-0.5 rounded text-xs font-medium ${
                    testResult.mode === 'live' ? 'bg-green-800 text-green-200' : 'bg-yellow-900 text-yellow-300'
                  }`}>
                    {testResult.mode === 'live' ? 'LIVE' : 'TEST'}
                  </span>
                )}
              </div>
            )}
          </Field>

          <Field label="Public Key" hint="Starts with pk_test_ or pk_live_. Safe to expose client-side.">
            <Input
              value={settings.paymongoPublicKey}
              onChange={(v) => set('paymongoPublicKey', v)}
              placeholder="pk_test_••••••••••••••••"
              mono
            />
          </Field>
        </Section>

        {/* Webhook */}
        <Section title="Webhook">
          <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-gray-400 mb-1 font-medium">Your Webhook Endpoint URL</p>
                <p className="text-white font-mono text-xs break-all">{webhookEndpoint}</p>
              </div>
              <CopyButton text={webhookEndpoint} />
            </div>
            <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500 space-y-1">
              <p>
                1. Go to{' '}
                <a href="https://app.paymongo.com/developers" target="_blank" rel="noopener noreferrer" className="text-gray-400 underline hover:text-gray-300">
                  app.paymongo.com → Developers → Webhooks
                </a>
              </p>
              <p>2. Click <strong className="text-gray-400">Add Endpoint</strong> and paste the URL above</p>
              <p>3. Subscribe to the <code className="text-gray-400 bg-gray-900 px-1 rounded">checkout_session.payment.paid</code> event</p>
              <p>4. Copy the <strong className="text-gray-400">Signing Secret</strong> PayMongo shows you and paste it below</p>
            </div>
          </div>

          <Field label="Webhook Signing Secret" hint="Starts with whsk_. PayMongo shows this once when you create the webhook.">
            <Input
              value={settings.paymongoWebhookSecret}
              onChange={(v) => set('paymongoWebhookSecret', v)}
              placeholder="whsk_••••••••••••••••"
              mono
            />
          </Field>

          <Field label="Webhook URL Override" hint="Optional. Only set this if your public domain differs from the Site URL above.">
            <Input
              value={settings.webhookUrl}
              onChange={(v) => set('webhookUrl', v)}
              placeholder="https://ai-prompt.beegoo.app/api/paymongo/webhook"
            />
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
