// How an order is paid, in words for the shopper and the admin.

/** A card order whose payment on Stripe's page isn't finished yet (the shop doesn't see it until it is). */
export const awaitingPayment = (o) => o.paymentMethod === 'CARD' && !o.paidAt && o.status === 'PENDING'

export function paymentLabel(o) {
  if (o.paymentMethod !== 'CARD') return 'Cash on delivery'
  if (o.refundedAt) return 'Card payment refunded'
  if (o.paidAt) return 'Paid by card'
  return o.status === 'CANCELLED' ? 'Card · not paid' : 'Awaiting card payment'
}

/** One word or two for the admin's order list. */
export const paymentShort = (o) => (o.paymentMethod === 'CARD' ? (o.refundedAt ? 'Card · refunded' : 'Card · paid') : 'Cash')
