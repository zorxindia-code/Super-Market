'use server'

import { refresh } from 'next/cache'
import { getAdmin } from '../session.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { idSchema } from '../validation.js'
import { listOrders, setOrderStatus } from '../adminOrders.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/** Orders for the admin list: { status, q, offset, limit } → { items, total, counts }. */
export async function fetchOrders(input) {
  return safely('fetchOrders', async () => {
    if (!(await getAdmin())) return DENIED
    return listOrders(input)
  })
}

/** Changes one order's status. Cancelling restocks its items, so the shop and dashboard refresh too. */
export async function changeOrderStatus(rawId, status) {
  return safely('changeOrderStatus', async () => {
    if (!(await getAdmin())) return DENIED
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Unknown order' }
    const res = await setOrderStatus(id.data, status)
    if (res.restocked) productsChanged()
    if (res.order) refresh()
    return res
  })
}
