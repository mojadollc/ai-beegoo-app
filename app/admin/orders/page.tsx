'use client'

import { useEffect, useState } from 'react'

type Order = {
  id: string; reference: string; sessionId: string; productId: string
  amount: number; currency: string; status: string
  customerEmail?: string; paidAt: string | null; createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  paid: 'bg-green-900/40 text-green-400',
  pending: 'bg-yellow-900/40 text-yellow-400',
  failed: 'bg-red-900/40 text-red-400',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => setOrders(Array.isArray(d) ? d : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = orders.filter((o) =>
    !search ||
    o.reference.toLowerCase().includes(search.toLowerCase()) ||
    o.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
    o.sessionId.toLowerCase().includes(search.toLowerCase())
  )

  const totalRevenue = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.amount, 0)

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Orders</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {orders.filter((o) => o.status === 'paid').length} paid · ₱{totalRevenue.toLocaleString()} total revenue
          </p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reference, email…"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
        />
      </div>

      {loading && <p className="text-gray-500 text-sm">Loading…</p>}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left text-gray-400 font-medium px-4 py-3">Reference</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Email</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Product</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Amount</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Status</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-white font-mono text-xs">{order.reference}</p>
                  <p className="text-gray-600 text-xs mt-0.5 truncate max-w-[140px]">{order.sessionId}</p>
                </td>
                <td className="px-4 py-3 text-gray-300 text-xs">{order.customerEmail ?? '—'}</td>
                <td className="px-4 py-3 text-gray-300 text-xs">{order.productId}</td>
                <td className="px-4 py-3 text-white font-medium">₱{order.amount.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] ?? 'bg-gray-800 text-gray-400'}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {order.paidAt ? new Date(order.paidAt).toLocaleString() : new Date(order.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                  {search ? 'No orders match your search.' : 'No orders yet. Orders will appear here after a successful payment.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
