import 'server-only'
import { prisma } from './db.js'
import { LOW_STOCK } from '../data/products.js'
import { BUILT_IN, getCategories } from './categories.js'
import { SHOP_ORDERS } from './adminOrders.js'

export const CHART_DAYS = 14
export const PERIOD_DAYS = 30
const DAY = 24 * 3600 * 1000
const UAE = 4 * 3600 * 1000 // the shop's days run on UAE time (UTC+4, no daylight saving)

/** "2026-12-05" for the UAE calendar day a moment falls on. */
export const uaeDay = (date) => new Date(new Date(date).getTime() + UAE).toISOString().slice(0, 10)
const fils = (aed) => Math.round(Number(aed) * 100)

/**
 * Turns sales (last PERIOD_DAYS, with items) and products into the dashboard's numbers.
 * Money is summed in fils so decimals never drift. Pure, so it is tested without a database.
 */
export function summarize(orders, products, now = new Date(), categories = BUILT_IN) {
  const days = Array.from({ length: CHART_DAYS }, (_, i) => uaeDay(now.getTime() - (CHART_DAYS - 1 - i) * DAY))
  const daily = new Map(days.map((d) => [d, { day: d, revenue: 0, orders: 0 }]))
  const items = new Map()
  const cats = new Map(categories.map((name) => [name, 0]))
  const today = uaeDay(now)
  let revenue = 0, sold = 0, todayRevenue = 0

  for (const o of orders) {
    const total = fils(o.total)
    revenue += total
    const d = daily.get(uaeDay(o.createdAt))
    if (d) { d.revenue += total; d.orders += 1 }
    if (uaeDay(o.createdAt) === today) todayRevenue += total
    for (const it of o.items) {
      const line = fils(it.price) * it.qty
      sold += it.qty
      const key = it.productId ?? `gone:${it.name}`
      const row = items.get(key) ?? { name: it.name, qty: 0, revenue: 0 }
      row.qty += it.qty
      row.revenue += line
      items.set(key, row)
      cats.set(it.category, (cats.get(it.category) ?? 0) + line)
    }
  }

  const aed = (f) => f / 100
  const stockCats = new Map(categories.map((name) => [name, 0]))
  for (const p of products) stockCats.set(p.category, (stockCats.get(p.category) ?? 0) + p.stock)

  return {
    sales: {
      revenue: aed(revenue),
      today: aed(todayRevenue),
      orders: orders.length,
      avgOrder: orders.length ? aed(Math.round(revenue / orders.length)) : 0,
      itemsSold: sold,
      daily: [...daily.values()].map((d) => ({ ...d, revenue: aed(d.revenue) })),
      byCategory: [...cats].map(([name, v]) => ({ name, value: aed(v) })).sort((a, b) => b.value - a.value),
      top: [...items.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5).map((r) => ({ ...r, revenue: aed(r.revenue) })),
    },
    stock: {
      units: products.reduce((s, p) => s + p.stock, 0),
      value: aed(products.reduce((s, p) => s + fils(p.price) * p.stock, 0)),
      soldOut: products.filter((p) => p.stock === 0).length,
      low: products.filter((p) => p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock).slice(0, 6)
        .map(({ id, name, unit, image, stock }) => ({ id, name, unit, image, stock })),
      lowCount: products.filter((p) => p.stock <= LOW_STOCK).length,
      byCategory: [...stockCats].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
    },
  }
}

/** Everything the admin dashboard shows, read fresh from the database on each visit. */
export async function getDashboard(now = new Date()) {
  const since = new Date(now.getTime() - PERIOD_DAYS * DAY)
  const [orders, products, recent, categories] = await Promise.all([
    // Money actually taken: delivered orders and counter sales (the Sale table)
    prisma.sale.findMany({
      where: { createdAt: { gte: since } },
      select: { total: true, createdAt: true, items: { select: { productId: true, name: true, category: true, price: true, qty: true } } },
    }),
    prisma.product.findMany({ select: { id: true, name: true, unit: true, image: true, category: true, price: true, stock: true } }),
    prisma.order.findMany({
      where: SHOP_ORDERS, // not the ones the admin deleted, nor unfinished card payments
      orderBy: { id: 'desc' },
      take: 6,
      select: { id: true, status: true, customer: true, total: true, createdAt: true, _count: { select: { items: true } } },
    }),
    getCategories(),
  ])
  return {
    ...summarize(orders, products, now, categories),
    recent: recent.map((o) => ({ id: o.id, status: o.status, customer: o.customer, total: Number(o.total), at: o.createdAt.toISOString(), lines: o._count.items })),
  }
}
