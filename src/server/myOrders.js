import 'server-only'
import { prisma } from './db.js'

const money = (d) => Number(d)

/**
 * A shopper's own orders, newest first: what they bought, what it cost and where it is now.
 * Only orders placed while logged in to this account (accountId); never anyone else's.
 */
export async function accountOrders(accountId) {
  const rows = await prisma.order.findMany({
    where: { accountId, customerHiddenAt: null }, // not the ones they deleted (the admin deleting one doesn't count)
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id: true, status: true, createdAt: true, updatedAt: true, address: true, subtotal: true, delivery: true, total: true,
      paymentMethod: true, paidAt: true, refundedAt: true,
      items: { select: { id: true, name: true, qty: true, price: true }, orderBy: { id: 'asc' } },
    },
  })
  return rows.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    paidAt: o.paidAt?.toISOString() ?? null,
    refundedAt: o.refundedAt?.toISOString() ?? null,
    subtotal: money(o.subtotal),
    delivery: money(o.delivery),
    total: money(o.total),
    items: o.items.map((i) => ({ ...i, price: money(i.price) })),
  }))
}

const CLOSED = ['CANCELLED', 'DELIVERED']

/**
 * The shopper cancels their own order, only while it is still pending (once the shop confirms it,
 * they have to call). Its items go back on the shelf. Returns { cancelled } or { error }.
 */
export async function cancelAccountOrder(accountId, id) {
  return prisma.$transaction(async (tx) => {
    // Only theirs, only while pending (the admin confirming it at the same moment wins)
    const done = await tx.order.updateMany({ where: { id, accountId, status: 'PENDING' }, data: { status: 'CANCELLED' } })
    if (done.count === 0) {
      const o = await tx.order.findFirst({ where: { id, accountId }, select: { status: true } })
      if (!o) return { error: 'Order not found' }
      return { error: o.status === 'CANCELLED' ? 'This order is already cancelled.' : 'This order is already confirmed, so it can’t be cancelled here. Please call us.' }
    }
    const items = await tx.orderItem.findMany({ where: { orderId: id }, select: { productId: true, qty: true } })
    for (const it of items) {
      if (it.productId) await tx.product.updateMany({ where: { id: it.productId }, data: { stock: { increment: it.qty } } })
    }
    return { cancelled: id }
  })
}

/** Takes a cancelled or delivered order off the shopper's My Orders; the shop keeps it. Returns { hidden } or { error }. */
export async function hideAccountOrder(accountId, id) {
  const done = await prisma.order.updateMany({ where: { id, accountId, status: { in: CLOSED }, customerHiddenAt: null }, data: { customerHiddenAt: new Date() } })
  if (done.count) return { hidden: id }
  const o = await prisma.order.findFirst({ where: { id, accountId, customerHiddenAt: null }, select: { status: true } })
  return { error: o ? 'Only cancelled or delivered orders can be deleted.' : 'Order not found' }
}
