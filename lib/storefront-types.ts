export type StorefrontProduct = {
  id: string
  name: string
  description: string
  price: number
  compareAtPrice: number
  currency: string
  cover: string
  active: boolean
  // extra display fields stored in description or derived
  pages: number
  prompts: number
  tag: string
  tagline: string
  index: string
}

export type StorefrontBundle = {
  id: string
  name: string
  description: string
  price: number
  compareAtPrice: number
  currency: string
  cover: string
  products: StorefrontProduct[]
  totalPages: number
  totalPrompts: number
}

export type StorefrontData = {
  products: StorefrontProduct[]
  bundle: StorefrontBundle | null
}

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString('en-PH')}`
}
