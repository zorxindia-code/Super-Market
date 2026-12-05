import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { currentVersion } from './events.js'
import { PRODUCTS, discount } from '../data/products.js'
import { getCategories } from './categories.js'

export const PRODUCT_SELECT = {
  id: true, name: true, unit: true, price: true, mrp: true, category: true, image: true, tag: true, featured: true, stock: true,
}

/** Prisma returns Decimal objects for money; the pages and JSON want plain numbers. */
export const toPlain = (p) => ({ ...p, price: Number(p.price), mrp: Number(p.mrp) })

export const searchSchema = z.object({
  q: z.string().trim().max(60).catch(''),
  category: z.string().trim().max(40).catch('All'), // unknown names count as All (see searchProducts)
  sort: z.enum(['old', 'new']).catch('old'),
  offset: z.coerce.number().int().min(0).max(10000).catch(0),
  limit: z.coerce.number().int().min(1).max(48).catch(12),
})

/** Up to this many letters the text must start a word of the product name: "ap" finds "Red Apples", not "Grapes". */
export const PREFIX_LEN = 2
const isPrefix = (q) => q.length <= PREFIX_LEN
const startsWord = (name, q) => name.startsWith(q) || name.includes(` ${q}`)

/** Short text: a word of the product name starts with it. Longer text: name / unit / category / tag contain it. */
function textFilter(q) {
  if (!q) return {}
  if (isPrefix(q)) {
    return { OR: [{ name: { startsWith: q, mode: 'insensitive' } }, { name: { contains: ` ${q}`, mode: 'insensitive' } }] }
  }
  return { OR: ['name', 'unit', 'category', 'tag'].map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) }
}

/**
 * Backend search (case-insensitive), with paging; see textFilter for how the text matches.
 * Results come from the in-memory cache; `version` says which database state they belong to.
 */
export async function searchProducts(input) {
  const { q, category: asked, sort, offset, limit } = searchSchema.parse(input ?? {})
  const category = (await getCategories()).includes(asked) ? asked : 'All'
  const version = currentVersion()
  try {
    const where = { ...(category !== 'All' && { category }), ...textFilter(q) }
    const [items, total] = await cached(JSON.stringify(['search', q.toLowerCase(), category, sort, offset, limit]), () =>
      prisma.$transaction([
        prisma.product.findMany({ where, select: PRODUCT_SELECT, orderBy: { id: sort === 'new' ? 'desc' : 'asc' }, skip: offset, take: limit }),
        prisma.product.count({ where }),
      ]),
    )
    return { items: items.map(toPlain), total, version }
  } catch (e) {
    console.error('[products] database unavailable, using the built-in list:', e.message)
    const ql = q.toLowerCase()
    const name = (p) => p.name.toLowerCase()
    const hit = (p) => (isPrefix(ql) ? startsWord(name(p), ql) : name(p).includes(ql))
    const all = PRODUCTS.filter((p) => (category === 'All' || p.category === category) && hit(p))
    return { items: all.slice(offset, offset + limit), total: all.length, version: 0 }
  }
}

/** Headline numbers for the admin dashboard, computed in the database. */
export function getStats() {
  return cached('stats', async () => {
    const rows = await prisma.product.findMany({ select: { price: true, mrp: true, category: true, featured: true } })
    return {
      products: rows.length,
      categories: new Set(rows.map((p) => p.category)).size,
      featured: rows.filter((p) => p.featured).length,
      avgOff: rows.length ? Math.round(rows.reduce((s, p) => s + discount(toPlain(p)), 0) / rows.length) : 0,
    }
  })
}
