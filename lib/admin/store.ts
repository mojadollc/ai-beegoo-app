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
      id               TEXT PRIMARY KEY,
      name             TEXT NOT NULL,
      description      TEXT NOT NULL DEFAULT '',
      price            INTEGER NOT NULL DEFAULT 0,
      compare_at_price INTEGER NOT NULL DEFAULT 0,
      currency         TEXT NOT NULL DEFAULT 'PHP',
      active           BOOLEAN NOT NULL DEFAULT TRUE,
      cover            TEXT NOT NULL DEFAULT '',
      files            JSONB NOT NULL DEFAULT '[]',
      is_bundle        BOOLEAN NOT NULL DEFAULT FALSE,
      bundle_product_ids JSONB NOT NULL DEFAULT '[]',
      sort_order       INTEGER NOT NULL DEFAULT 0,
      tag              TEXT NOT NULL DEFAULT '',
      tagline          TEXT NOT NULL DEFAULT '',
      pages            INTEGER NOT NULL DEFAULT 0,
      prompts          INTEGER NOT NULL DEFAULT 0,
      created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

    CREATE TABLE IF NOT EXISTS visitors (
      id         BIGSERIAL PRIMARY KEY,
      ip         TEXT NOT NULL,
      country    TEXT,
      region     TEXT,
      city       TEXT,
      lat        DOUBLE PRECISION,
      lng        DOUBLE PRECISION,
      isp        TEXT,
      user_agent TEXT,
      path       TEXT,
      referrer   TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS visitors_created_at_idx ON visitors (created_at DESC);
    CREATE INDEX IF NOT EXISTS visitors_ip_idx ON visitors (ip);

    CREATE TABLE IF NOT EXISTS download_tokens (
      id         TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      file_id    TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at    TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS dl_tokens_session_idx ON download_tokens (session_id);
    CREATE INDEX IF NOT EXISTS dl_tokens_expires_idx ON download_tokens (expires_at);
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

  await migrateColumns(pool)
  _migrated = true
}

async function migrateColumns(pool: Pool) {
  const cols = [
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS is_bundle BOOLEAN NOT NULL DEFAULT FALSE`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS bundle_product_ids JSONB NOT NULL DEFAULT '[]'`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS tag TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS tagline TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS pages INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS prompts INTEGER NOT NULL DEFAULT 0`,
  ]
  for (const sql of cols) {
    await pool.query(sql).catch(() => {})
  }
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
  isBundle: boolean
  bundleProductIds: string[]
  sortOrder: number
  tag: string
  tagline: string
  pages: number
  prompts: number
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
  masterclassPrice: string
  masterclassActiveIds: string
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

export type Visitor = {
  id: number
  ip: string
  country: string | null
  region: string | null
  city: string | null
  lat: number | null
  lng: number | null
  isp: string | null
  userAgent: string | null
  path: string | null
  referrer: string | null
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
    isBundle: row.is_bundle ?? false,
    bundleProductIds: Array.isArray(row.bundle_product_ids) ? row.bundle_product_ids : JSON.parse(row.bundle_product_ids ?? '[]'),
    sortOrder: row.sort_order ?? 0,
    tag: row.tag ?? '',
    tagline: row.tagline ?? '',
    pages: row.pages ?? 0,
    prompts: row.prompts ?? 0,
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
    `INSERT INTO products (id, name, description, price, compare_at_price, currency, active, cover, files, is_bundle, bundle_product_ids, sort_order, tag, tagline, pages, prompts, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,NOW(),NOW())
     ON CONFLICT (id) DO UPDATE SET
       name               = EXCLUDED.name,
       description        = EXCLUDED.description,
       price              = EXCLUDED.price,
       compare_at_price   = EXCLUDED.compare_at_price,
       currency           = EXCLUDED.currency,
       active             = EXCLUDED.active,
       cover              = EXCLUDED.cover,
       files              = EXCLUDED.files,
       is_bundle          = EXCLUDED.is_bundle,
       bundle_product_ids = EXCLUDED.bundle_product_ids,
       sort_order         = EXCLUDED.sort_order,
       tag                = EXCLUDED.tag,
       tagline            = EXCLUDED.tagline,
       pages              = EXCLUDED.pages,
       prompts            = EXCLUDED.prompts,
       updated_at         = NOW()
     RETURNING *`,
    [
      product.id, product.name, product.description,
      product.price, product.compareAtPrice, product.currency,
      product.active, product.cover, JSON.stringify(product.files),
      product.isBundle ?? false,
      JSON.stringify(product.bundleProductIds ?? []),
      product.sortOrder ?? 0,
      product.tag ?? '',
      product.tagline ?? '',
      product.pages ?? 0,
      product.prompts ?? 0,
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
  'masterclassPrice', 'masterclassActiveIds',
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
  masterclassPrice: '699',
  masterclassActiveIds: '',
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

// ─── Visitors ─────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToVisitor(row: any): Visitor {
  return {
    id: row.id,
    ip: row.ip,
    country: row.country ?? null,
    region: row.region ?? null,
    city: row.city ?? null,
    lat: row.lat != null ? Number(row.lat) : null,
    lng: row.lng != null ? Number(row.lng) : null,
    isp: row.isp ?? null,
    userAgent: row.user_agent ?? null,
    path: row.path ?? null,
    referrer: row.referrer ?? null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  }
}

export async function saveVisitor(v: Omit<Visitor, 'id' | 'createdAt'>): Promise<void> {
  await migrate()
  await getPool().query(
    `INSERT INTO visitors (ip, country, region, city, lat, lng, isp, user_agent, path, referrer)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [v.ip, v.country, v.region, v.city, v.lat, v.lng, v.isp, v.userAgent, v.path, v.referrer],
  )
}

export async function getVisitors(limit = 500): Promise<Visitor[]> {
  await migrate()
  const { rows } = await getPool().query(
    'SELECT * FROM visitors ORDER BY created_at DESC LIMIT $1', [limit],
  )
  return rows.map(rowToVisitor)
}

// ─── Download tokens (one-time use) ───────────────────────────────────────────

export async function createDownloadTokenRecord(
  id: string,
  sessionId: string,
  fileId: string,
  expiresAt: Date,
): Promise<void> {
  await migrate()
  await getPool().query(
    `INSERT INTO download_tokens (id, session_id, file_id, expires_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING`,
    [id, sessionId, fileId, expiresAt],
  )
}

/** Returns the token row and atomically marks it used. Returns null if invalid/expired/already used. */
export async function consumeDownloadToken(
  id: string,
): Promise<{ sessionId: string; fileId: string } | null> {
  await migrate()
  const { rows } = await getPool().query(
    `UPDATE download_tokens
     SET used_at = NOW()
     WHERE id = $1
       AND used_at IS NULL
       AND expires_at > NOW()
     RETURNING session_id, file_id`,
    [id],
  )
  if (!rows[0]) return null
  return { sessionId: rows[0].session_id, fileId: rows[0].file_id }
}

export async function pruneExpiredDownloadTokens(): Promise<void> {
  await getPool().query(`DELETE FROM download_tokens WHERE expires_at < NOW() - INTERVAL '1 day'`)
}
