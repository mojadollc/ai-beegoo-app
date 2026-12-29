'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Stats = {
  total: number
  paid: number
  revenue: number
  recentOrders: Array<{
    id: string
    reference: string
    amount: number
    currency: string
    status: string
    paidAt: string | null
    createdAt: string
  }>
}

type Product = {
  id: string
  name: string
  price: number
  active: boolean
  files: unknown[]
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="text-white text-2xl font-bold mt-1">{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    fetch('/api/admin/orders?stats=1')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then(setStats).catch(() => {})
    fetch('/api/admin/products')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [])

  const activeProducts = products.filter((p) => p.active).length

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-0.5">Overview of your store</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Revenue" value={`₱${(stats?.revenue ?? 0).toLocaleString()}`} sub="all time" />
        <StatCard label="Paid Orders" value={String(stats?.paid ?? 0)} sub={`of ${stats?.total ?? 0} total`} />
        <StatCard label="Active Products" value={String(activeProducts)} sub={`of ${products.length} total`} />
        <StatCard label="Avg. Order" value={stats?.paid ? `₱${Math.round((stats.revenue) / stats.paid).toLocaleString()}` : '—'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h2 className="text-white font-semibold text-sm">Recent Orders</h2>
            <Link href="/admin/orders" className="text-indigo-400 text-xs hover:text-indigo-300">View all →</Link>
          </div>
          <div className="divide-y divide-gray-800">
            {!stats?.recentOrders?.length && (
              <p className="text-gray-500 text-sm px-5 py-4">No orders yet.</p>
            )}
            {stats?.recentOrders?.map((order) => (
              <div key={order.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{order.reference}</p>
                  <p className="text-gray-500 text-xs">{order.paidAt ? new Date(order.paidAt).toLocaleDateString() : '—'}</p>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm">₱{order.amount.toLocaleString()}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${order.status === 'paid' ? 'bg-green-900/40 text-green-400' : 'bg-yellow-900/40 text-yellow-400'}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Products */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h2 className="text-white font-semibold text-sm">Products</h2>
            <Link href="/admin/products" className="text-indigo-400 text-xs hover:text-indigo-300">Manage →</Link>
          </div>
          <div className="divide-y divide-gray-800">
            {!products.length && (
              <p className="text-gray-500 text-sm px-5 py-4">No products yet.</p>
            )}
            {products.map((p) => (
              <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{p.name}</p>
                  <p className="text-gray-500 text-xs">{p.files.length} file{p.files.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm">₱{p.price.toLocaleString()}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${p.active ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                    {p.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
