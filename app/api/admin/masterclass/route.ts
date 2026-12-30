import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin/auth'
import { getPool, migrate } from '@/lib/admin/store'
import { MASTERCLASSES } from '@/lib/masterclass-data'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await migrate()
  const pool = getPool()

  // Orders where product_id starts with 'mc-'
  const { rows } = await pool.query(`
    SELECT
      product_id,
      COUNT(*)::int AS count,
      COALESCE(SUM(amount), 0)::int AS revenue
    FROM orders
    WHERE status = 'paid'
      AND product_id LIKE 'mc-%'
    GROUP BY product_id
  `)

  // Map product_id (e.g. 'mc-ai-drama-series') back to classId
  const stats = MASTERCLASSES.map((cls) => {
    const row = rows.find((r) => r.product_id === `mc-${cls.id}`)
    return {
      classId: cls.id,
      count: row?.count ?? 0,
      revenue: row?.revenue ?? 0,
    }
  })

  return NextResponse.json(stats)
}
