import 'server-only'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { PRODUCT_SELECT, toPlain } from './products.js'
import { applyOffers } from './liveOffers.js'
import { HERO_IDS, PICK_IDS } from '../sections/landing/hero/heroIds.js'

/**
 * The products the home page's hero and Shop row show, from the database (cached until a product
 * changes). An empty list if the database can't be read: the page then uses its built-in copies.
 */
export async function getHomeProducts() {
  try {
    const rows = await cached('home', () =>
      prisma.product.findMany({ where: { id: { in: [...HERO_IDS, ...PICK_IDS] } }, select: PRODUCT_SELECT }),
    )
    return applyOffers(rows.map(toPlain))
  } catch (e) {
    console.error('[home] database unavailable, using the built-in products:', e.message)
    return []
  }
}
