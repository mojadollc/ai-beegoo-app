import { getProduct } from '@/lib/admin/store'
import { notFound } from 'next/navigation'
import EditProductClient from './edit-client'

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()
  return <EditProductClient product={product} />
}
