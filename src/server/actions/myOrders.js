'use server'

import { getAccount } from '../accountSession.js'
import { accountOrders, cancelAccountOrder, hideAccountOrder } from '../myOrders.js'
import { productsChanged } from '../events.js'
import { afterCancel } from '../paymentSettle.js'
import { sweepUnpaid } from '../payments.js'
import { idSchema } from '../validation.js'
import { safely } from '../safe.js'

const LOGIN = { error: 'Please log in to see your orders.', needLogin: true }

/** The logged-in shopper's orders with their status: { orders } or { needLogin }. */
export async function myOrders() {
  return safely('myOrders', async () => {
    const account = await getAccount()
    if (!account) return LOGIN
    await sweepUnpaid()
    return { orders: await accountOrders(account.id) }
  })
}

/** Cancel one of their own orders while it is still pending: { cancelled } or { error }. */
export async function cancelMyOrder(rawId) {
  return safely('cancelMyOrder', async () => {
    const account = await getAccount()
    if (!account) return LOGIN
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Order not found' }
    const res = await cancelAccountOrder(account.id, id.data)
    if (res.cancelled) {
      Object.assign(res, await afterCancel(id.data)) // a card payment is refunded, or its payment page closed
      productsChanged() // stock went back: the shop and the admin's lists refresh
    }
    return res
  })
}

/** Remove one of their own cancelled or delivered orders from My Orders: { hidden } or { error }. */
export async function deleteMyOrder(rawId) {
  return safely('deleteMyOrder', async () => {
    const account = await getAccount()
    if (!account) return LOGIN
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Order not found' }
    return hideAccountOrder(account.id, id.data)
  })
}
