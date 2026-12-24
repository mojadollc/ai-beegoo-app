'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type ProductFile = { id: string; title: string; filename: string; pages: number; label: string }
type Product = {
  id: string; name: string; description: string; price: number; compareAtPrice: number
  currency: string; active: boolean; cover: string; files: ProductFile[]
  createdAt: string; updatedAt: string
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await fetch('/api/admin/products')
    if (res.ok) setProducts(await res.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function toggleActive(product: Product) {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...product, active: !product.active }),
    })
    if (res.ok) load()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product? This cannot be undone.')) return
    await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-gray-400 text-sm mt-0.5">Manage what you sell</p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Link>
      </div>

      {loading && <p className="text-gray-500 text-sm">Loading…</p>}

      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-white font-semibold">{product.name}</h2>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${product.active ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                    {product.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-1 truncate">{product.description}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="text-white font-medium">₱{product.price.toLocaleString()}</span>
                  {product.compareAtPrice > 0 && (
                    <span className="text-gray-500 line-through">₱{product.compareAtPrice.toLocaleString()}</span>
                  )}
                  <span className="text-gray-500">{product.files.length} file{product.files.length !== 1 ? 's' : ''}</span>
                </div>
                {product.files.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {product.files.map((f) => (
                      <span key={f.id} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">
                        {f.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => toggleActive(product)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                    product.active
                      ? 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-600'
                      : 'border-green-800 text-green-400 hover:bg-green-900/20'
                  }`}
                >
                  {product.active ? 'Deactivate' : 'Activate'}
                </button>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-red-900 text-red-400 hover:bg-red-900/20 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {!loading && products.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">No products yet</p>
            <Link href="/admin/products/new" className="text-indigo-400 hover:text-indigo-300 text-sm">
              Add your first product →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
