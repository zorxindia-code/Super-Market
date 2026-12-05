'use server'

import { refresh } from 'next/cache'
import { getAdmin } from '../session.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { createCounterSale, listSales } from '../counterSales.js'
import { createPurchase, listPurchases } from '../purchases.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/** Sales list (delivered orders + counter sales): { offset, limit } → { items, total }. */
export async function fetchSales(input) {
  return safely('fetchSales', async () => ((await getAdmin()) ? listSales(input) : DENIED))
}

/** Rings up a walk-in sale. Stock changes, so the shop and the dashboard refresh. */
export async function ringUpSale(input) {
  return safely('ringUpSale', async () => {
    if (!(await getAdmin())) return DENIED
    const res = await createCounterSale(input)
    if (res.sale) {
      productsChanged()
      refresh()
    }
    return res
  })
}

/** Purchases list: { offset, limit } → { items, total }. */
export async function fetchPurchases(input) {
  return safely('fetchPurchases', async () => ((await getAdmin()) ? listPurchases(input) : DENIED))
}

/** Records stock bought from a supplier. Stock changes, so the shop and the dashboard refresh. */
export async function recordPurchase(input) {
  return safely('recordPurchase', async () => {
    if (!(await getAdmin())) return DENIED
    const res = await createPurchase(input)
    if (res.purchase) {
      productsChanged()
      refresh()
    }
    return res
  })
}
