'use server'

import { getAccount } from '../accountSession.js'
import { cardEnabled, resumeCheckout } from '../payments.js'
import { productsChanged } from '../events.js'
import { idSchema } from '../validation.js'
import { safely } from '../safe.js'

/** Which ways to pay the checkout can offer: { card } is true once Stripe is set up. */
export async function paymentOptions() {
  return { card: cardEnabled() }
}

/**
 * One of the shopper's own unpaid card orders: { url } of its payment page while it is open, { paid }
 * once Stripe has the money, or { error } when its time ran out. Used by "Complete payment" and on
 * coming back from Stripe (when the webhook may not have arrived yet).
 */
export async function payMyOrder(rawId) {
  return safely('payMyOrder', async () => {
    const account = await getAccount()
    if (!account) return { error: 'Please log in to see your orders.', needLogin: true }
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Order not found' }
    const res = await resumeCheckout(account.id, id.data)
    if (res.paid || res.cancelled) productsChanged()
    return res
  })
}
