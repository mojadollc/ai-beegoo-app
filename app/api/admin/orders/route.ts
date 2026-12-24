import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { getOrders, getOrderStats } from '@/lib/admin/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  if (searchParams.get('stats') === '1') {
    const stats = await getOrderStats()
    return NextResponse.json(stats)
  }

  const orders = await getOrders()
  return NextResponse.json(orders)
}
