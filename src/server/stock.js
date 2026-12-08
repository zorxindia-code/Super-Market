import 'server-only'
import { loadLiveOffers } from './liveOffers.js'
import { withOffer } from '../lib/offerPrice.js'

/** A problem the shopper or cashier can fix (sold out, product gone): ends the transaction. */
export class StockProblem extends Error {}

/** The same product twice counts as one line. */
export function mergeLines(items) {
  const qty = new Map()
  for (const { id, qty: q } of items) qty.set(id, (qty.get(id) ?? 0) + q)
  return [...qty].map(([id, q]) => ({ id, qty: q }))
}

/**
 * Inside a transaction: takes each line off the shelf only if enough is left (two buyers can never
 * get the last unit twice) and returns the lines priced from the database, ready to save. The price
 * is today's offer price where an offer applies, the same one the shop's card showed.
 */
export async function takeStock(tx, lines) {
  const [found, offers] = await Promise.all([
    tx.product.findMany({
      where: { id: { in: lines.map((l) => l.id) } },
      select: { id: true, name: true, category: true, price: true, stock: true },
    }),
    loadLiveOffers(tx),
  ])
  const byId = new Map(found.map((p) => [p.id, p]))
  const items = []
  for (const { id, qty } of lines) {
    const p = byId.get(id)
    if (!p) throw new StockProblem('An item is no longer sold. Please remove it and try again.')
    const taken = await tx.product.updateMany({ where: { id, stock: { gte: qty } }, data: { stock: { decrement: qty } } })
    if (taken.count === 0) throw new StockProblem(p.stock > 0 ? `Only ${p.stock} left of ${p.name}.` : `${p.name} is sold out.`)
    items.push({ productId: id, name: p.name, category: p.category, price: withOffer(p, offers).price, qty })
  }
  return items
}

/** Sum of the lines in AED, added up in fils so decimals never drift. */
export const linesTotal = (items) => items.reduce((s, i) => s + Math.round(Number(i.price) * 100) * i.qty, 0) / 100
