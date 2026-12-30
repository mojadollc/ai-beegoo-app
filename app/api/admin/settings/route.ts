import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { getSettings, saveSettings } from '@/lib/admin/store'
import { hashPassword } from '@/lib/admin/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Mask sensitive keys before sending to client
function maskSettings(settings: Awaited<ReturnType<typeof getSettings>>) {
  return {
    ...settings,
    paymongoSecretKey: settings.paymongoSecretKey ? maskKey(settings.paymongoSecretKey) : '',
    paymongoWebhookSecret: settings.paymongoWebhookSecret ? '••••••••••••••••' : '',
    adminPasswordHash: '',
  }
}

function maskKey(key: string) {
  if (key.length <= 12) return '••••••••'
  return key.slice(0, 8) + '••••••••' + key.slice(-4)
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const settings = await getSettings()
  return NextResponse.json(maskSettings(settings))
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const updates: Record<string, string> = {}

  // Only update fields that are not masked placeholders
  const stringFields = ['siteUrl', 'supportEmail', 'storeName', 'webhookUrl', 'paymongoPublicKey', 'masterclassPrice', 'masterclassActiveIds'] as const
  for (const field of stringFields) {
    if (typeof body[field] === 'string') updates[field] = body[field]
  }

  // Secret fields — only update if they look like real values (not masked)
  if (typeof body.paymongoSecretKey === 'string' && !body.paymongoSecretKey.includes('•')) {
    updates.paymongoSecretKey = body.paymongoSecretKey
  }
  if (typeof body.paymongoWebhookSecret === 'string' && !body.paymongoWebhookSecret.includes('•')) {
    updates.paymongoWebhookSecret = body.paymongoWebhookSecret
  }

  // Password change
  if (typeof body.newPassword === 'string' && body.newPassword.length >= 8) {
    updates.adminPasswordHash = hashPassword(body.newPassword)
  }

  const saved = await saveSettings(updates)
  return NextResponse.json(maskSettings(saved))
}
