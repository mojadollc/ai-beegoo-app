'use client'

import ProductForm from '../product-form'
import type { Product } from '@/lib/admin/store'

export default function EditProductClient({ product }: { product: Product }) {
  return <ProductForm initial={product} />
}
