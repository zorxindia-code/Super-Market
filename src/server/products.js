import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { currentVersion } from './events.js'
import { CATEGORIES, PRODUCTS, discount } from '../data/products.js'

export const PRODUCT_SELECT = {
  id: true, name: true, unit: true, price: true, mrp: true, category: true, image: true, tag: true, featured: true,
}

/** Prisma returns Decimal objects for money; the pages and JSON want plain numbers. */
export const toPlain = (p) => ({ ...p, price: Number(p.price), mrp: Number(p.mrp) })

export const searchSchema = z.object({
  q: z.string().trim().max(60).catch(''),
  category: z.enum(['All', ...CATEGORIES.map((c) => c.name)]).catch('All'),
  sort: z.enum(['old', 'new']).catch('old'),
  offset: z.coerce.number().int().min(0).max(10000).catch(0),
  limit: z.coerce.number().int().min(1).max(48).catch(12),
})

/**
 * Backend search: name / unit / category / tag contain the text (case-insensitive), with paging.
 * Results come from the in-memory cache; `version` says which database state they belong to.
 */
export async function searchProducts(input) {
  const { q, category, sort, offset, limit } = searchSchema.parse(input ?? {})
  const version = currentVersion()
  try {
    const where = {
      ...(category !== 'All' && { category }),
      ...(q && {
        OR: ['name', 'unit', 'category', 'tag'].map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })),
      }),
    }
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
    const all = PRODUCTS.filter((p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(ql))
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
