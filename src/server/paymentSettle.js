import 'server-only'
import { prisma } from './db.js'
import { stripe } from './payments.js'

const restock = async (tx, orderId) => {
  const items = await tx.orderItem.findMany({ where: { orderId }, select: { productId: true, qty: true } })
  for (const it of items) {
    if (it.productId) await tx.product.updateMany({ where: { id: it.productId }, data: { stock: { increment: it.qty } } })
  }
}

/** An unpaid card order that won't be paid (time ran out, or Stripe couldn't start): cancelled, stock back. */
export async function dropUnpaid(id) {
  return prisma.$transaction(async (tx) => {
    const done = await tx.order.updateMany({ where: { id, paymentMethod: 'CARD', paidAt: null, status: 'PENDING' }, data: { status: 'CANCELLED' } })
    if (done.count === 0) return {}
    await restock(tx, id)
    return { cancelled: id }
  })
}

/**
 * Gives the money of a cancelled, paid card order back (once: refundedAt is claimed first, and Stripe
 * gets an idempotency key). Returns { refunded }, { refundError } or {} when there is nothing to refund.
 */
export async function refundOrder(id) {
  const o = await prisma.order.findUnique({ where: { id }, select: { status: true, paymentMethod: true, paidAt: true, refundedAt: true, stripePaymentId: true } })
  if (!o || o.status !== 'CANCELLED' || o.paymentMethod !== 'CARD' || !o.paidAt || o.refundedAt || !o.stripePaymentId || !stripe()) return {}
  const claimed = await prisma.order.updateMany({ where: { id, refundedAt: null }, data: { refundedAt: new Date() } })
  if (claimed.count === 0) return {}
  try {
    await stripe().refunds.create({ payment_intent: o.stripePaymentId }, { idempotencyKey: `refund-order-${id}` })
    return { refunded: id }
  } catch (e) {
    console.error('[payments] refund', id, e?.message)
    await prisma.order.update({ where: { id }, data: { refundedAt: null } })
    return { refundError: 'The card refund didn’t go through. Please refund it from the Stripe dashboard.' }
  }
}

/** After a cancel: a paid card order gets its money back; an unpaid one's payment page is closed. */
export async function afterCancel(id) {
  const o = await prisma.order.findUnique({ where: { id }, select: { paymentMethod: true, paidAt: true, stripeSessionId: true } })
  if (o?.paymentMethod !== 'CARD') return {}
  if (o.paidAt) return refundOrder(id)
  if (o.stripeSessionId && stripe()) {
    // If it gets paid at this very moment anyway, the webhook sees a cancelled order and refunds it
    await stripe().checkout.sessions.expire(o.stripeSessionId).catch(() => {})
  }
  return {}
}

/**
 * What Stripe says about a payment page (from the webhook, or asked directly): paid → the order goes to
 * the shop; expired → cancelled and restocked. Paid for an order already cancelled → refunded.
 * Returns { paid }, { cancelled } or {}.
 */
export async function settleSession(session) {
  const id = Number(session?.metadata?.orderId ?? session?.client_reference_id)
  if (!Number.isInteger(id) || id <= 0) return {}
  if (session.payment_status === 'paid') {
    const paymentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id
    const done = await prisma.order.updateMany({
      where: { id, paymentMethod: 'CARD', paidAt: null, stripeSessionId: session.id },
      data: { paidAt: new Date(), stripePaymentId: paymentId ?? null },
    })
    if (done.count === 0) return {} // already recorded (webhooks can arrive twice)
    const o = await prisma.order.findUnique({ where: { id }, select: { status: true } })
    if (o?.status === 'CANCELLED') return { ...(await refundOrder(id)), lateRefund: id }
    return { paid: id }
  }
  if (session.status === 'expired') return dropUnpaid(id)
  return {}
}
