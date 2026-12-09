import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { ORDER_STATUSES, STATUS, isFinal } from '../data/orderStatus.js'
import { LOW_STOCK } from '../data/products.js'

// What the shop sees: not the ones the admin deleted, nor card orders whose payment never finished
export const SHOP_ORDERS = { adminHiddenAt: null, NOT: { paymentMethod: 'CARD', paidAt: null } }

export const orderListSchema = z.object({
  status: z.enum(['ALL', ...ORDER_STATUSES]).catch('ALL'),
  q: z.string().trim().max(60).catch(''),
  offset: z.coerce.number().int().min(0).max(100000).catch(0),
  limit: z.coerce.number().int().min(1).max(50).catch(20),
})

const ORDER_SELECT = {
  id: true, status: true, customer: true, phone: true, address: true, lat: true, lng: true, paymentMethod: true, paidAt: true, refundedAt: true,
  subtotal: true, delivery: true, total: true, createdAt: true, updatedAt: true,
  items: { select: { id: true, productId: true, name: true, category: true, price: true, qty: true }, orderBy: { id: 'asc' } },
}

/** Decimals → numbers and dates → strings, so the order can go to the browser. */
export const toPlainOrder = (o) => ({
  ...o,
  subtotal: Number(o.subtotal),
  delivery: Number(o.delivery),
  total: Number(o.total),
  createdAt: o.createdAt.toISOString(),
  updatedAt: o.updatedAt.toISOString(),
  paidAt: o.paidAt?.toISOString() ?? null,
  refundedAt: o.refundedAt?.toISOString() ?? null,
  items: o.items.map((i) => ({ ...i, price: Number(i.price) })),
})

/** "#12" or "12" finds order 12; other text matches the customer's name or phone. */
function textFilter(q) {
  if (!q) return {}
  const id = /^#?\d{1,9}$/.test(q) ? Number(q.replace('#', '')) : null
  return {
    OR: [
      ...(id ? [{ id }] : []),
      { customer: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q } },
    ],
  }
}

/** A page of orders (newest first) plus how many orders each status has, for the filter tabs. */
export async function listOrders(input) {
  const { status, q, offset, limit } = orderListSchema.parse(input ?? {})
  const where = { ...SHOP_ORDERS, ...(status !== 'ALL' && { status }), ...textFilter(q) }
  const [items, total, groups] = await prisma.$transaction([
    prisma.order.findMany({ where, select: ORDER_SELECT, orderBy: { id: 'desc' }, skip: offset, take: limit }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ['status'], where: SHOP_ORDERS, _count: { _all: true }, orderBy: { status: 'asc' } }),
  ])
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]))
  for (const g of groups) counts[g.status] = g._count._all
  counts.ALL = Object.values(counts).reduce((a, b) => a + b, 0)
  return { items: items.map(toPlainOrder), total, counts }
}

/**
 * Moves an order to a new status. Delivered and cancelled orders are closed. Delivering records the
 * sale; cancelling puts every item that still exists back on the shelf, in the same transaction.
 * Returns { order } or { error }.
 */
export async function setOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) return { error: 'Unknown status' }
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      select: {
        status: true, userId: true, subtotal: true, delivery: true, total: true, paymentMethod: true,
        items: { select: { productId: true, name: true, category: true, price: true, qty: true } },
      },
    })
    if (!order) return { error: 'That order no longer exists' }
    if (order.status === status) return { error: `The order is already ${STATUS[status].label.toLowerCase()}` }
    if (isFinal(order.status)) return { error: `${STATUS[order.status].label} orders can't be changed` }
    // Only if it is still open now (two admins clicking at once can't cancel twice and restock twice)
    const moved = await tx.order.updateMany({ where: { id, status: order.status }, data: { status } })
    if (moved.count === 0) return { error: 'Someone else just changed this order. Please refresh.' }
    if (status === 'CANCELLED') {
      for (const it of order.items) {
        if (it.productId) await tx.product.updateMany({ where: { id: it.productId }, data: { stock: { increment: it.qty } } })
      }
    }
    // Delivered: the money (cash at the door, or the card payment) becomes a sale, in the same transaction
    if (status === 'DELIVERED') {
      const { userId, subtotal, delivery, total, items, paymentMethod } = order
      await tx.sale.create({
        data: { channel: 'ONLINE', payment: paymentMethod ?? 'CASH', orderId: id, userId, subtotal, delivery, total, items: { create: items } },
      })
    }
    const updated = await tx.order.findUnique({ where: { id }, select: ORDER_SELECT })
    return { order: toPlainOrder(updated), restocked: status === 'CANCELLED' }
  })
}

/**
 * For the admin's badges and alerts: how many orders wait for the shop (pending), the newest order,
 * and stock running out: low (1 to LOW_STOCK left), out (0 left) and the emptiest few products.
 */
export async function orderAlerts() {
  const [pending, latest, low, out, items] = await prisma.$transaction([
    prisma.order.count({ where: { ...SHOP_ORDERS, status: 'PENDING' } }),
    prisma.order.findFirst({ where: SHOP_ORDERS, select: { id: true, customer: true }, orderBy: { id: 'desc' } }),
    prisma.product.count({ where: { stock: { gt: 0, lte: LOW_STOCK } } }),
    prisma.product.count({ where: { stock: 0 } }),
    prisma.product.findMany({ where: { stock: { lte: LOW_STOCK } }, orderBy: [{ stock: 'asc' }, { name: 'asc' }], take: 3, select: { id: true, name: true, stock: true } }),
  ])
  return { pending, latest, stock: { low, out, items } }
}
