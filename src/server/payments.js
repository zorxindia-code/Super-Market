import 'server-only'
import Stripe from 'stripe'
import { headers } from 'next/headers'
import { prisma } from './db.js'
import { dropUnpaid, settleSession } from './paymentSettle.js'

// Card payments go through Stripe Checkout: the shopper pays on Stripe's own page, so card numbers
// never touch this server. Off until STRIPE_SECRET_KEY is set (then the checkout offers "Pay by card").
export const PAY_MINUTES = 31 // how long the payment page stays open (Stripe's minimum is 30)
let client = null

export const cardEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY)
export function stripe() {
  if (!cardEnabled()) return null
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY)
  return client
}

const fils = (aed) => Math.round(Number(aed) * 100)

/** Where Stripe sends the shopper back to. SITE_URL when set (always set it when live). */
async function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '')
  const h = await headers()
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
}

/** Opens Stripe's payment page for a card order just placed: { url }. The amounts come from the saved order. */
export async function startCheckout(orderId, email) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { delivery: true, items: { select: { name: true, price: true, qty: true } } } })
  const line = (name, aed, quantity = 1) => ({ quantity, price_data: { currency: 'aed', unit_amount: fils(aed), product_data: { name } } })
  const base = await siteUrl()
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    allowed_payment_method_types: ['card'], // card only (payment_method_types was removed from Checkout)
    line_items: [...order.items.map((i) => line(i.name, i.price, i.qty)), ...(Number(order.delivery) > 0 ? [line('Delivery', order.delivery)] : [])],
    client_reference_id: String(orderId),
    metadata: { orderId: String(orderId) },
    customer_email: email || undefined,
    expires_at: Math.floor(Date.now() / 1000) + PAY_MINUTES * 60,
    success_url: `${base}/orders?paid=${orderId}`,
    cancel_url: `${base}/orders?unpaid=${orderId}`,
  })
  await prisma.order.update({ where: { id: orderId }, data: { stripeSessionId: session.id } })
  return { url: session.url }
}

/**
 * The shopper's unpaid card order, checked with Stripe: { paid } once paid, { url } to go back to the
 * payment page while it is open, or { error } when its time ran out (the order is then cancelled).
 */
export async function resumeCheckout(accountId, id) {
  const order = await prisma.order.findFirst({ where: { id, accountId, paymentMethod: 'CARD' }, select: { status: true, paidAt: true, stripeSessionId: true } })
  if (!order) return { error: 'Order not found' }
  if (order.paidAt) return { paid: id }
  if (order.status !== 'PENDING') return { error: 'This order was cancelled.' }
  if (!stripe() || !order.stripeSessionId) return { error: 'Card payment isn’t available right now.' }
  const session = await stripe().checkout.sessions.retrieve(order.stripeSessionId)
  const res = await settleSession(session)
  if (res.paid) return { paid: id }
  if (session.status === 'open') return { url: session.url }
  return { error: 'The time to pay ran out, so this order was cancelled. Please order again.', cancelled: Boolean(res.cancelled) }
}

/**
 * Card orders whose payment page closed long ago without a word from Stripe (no webhook, e.g. on a
 * computer without the Stripe CLI): ask Stripe and settle them, so their stock isn't held forever.
 */
export async function sweepUnpaid() {
  if (!stripe()) return
  const before = new Date(Date.now() - (PAY_MINUTES + 2) * 60 * 1000)
  const stale = await prisma.order.findMany({ where: { paymentMethod: 'CARD', paidAt: null, status: 'PENDING', createdAt: { lt: before } }, select: { id: true, stripeSessionId: true }, take: 10 })
  for (const o of stale) {
    try {
      if (!o.stripeSessionId) await dropUnpaid(o.id)
      else await settleSession(await stripe().checkout.sessions.retrieve(o.stripeSessionId))
    } catch (e) {
      console.error('[payments] sweep', o.id, e?.message)
    }
  }
}
