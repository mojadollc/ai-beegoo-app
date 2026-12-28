import { Pool } from 'pg'

// ─── Connection pool ──────────────────────────────────────────────────────────

let _pool: Pool | null = null

export function getPool(): Pool {
  if (!_pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL environment variable is not set')
    _pool = new Pool({
      connectionString,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    })
    _pool.on('error', (err) => console.error('[pg] pool error:', err.message))
  }
  return _pool
}

// ─── Auto-migration ───────────────────────────────────────────────────────────

let _migrated = false

export async function migrate(): Promise<void> {
  if (_migrated) return
  const pool = getPool()
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price       INTEGER NOT NULL DEFAULT 0,
      compare_at_price INTEGER NOT NULL DEFAULT 0,
      currency    TEXT NOT NULL DEFAULT 'PHP',
      active      BOOLEAN NOT NULL DEFAULT TRUE,
      cover       TEXT NOT NULL DEFAULT '',
      files       JSONB NOT NULL DEFAULT '[]',
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS orders (
      id             TEXT PRIMARY KEY,
      reference      TEXT NOT NULL,
      session_id     TEXT NOT NULL,
      product_id     TEXT NOT NULL DEFAULT '',
      amount         INTEGER NOT NULL DEFAULT 0,
      currency       TEXT NOT NULL DEFAULT 'PHP',
      status         TEXT NOT NULL DEFAULT 'pending',
      customer_email TEXT,
      paid_at        TIMESTAMPTZ,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS orders_reference_idx ON orders (reference);
    CREATE INDEX IF NOT EXISTS orders_session_id_idx ON orders (session_id);
    CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
  `)

  // Seed default product if table is empty
  const { rowCount } = await pool.query('SELECT 1 FROM products LIMIT 1')
  if (!rowCount || rowCount === 0) {
    await pool.query(
      `INSERT INTO products (id, name, description, price, compare_at_price, currency, active, cover, files)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (id) DO NOTHING`,
      [
        'ai-hero-kit',
        'The AI Hero Kit',
        '104 pages · 164 prompts · 3 PDFs: Playbook, Prompt Vault, and Workflow Deck',
        499, 899, 'PHP', true,
        '/images/books/playbook-cover.png',
        JSON.stringify([
          { id: 'playbook', title: 'The AI Hero Playbook', filename: 'the-ai-hero-playbook.pdf', pages: 60, label: 'The core playbook' },
          { id: 'vault', title: 'The Prompt Vault', filename: 'the-prompt-vault.pdf', pages: 28, label: 'The prompt library' },
          { id: 'workflows', title: 'The Hero Workflow Deck', filename: 'the-hero-workflow-deck.pdf', pages: 16, label: 'The workflow deck' },
        ]),
      ],
    )
  }

  _migrated = true
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProductFile = {
  id: string
  title: string
  filename: string
  pages: number
  label: string
}

export type Product = {
  id: string
  name: string
  description: string
  price: number
  compareAtPrice: number
  currency: string
  active: boolean
  cover: string
  files: ProductFile[]
  createdAt: string
  updatedAt: string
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

// ─── Row mappers ──────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    compareAtPrice: row.compare_at_price,
    currency: row.currency,
    active: row.active,
    cover: row.cover,
    files: Array.isArray(row.files) ? row.files : JSON.parse(row.files ?? '[]'),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToOrder(row: any): Order {
  return {
    id: row.id,
    reference: row.reference,
    sessionId: row.session_id,
    productId: row.product_id,
    amount: row.amount,
    currency: row.currency,
    status: row.status as Order['status'],
    customerEmail: row.customer_email ?? undefined,
    paidAt: row.paid_at ? (row.paid_at instanceof Date ? row.paid_at.toISOString() : row.paid_at) : null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  }
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProducts(): Promise<Product[]> {
  await migrate()
  const { rows } = await getPool().query('SELECT * FROM products ORDER BY created_at ASC')
  return rows.map(rowToProduct)
}

export async function getProduct(id: string): Promise<Product | null> {
  await migrate()
  const { rows } = await getPool().query('SELECT * FROM products WHERE id = $1', [id])
  return rows[0] ? rowToProduct(rows[0]) : null
}

export async function upsertProduct(product: Product): Promise<Product> {
  await migrate()
  const { rows } = await getPool().query(
    `INSERT INTO products (id, name, description, price, compare_at_price, currency, active, cover, files, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),NOW())
     ON CONFLICT (id) DO UPDATE SET
       name             = EXCLUDED.name,
       description      = EXCLUDED.description,
       price            = EXCLUDED.price,
       compare_at_price = EXCLUDED.compare_at_price,
       currency         = EXCLUDED.currency,
       active           = EXCLUDED.active,
       cover            = EXCLUDED.cover,
       files            = EXCLUDED.files,
       updated_at       = NOW()
     RETURNING *`,
    [
      product.id, product.name, product.description,
      product.price, product.compareAtPrice, product.currency,
      product.active, product.cover, JSON.stringify(product.files),
    ],
  )
  return rowToProduct(rows[0])
}

export async function deleteProduct(id: string): Promise<boolean> {
  await migrate()
  const { rowCount } = await getPool().query('DELETE FROM products WHERE id = $1', [id])
  return (rowCount ?? 0) > 0
}

// ─── Settings ─────────────────────────────────────────────────────────────────

const SETTING_KEYS: (keyof Settings)[] = [
  'paymongoSecretKey', 'paymongoPublicKey', 'paymongoWebhookSecret',
  'webhookUrl', 'siteUrl', 'supportEmail', 'storeName', 'adminPasswordHash',
]

const DEFAULT_SETTINGS: Settings = {
  paymongoSecretKey: '',
  paymongoPublicKey: '',
  paymongoWebhookSecret: '',
  webhookUrl: '',
  siteUrl: 'https://ai-prompt.beegoo.app',
  supportEmail: 'hello@beegoo.app',
  storeName: 'Beegoo AI',
  adminPasswordHash: '',
}

export async function getSettings(): Promise<Settings> {
  await migrate()
  const { rows } = await getPool().query('SELECT key, value FROM settings WHERE key = ANY($1)', [SETTING_KEYS])
  const map: Record<string, string> = {}
  for (const row of rows) map[row.key] = row.value
  return { ...DEFAULT_SETTINGS, ...map } as Settings
}

export async function saveSettings(updates: Partial<Settings>): Promise<Settings> {
  await migrate()
  const pool = getPool()
  const entries = Object.entries(updates).filter(([k]) => SETTING_KEYS.includes(k as keyof Settings))
  if (entries.length > 0) {
    await Promise.all(
      entries.map(([key, value]) =>
        pool.query(
          `INSERT INTO settings (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
          [key, value ?? ''],
        ),
      ),
    )
  }
  return getSettings()
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function getOrders(): Promise<Order[]> {
  await migrate()
  const { rows } = await getPool().query('SELECT * FROM orders ORDER BY created_at DESC')
  return rows.map(rowToOrder)
}

export async function saveOrder(order: Order): Promise<Order> {
  await migrate()
  const { rows } = await getPool().query(
    `INSERT INTO orders (id, reference, session_id, product_id, amount, currency, status, customer_email, paid_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
     ON CONFLICT (id) DO UPDATE SET
       status         = EXCLUDED.status,
       customer_email = EXCLUDED.customer_email,
       paid_at        = EXCLUDED.paid_at
     RETURNING *`,
    [
      order.id, order.reference, order.sessionId, order.productId,
      order.amount, order.currency, order.status,
      order.customerEmail ?? null,
      order.paidAt ? new Date(order.paidAt) : null,
    ],
  )
  return rowToOrder(rows[0])
}

export async function getOrderStats() {
  await migrate()
  const pool = getPool()
  const [totals, recent] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'paid')::int AS paid,
        COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0)::int AS revenue
      FROM orders
    `),
    pool.query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 5`),
  ])
  return {
    total: totals.rows[0].total,
    paid: totals.rows[0].paid,
    revenue: totals.rows[0].revenue,
    recentOrders: recent.rows.map(rowToOrder),
  }
}
