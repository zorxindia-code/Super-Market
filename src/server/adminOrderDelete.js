import 'server-only'
import { prisma } from './db.js'
import { isFinal } from '../data/orderStatus.js'

class Changed extends Error {}

/**
 * "Deletes" an order from the admin's list. The row stays, so the shopper still sees it in My Orders:
 * - still open (pending … out for delivery): it is cancelled first and its items go back on the shelf;
 * - delivered: its sale stays in the sales reports, unless withSale (e.g. a test order);
 * - cancelled: its items are already back in stock.
 * Returns { deleted, restocked } or { error }.
 */
export async function deleteOrder(id, { withSale = false } = {}) {
  try {
    return await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, select: { status: true, adminHiddenAt: true, items: { select: { productId: true, qty: true } }, sale: { select: { id: true } } } })
      // Already gone (deleted in another tab, or removed): what the admin wanted is done, the list just drops it
      if (!order || order.adminHiddenAt) return { deleted: id, restocked: false }
      const restocked = !isFinal(order.status)
      // Only as it was read (an admin cancelling it at the same moment must not restock it twice)
      const data = { adminHiddenAt: new Date(), ...(restocked && { status: 'CANCELLED' }) }
      const done = await tx.order.updateMany({ where: { id, status: order.status, adminHiddenAt: null }, data })
      if (done.count === 0) throw new Changed()
      if (restocked) {
        for (const it of order.items) {
          if (it.productId) await tx.product.updateMany({ where: { id: it.productId }, data: { stock: { increment: it.qty } } })
        }
      }
      if (withSale && order.sale) await tx.sale.delete({ where: { id: order.sale.id } })
      return { deleted: id, restocked }
    })
  } catch (e) {
    if (e instanceof Changed) return { error: 'Someone else just changed this order. Please refresh.' }
    throw e
  }
}
