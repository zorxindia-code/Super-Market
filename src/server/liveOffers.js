import 'server-only'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { storeToday, withOffer } from '../lib/offerPrice.js'

/** The offers running today (switched on, today within their dates), from `db` (or a transaction). */
export function loadLiveOffers(db = prisma) {
  const today = new Date(`${storeToday()}T00:00:00Z`) // offer dates are stored as plain days
  return db.offer.findMany({
    where: { active: true, startsAt: { lte: today }, endsAt: { gte: today } },
    select: { discount: true, category: true, productId: true },
  })
}

/**
 * Live offers for the shop pages, cached with the products (an offer change clears the cache).
 * Never throws: if offers can't be read, the shop simply shows normal prices.
 */
export async function liveOffers() {
  try {
    return await cached(`offers:${storeToday()}`, () => loadLiveOffers())
  } catch (e) {
    console.error('[offers] could not read offers:', e.message)
    return []
  }
}

/** The products with today's offers applied (see withOffer). */
export async function applyOffers(products) {
  const offers = await liveOffers()
  return offers.length ? products.map((p) => withOffer(p, offers)) : products
}
