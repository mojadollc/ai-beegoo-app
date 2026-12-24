import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const DATA_DIR = path.join(process.cwd(), 'data')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json')
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')

async function ensureDir() {
  await mkdir(DATA_DIR, { recursive: true })
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type Product = {
  id: string
  name: string
  description: string
  price: number          // in PHP
  compareAtPrice: number
  currency: string
  active: boolean
  files: ProductFile[]
  cover: string
  createdAt: string
  updatedAt: string
}

export type ProductFile = {
  id: string
  title: string
  filename: string
  pages: number
  label: string
}

export type Settings = {
  paymongoSecretKey: string
  paymongoPublicKey: string
  paymongoWebhookSecret: string
  webhookUrl: string
  siteUrl: string
  supportEmail: string
  storeName: string
  adminPasswordHash: string
}

export type Order = {
  id: string
  reference: string
  sessionId: string
  productId: string
  amount: number
  currency: string
  status: 'paid' | 'pending' | 'failed'
  customerEmail?: string
  paidAt: string | null
  createdAt: string
}

// ─── Default data ─────────────────────────────────────────────────────────────

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'ai-hero-kit',
    name: 'The AI Hero Kit',
    description: '104 pages · 164 prompts · 3 PDFs: Playbook, Prompt Vault, and Workflow Deck',
    price: 499,
    compareAtPrice: 899,
    currency: 'PHP',
    active: true,
    cover: '/images/books/playbook-cover.png',
    files: [
      { id: 'playbook', title: 'The AI Hero Playbook', filename: 'the-ai-hero-playbook.pdf', pages: 60, label: 'The core playbook' },
      { id: 'vault', title: 'The Prompt Vault', filename: 'the-prompt-vault.pdf', pages: 28, label: 'The prompt library' },
      { id: 'workflows', title: 'The Hero Workflow Deck', filename: 'the-hero-workflow-deck.pdf', pages: 16, label: 'The workflow deck' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

const DEFAULT_SETTINGS: Settings = {
  paymongoSecretKey: '',
  paymongoPublicKey: '',
  paymongoWebhookSecret: '',
  webhookUrl: '',
  siteUrl: 'https://www.ai.beegoo.app',
  supportEmail: 'hello@beegoo.app',
  storeName: 'Beegoo AI',
  adminPasswordHash: '',
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProducts(): Promise<Product[]> {
  await ensureDir()
  try {
    const raw = await readFile(PRODUCTS_FILE, 'utf8')
    return JSON.parse(raw) as Product[]
  } catch {
    await writeFile(PRODUCTS_FILE, JSON.stringify(DEFAULT_PRODUCTS, null, 2))
    return DEFAULT_PRODUCTS
  }
}

export async function saveProducts(products: Product[]): Promise<void> {
  await ensureDir()
  await writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2))
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts()
  return products.find((p) => p.id === id) ?? null
}

export async function upsertProduct(product: Product): Promise<Product> {
  const products = await getProducts()
  const idx = products.findIndex((p) => p.id === product.id)
  const now = new Date().toISOString()
  const updated = { ...product, updatedAt: now }
  if (idx >= 0) {
    products[idx] = updated
  } else {
    products.push({ ...updated, createdAt: now })
  }
  await saveProducts(products)
  return updated
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await getProducts()
  const filtered = products.filter((p) => p.id !== id)
  if (filtered.length === products.length) return false
  await saveProducts(filtered)
  return true
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export async function getSettings(): Promise<Settings> {
  await ensureDir()
  try {
    const raw = await readFile(SETTINGS_FILE, 'utf8')
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch {
    await writeFile(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2))
    return DEFAULT_SETTINGS
  }
}

export async function saveSettings(settings: Partial<Settings>): Promise<Settings> {
  const current = await getSettings()
  const updated = { ...current, ...settings }
  await writeFile(SETTINGS_FILE, JSON.stringify(updated, null, 2))
  return updated
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function getOrders(): Promise<Order[]> {
  await ensureDir()
  try {
    const raw = await readFile(ORDERS_FILE, 'utf8')
    return JSON.parse(raw) as Order[]
  } catch {
    await writeFile(ORDERS_FILE, JSON.stringify([], null, 2))
    return []
  }
}

export async function saveOrder(order: Order): Promise<Order> {
  const orders = await getOrders()
  const idx = orders.findIndex((o) => o.id === order.id)
  if (idx >= 0) {
    orders[idx] = order
  } else {
    orders.unshift(order)
  }
  await writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2))
  return order
}

export async function getOrderStats() {
  const orders = await getOrders()
  const paid = orders.filter((o) => o.status === 'paid')
  const revenue = paid.reduce((sum, o) => sum + o.amount, 0)
  return {
    total: orders.length,
    paid: paid.length,
    revenue,
    recentOrders: orders.slice(0, 5),
  }
}
