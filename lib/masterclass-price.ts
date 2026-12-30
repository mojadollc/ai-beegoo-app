import 'server-only'
import { MASTERCLASS_PRICE } from '@/lib/masterclass-data'

export async function getMasterclassPrice(): Promise<number> {
  try {
    const { getSettings } = await import('@/lib/admin/store')
    const settings = await getSettings()
    const parsed = parseInt(settings.masterclassPrice, 10)
    if (!isNaN(parsed) && parsed > 0) return parsed
  } catch {}
  return MASTERCLASS_PRICE
}
