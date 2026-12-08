import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { currentVersion } from './events.js'
import { PRODUCTS, discount } from '../data/products.js'
import { getCategories } from './categories.js'
import { applyOffers, liveOffers } from './liveOffers.js'
import { OFFERS, storeToday } from '../lib/offerPrice.js'

/** Which products today's offers cover, as a filter (a store-wide offer covers them all). */
function offerScope(offers) {
  if (offers.some((o) => !o.productId && !o.category)) return {}
  const ids = offers.filter((o) => o.productId).map((o) => o.productId)
  const cats = offers.filter((o) => o.category).map((o) => o.category)
  return { OR: [{ id: { in: ids } }, { category: { in: cats } }] }
}

export const PRODUCT_SELECT = {
  id: true, name: true, unit: true, price: true, mrp: true, category: true, image: true, tag: true, featured: true, stock: true,
}

/** Prisma returns Decimal objects for money; the pages and JSON want plain numbers. */
export const toPlain = (p) => ({ ...p, price: Number(p.price), mrp: Number(p.mrp) })

export const searchSchema = z.object({
  q: z.string().trim().max(60).catch(''),
  category: z.string().trim().max(40).catch('All'), // a category name or OFFERS; unknown names count as All (see searchProducts)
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
  const category = asked === OFFERS || (await getCategories()).includes(asked) ? asked : 'All'
  const version = currentVersion()
  try {
    const scope = category === OFFERS ? offerScope(await liveOffers()) : category !== 'All' ? { category } : {}
    // Both the offer scope and the text filter can be an OR, so for offers they're joined with AND
    const where = category === OFFERS ? { AND: [scope, textFilter(q)] } : { ...scope, ...textFilter(q) }
    // Offers end at midnight, so that list is cached per day (an offer change clears the cache anyway)
    const day = category === OFFERS ? storeToday() : ''
    const [items, total] = await cached(JSON.stringify(['search', q.toLowerCase(), category, day, sort, offset, limit]), () =>
      prisma.$transaction([
        prisma.product.findMany({ where, select: PRODUCT_SELECT, orderBy: { id: sort === 'new' ? 'desc' : 'asc' }, skip: offset, take: limit }),
        prisma.product.count({ where }),
      ]),
    )
    return { items: await applyOffers(items.map(toPlain)), total, version }
  } catch (e) {
    console.error('[products] database unavailable, using the built-in list:', e.message)
    const ql = q.toLowerCase()
    const name = (p) => p.name.toLowerCase()
    const hit = (p) => (isPrefix(ql) ? startsWord(name(p), ql) : name(p).includes(ql))
    // Offers can't be read without the database either, so that filter shows nothing
    const all = PRODUCTS.filter((p) => category !== OFFERS && (category === 'All' || p.category === category) && hit(p))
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
