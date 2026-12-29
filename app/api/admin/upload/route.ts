import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { uploadToR2 } from '@/lib/r2'
import { randomBytes } from 'node:crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_PDF = ['application/pdf']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024   // 5 MB
const MAX_PDF_BYTES = 50 * 1024 * 1024    // 50 MB

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await request.formData().catch(() => null)
    if (!formData) return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })

    const file = formData.get('file') as File | null
    const type = formData.get('type') as string | null  // 'cover' | 'pdf'

    if (!file || !type) {
      return NextResponse.json({ error: 'file and type are required' }, { status: 400 })
    }

    const isCover = type === 'cover'
    const allowed = isCover ? ALLOWED_IMAGE : ALLOWED_PDF
    const maxBytes = isCover ? MAX_IMAGE_BYTES : MAX_PDF_BYTES

    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: `Invalid file type: ${file.type}` }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    if (buffer.byteLength > maxBytes) {
      return NextResponse.json({ error: 'File too large' }, { status: 400 })
    }

    const ext = file.name.split('.').pop()?.toLowerCase() ?? (isCover ? 'jpg' : 'pdf')
    const slug = randomBytes(8).toString('hex')
    const folder = isCover ? 'covers' : 'ebooks'
    const key = `${folder}/${slug}.${ext}`

    const url = await uploadToR2(key, buffer, file.type)

    return NextResponse.json({ url, key, filename: `${slug}.${ext}` })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[upload] failed:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
