// The tables the admin's Database page shows, in the order the shop uses them, with what each is for.
// `label` is the shop's own name for the table; `model` is the Prisma model (= Postgres table name).
export const TABLES = [
  { label: 'admin', model: 'Admin', about: 'People who can log in to this dashboard. Passwords are stored only as scrypt hashes.' },
  { label: 'users', model: 'User', about: 'Customers, saved from the phone number at checkout or the till. One phone number is one customer.' },
  { label: 'category', model: 'Category', about: 'Shop categories and their photos. Products link to a category by its name.' },
  { label: 'products', model: 'Product', about: 'Everything on sale: price and MRP in AED, photo, and units on the shelf.' },
  { label: 'orders', model: 'Order', about: 'Online orders (cash on delivery) and where each one is. Linked to its customer.' },
  { label: 'order items', model: 'OrderItem', parent: 'orders', about: 'The lines of each order. Name and price are copied, so history survives product edits.' },
  { label: 'sales', model: 'Sale', about: 'Money taken: one row per delivered order and one per counter sale.' },
  { label: 'sale items', model: 'SaleItem', parent: 'sales', about: 'The lines of each sale, copied like order lines.' },
  { label: 'purchase', model: 'Purchase', about: 'Stock bought from suppliers. Saving one adds its units to the products.' },
  { label: 'purchase items', model: 'PurchaseItem', parent: 'purchase', about: 'Each product on a purchase, with the units and the cost price per unit.' },
  { label: 'login attempts', model: 'LoginAttempt', about: 'Failed admin logins and checkouts per IP / email, for rate limiting.' },
]

/** Columns never shown on the page, even to the admin. */
export const SECRET = new Set(['passwordHash'])

/** "VARCHAR(80)", "NUMERIC(10,2)", "TIMESTAMP(3)"… from an information_schema.columns row. */
export function sqlType(c) {
  const t = c.udt_name === 'int4' ? 'INTEGER' : c.data_type === 'USER-DEFINED' ? `ENUM ${c.udt_name}` : c.data_type.toUpperCase()
  if (c.character_maximum_length) return `VARCHAR(${c.character_maximum_length})`
  if (c.data_type === 'numeric' && c.numeric_precision) return `NUMERIC(${c.numeric_precision},${c.numeric_scale})`
  if (t.startsWith('TIMESTAMP')) return `TIMESTAMP(${c.datetime_precision})`
  return t
}

/** Decimals → numbers, dates → strings, secrets hidden: a row as the page shows it. */
export function plainRow(row) {
  const out = {}
  for (const [k, v] of Object.entries(row)) {
    if (SECRET.has(k)) out[k] = '•••• hidden'
    else if (v instanceof Date) out[k] = v.toISOString()
    else if (v && typeof v === 'object' && typeof v.toNumber === 'function') out[k] = v.toNumber()
    else out[k] = v
  }
  return out
}
