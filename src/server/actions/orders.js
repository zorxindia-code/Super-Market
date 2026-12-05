'use server'

import { createOrder } from '../orders.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { clientIp, isLimited, recordFail } from '../rateLimit.js'

/**
 * Checkout from the cart (cash on delivery). Public, so each IP may place a few orders per
 * 15 minutes (the login-attempt counter, under an "order:" key), to stop anyone draining the stock.
 */
export async function placeOrder(input) {
  return safely('placeOrder', async () => {
    const key = [`order:${await clientIp()}`]
    if (await isLimited(key)) return { error: 'Too many orders from this device. Please try again in a few minutes.' }
    const res = await createOrder(input)
    if (res.order) {
      await recordFail(key)
      productsChanged() // stock changed: refresh the shop and the dashboard straight away
    }
    return res
  })
}
