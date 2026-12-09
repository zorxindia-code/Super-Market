'use server'

import { getAdmin } from '../session.js'
import { safely } from '../safe.js'
import { getDelivery, saveDelivery } from '../storeSettings.js'

const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/** Public: the delivery rule the cart shows ({ delivery: { fee, freeFrom } }). The server charges the same one. */
export async function deliveryRule() {
  return safely('deliveryRule', async () => ({ delivery: await getDelivery() }))
}

/** Admin only: change the delivery charge and the free-delivery amount. */
export async function updateDelivery(input) {
  return safely('updateDelivery', async () => {
    if (!(await getAdmin())) return DENIED
    return saveDelivery(input)
  })
}
