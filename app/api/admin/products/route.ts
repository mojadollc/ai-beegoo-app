import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { getProducts, upsertProduct, deleteProduct } from '@/lib/admin/store'
import type { Product } from '@/lib/admin/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const products = await getProducts()
  return NextResponse.json(products)
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null) as Partial<Product> | null
  if (!body?.name || !body?.id) {
    return NextResponse.json({ error: 'id and name are required' }, { status: 400 })
  }

  const product = await upsertProduct({
    id: body.id,
    name: body.name,
    description: body.description ?? '',
    price: Number(body.price ?? 0),
    compareAtPrice: Number(body.compareAtPrice ?? 0),
    currency: body.currency ?? 'PHP',
    active: body.active ?? true,
    cover: body.cover ?? '',
    files: body.files ?? [],
    isBundle: body.isBundle ?? false,
    bundleProductIds: body.bundleProductIds ?? [],
    sortOrder: Number(body.sortOrder ?? 0),
    tag: body.tag ?? '',
    tagline: body.tagline ?? '',
    pages: Number(body.pages ?? 0),
    prompts: Number(body.prompts ?? 0),
    createdAt: body.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })

  return NextResponse.json(product)
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const deleted = await deleteProduct(id)
  return NextResponse.json({ deleted })
}
