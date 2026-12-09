'use server'

import { refresh } from 'next/cache'
import { getAdmin } from '../session.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { idSchema } from '../validation.js'
import { listOrders, orderAlerts, setOrderStatus } from '../adminOrders.js'
import { deleteOrder } from '../adminOrderDelete.js'
import { afterCancel } from '../paymentSettle.js'
import { sweepUnpaid } from '../payments.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/** Orders for the admin list: { status, q, offset, limit } → { items, total, counts }. */
export async function fetchOrders(input) {
  return safely('fetchOrders', async () => {
    if (!(await getAdmin())) return DENIED
    await sweepUnpaid() // card payments abandoned long ago give their stock back
    return listOrders(input)
  })
}

/** Pending-order count and the newest order, for the sidebar's "new order" badge. */
export async function fetchOrderAlerts() {
  return safely('fetchOrderAlerts', async () => {
    if (!(await getAdmin())) return DENIED
    return orderAlerts()
  })
}

/** Changes one order's status. Cancelling restocks its items (the shop and dashboard refresh) and refunds a card payment. */
export async function changeOrderStatus(rawId, status) {
  return safely('changeOrderStatus', async () => {
    if (!(await getAdmin())) return DENIED
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Unknown order' }
    const res = await setOrderStatus(id.data, status)
    if (res.restocked) Object.assign(res, await afterCancel(id.data))
    if (res.restocked) productsChanged()
    if (res.order) refresh()
    return res
  })
}

/** Deletes an order for good (open ones restock; a delivered one keeps its sale unless withSale). */
export async function removeOrder(rawId, withSale = false) {
  return safely('removeOrder', async () => {
    if (!(await getAdmin())) return DENIED
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Unknown order' }
    const res = await deleteOrder(id.data, { withSale: withSale === true })
    if (res.restocked) Object.assign(res, await afterCancel(id.data)) // an open card order was cancelled: refund it
    if (res.restocked) productsChanged() // items went back on the shelf: the shop and dashboard refresh
    if (res.deleted) refresh() // the dashboard's numbers follow
    return res
  })
}
