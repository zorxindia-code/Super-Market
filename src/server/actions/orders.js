'use server'

import { createOrder } from '../orders.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { clientIp, isLimited, recordFail } from '../rateLimit.js'
import { getAccount } from '../accountSession.js'
import { cardEnabled, startCheckout } from '../payments.js'
import { dropUnpaid } from '../paymentSettle.js'

/**
 * Checkout from the cart (cash on delivery). Only for a logged-in shopper (checked here, not just
 * in the cart, since anyone can call an action). Each IP may place a few orders per
 * 15 minutes (the login-attempt counter, under an "order:" key), to stop anyone draining the stock.
 * Pay by card: the order holds its stock and the shopper is sent to Stripe ({ order, payUrl }); the shop
 * only sees it once paid. If Stripe can't start, the order is cancelled and the stock goes back.
 */
export async function placeOrder(input) {
  return safely('placeOrder', async () => {
    const account = await getAccount()
    if (!account) return { error: 'Please log in to place your order.', needLogin: true }
    const card = input?.payment === 'CARD'
    if (card && !cardEnabled()) return { error: 'Card payment isn’t available right now. Please choose cash on delivery.' }
    const key = [`order:${await clientIp()}`]
    if (await isLimited(key)) return { error: 'Too many orders from this device. Please try again in a few minutes.' }
    const res = await createOrder(input, { accountId: account.id })
    if (res.order) {
      await recordFail(key)
      productsChanged() // stock changed: refresh the shop and the dashboard straight away
    }
    if (res.order && card) {
      try {
        return { ...res, payUrl: (await startCheckout(res.order.id, account.email)).url }
      } catch (e) {
        console.error('[placeOrder] stripe', e?.message)
        await dropUnpaid(res.order.id)
        productsChanged()
        return { error: 'Card payment couldn’t start. Please try again, or choose cash on delivery.' }
      }
    }
    return res
  })
}
