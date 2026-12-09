import { stripe } from '../../../../server/payments.js'
import { settleSession } from '../../../../server/paymentSettle.js'
import { productsChanged } from '../../../../server/events.js'

const HANDLED = new Set(['checkout.session.completed', 'checkout.session.expired'])

/**
 * Stripe tells us here when a payment page was paid or ran out of time. The body is checked against
 * Stripe's signature (STRIPE_WEBHOOK_SECRET) first: anyone can call this URL, only Stripe can sign.
 */
export async function POST(request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe() || !secret) return new Response('Card payments are not set up', { status: 503 })
  const body = await request.text()
  let event
  try {
    event = stripe().webhooks.constructEvent(body, request.headers.get('stripe-signature') ?? '', secret)
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }
  if (HANDLED.has(event.type)) {
    try {
      const res = await settleSession(event.data.object)
      if (res.paid || res.cancelled) productsChanged() // a new paid order, or stock back on the shelf
    } catch (e) {
      console.error('[stripe webhook]', event.type, e?.message)
      return new Response('Could not record it, please retry', { status: 500 }) // Stripe tries again later
    }
  }
  return Response.json({ received: true })
}
