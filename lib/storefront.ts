import { getProducts } from '@/lib/admin/store'
import type { StorefrontData, StorefrontProduct, StorefrontBundle } from '@/lib/storefront-types'

export async function getStorefrontData(): Promise<StorefrontData> {
  let allProducts
  try {
    allProducts = await getProducts()
  } catch {
    return { products: [], bundle: null }
  }

  const active = allProducts.filter((p) => p.active)
  const singles = active.filter((p) => !p.isBundle).sort((a, b) => a.sortOrder - b.sortOrder)
  const bundleRow = active.find((p) => p.isBundle) ?? null

  const toStorefront = (p: typeof singles[number], idx: number): StorefrontProduct => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    currency: p.currency,
    cover: p.cover || '/images/books/playbook-cover.png',
    active: p.active,
    pages: p.pages,
    prompts: p.prompts,
    tag: p.tag || 'Ebook',
    tagline: p.tagline || '',
    index: String(idx + 1).padStart(2, '0'),
  })

  const products: StorefrontProduct[] = singles.map(toStorefront)

  let bundle: StorefrontBundle | null = null
  if (bundleRow) {
    // Resolve which products are in the bundle
    const bundleProducts = bundleRow.bundleProductIds.length > 0
      ? bundleRow.bundleProductIds
          .map((id) => singles.find((p) => p.id === id))
          .filter((p): p is typeof singles[number] => !!p)
          .map((p, i) => toStorefront(p, i))
      : products // default: all singles

    bundle = {
      id: bundleRow.id,
      name: bundleRow.name,
      description: bundleRow.description,
      price: bundleRow.price,
      compareAtPrice: bundleRow.compareAtPrice,
      currency: bundleRow.currency,
      cover: bundleRow.cover || '/images/books/playbook-cover.png',
      products: bundleProducts,
      totalPages: bundleProducts.reduce((s, p) => s + p.pages, 0),
      totalPrompts: bundleProducts.reduce((s, p) => s + p.prompts, 0),
    }
  }

  return { products, bundle }
}

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString('en-PH')}`
}
